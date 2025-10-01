"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { clearCart } from "@/app/cart/actions";

export async function createOrder(formData: FormData) {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/signin");
  }

  const firstName = String(formData.get("firstName") || "");
  const lastName = String(formData.get("lastName") || "");
  const email = String(formData.get("email") || "");
  const phone = String(formData.get("phone") || "");
  const address = String(formData.get("address") || "");
  const city = String(formData.get("city") || "");
  const postalCode = String(formData.get("postalCode") || "");
  const country = String(formData.get("country") || "");

  if (!firstName || !lastName || !email || !phone || !address || !city || !postalCode || !country) {
    throw new Error("All fields are required");
  }

  // Get user's cart
  const cart = await prisma.cart.findFirst({
    where: { userId: session.user.id, status: "ACTIVE" },
    include: { items: { include: { variant: { include: { product: true } } } } },
  });

  if (!cart || cart.items.length === 0) {
    redirect("/cart");
  }

  // Calculate totals
  const subtotal = cart.items.reduce((sum, item) => sum + item.lineTotal, 0);
  const total = subtotal; // No tax/shipping for now

  // Create shipping address
  const shippingAddress = await prisma.address.create({
    data: {
      userId: session.user.id,
      fullName: `${firstName} ${lastName}`,
      line1: address,
      city,
      region: "",
      postalCode,
      country,
      phone,
    },
  });

  // Create order
  const order = await prisma.order.create({
    data: {
      userId: session.user.id,
      cartId: cart.id,
      status: "CREATED",
      currency: cart.currency,
      subtotal,
      total,
      shippingAddressId: shippingAddress.id,
      billingAddressId: shippingAddress.id, // Same for now
      items: {
        create: cart.items.map((item) => ({
          variantId: item.variantId,
          title: item.variant.product.title,
          sku: item.variant.sku,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        })),
      },
    },
  });

  // Update cart status
  await prisma.cart.update({
    where: { id: cart.id },
    data: { status: "ORDERED" },
  });

  // Clear cart
  await clearCart();

  // Redirect to order confirmation
  redirect(`/order/${order.id}`);
}

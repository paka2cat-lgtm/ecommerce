import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hasDb } from "@/lib/env";
import type { Product } from "@/lib/types";
import { getProductById } from "@/lib/catalog";

const CART_ID_COOKIE = "cart_id";

export async function getOrCreateCartId(): Promise<string | undefined> {
  if (!hasDb) return undefined;
  const jar = cookies();
  const existing = jar.get(CART_ID_COOKIE)?.value;
  if (existing) return existing;
  const cart = await prisma.cart.create({ data: {} });
  jar.set(CART_ID_COOKIE, cart.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return cart.id;
}

export async function addItemDb(productId: string, variantId: string, qty: number) {
  if (!hasDb) return;
  const cartId = await getOrCreateCartId();
  if (!cartId) return;
  const variant = await prisma.variant.findUnique({ where: { id: variantId } });
  if (!variant) return;
  const unitPrice = variant.price;
  const existing = await prisma.cartItem.findFirst({ where: { cartId, variantId } });
  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { qty: existing.qty + qty, lineTotal: unitPrice * (existing.qty + qty), unitPrice } });
  } else {
    await prisma.cartItem.create({ data: { cartId, variantId, quantity: qty, unitPrice, lineTotal: unitPrice * qty } as any });
  }
}

export async function updateItemDb(productId: string, variantId: string, qty: number) {
  if (!hasDb) return;
  const cartId = cookies().get(CART_ID_COOKIE)?.value;
  if (!cartId) return;
  const item = await prisma.cartItem.findFirst({ where: { cartId, variantId } });
  if (!item) return;
  if (qty <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity: qty, lineTotal: item.unitPrice * qty } as any });
  }
}

export async function removeItemDb(productId: string, variantId: string) {
  if (!hasDb) return;
  const cartId = cookies().get(CART_ID_COOKIE)?.value;
  if (!cartId) return;
  const item = await prisma.cartItem.findFirst({ where: { cartId, variantId } });
  if (item) await prisma.cartItem.delete({ where: { id: item.id } });
}

export async function clearCartDb() {
  if (!hasDb) return;
  const cartId = cookies().get(CART_ID_COOKIE)?.value;
  if (!cartId) return;
  await prisma.cartItem.deleteMany({ where: { cartId } });
}

export async function applyCouponDb(code: string) {
  if (!hasDb) return { ok: false, message: "No DB" };
  const cartId = await getOrCreateCartId();
  if (!cartId) return { ok: false, message: "No cart" };
  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.active) return { ok: false, message: "Invalid code" };
  const now = new Date();
  if ((coupon.startsAt && coupon.startsAt > now) || (coupon.endsAt && coupon.endsAt < now)) {
    return { ok: false, message: "Code not valid now" };
  }
  await prisma.cart.update({ where: { id: cartId }, data: { couponCode: code } as any });
  return { ok: true };
}

export async function getCartDetailed() {
  const cartId = cookies().get(CART_ID_COOKIE)?.value;
  if (!hasDb || !cartId) return undefined;
  const cart = await prisma.cart.findUnique({ where: { id: cartId }, include: { items: { include: { variant: true } } } });
  if (!cart) return undefined;
  let subtotal = 0;
  const rows = await Promise.all(
    cart.items.map(async (it) => {
      const product = await prisma.product.findFirst({ where: { variants: { some: { id: it.variantId } } } });
      const variant = it.variant as any;
      const price = variant.price;
      const line = price * it.quantity;
      subtotal += line;
      return {
        product: product ? { id: product.id, slug: product.slug, title: product.title, images: [] } : undefined,
        variant: { id: variant.id, title: variant.title, sku: variant.sku },
        qty: it.quantity,
        price,
        line,
      };
    })
  );
  return { rows, subtotal, couponCode: (cart as any).couponCode ?? null };
}

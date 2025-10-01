import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/currency";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function OrderConfirmationPage({ params }: { params: { id: string } }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/signin");
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      items: true,
      shippingAddress: true,
      billingAddress: true,
    },
  });

  if (!order || order.userId !== session.user.id) {
    redirect("/account");
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Order Confirmed!</h1>
        <p className="text-muted-foreground mt-2">Thank you for your order. We'll send you shipping updates at {order.shippingAddress?.phone}.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Order Details */}
        <div className="space-y-6">
          <div className="rounded-card border border-foreground/10 bg-card p-6">
            <h2 className="text-lg font-medium">Order #{order.number}</h2>
            <div className="mt-4 space-y-2">
              <p><strong>Status:</strong> {order.status}</p>
              <p><strong>Date:</strong> {order.createdAt.toLocaleDateString()}</p>
              <p><strong>Total:</strong> {formatCurrency(order.total)}</p>
            </div>
          </div>

          <div className="rounded-card border border-foreground/10 bg-card p-6">
            <h2 className="text-lg font-medium">Shipping Address</h2>
            <div className="mt-4">
              <p>{order.shippingAddress?.fullName}</p>
              <p>{order.shippingAddress?.line1}</p>
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.postalCode}</p>
              <p>{order.shippingAddress?.country}</p>
              <p>{order.shippingAddress?.phone}</p>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="rounded-card border border-foreground/10 bg-card p-6">
          <h2 className="text-lg font-medium">Order Items</h2>
          <div className="mt-4 space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4">
                <div className="h-16 w-16 relative flex-shrink-0 rounded border">
                  <div className="bg-muted flex items-center justify-center w-full h-full text-xs text-muted-foreground">
                    Image
                  </div>
                </div>
                <div className="flex-1">
                  <p className="font-medium">{item.title}</p>
                  <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <p className="font-medium">{formatCurrency(item.lineTotal)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t pt-4">
            <div className="flex justify-between font-medium">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link href="/account/orders">
          <Button>View Order History</Button>
        </Link>
      </div>
    </div>
  );
}

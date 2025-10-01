import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/currency";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/signin");
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: {
      items: {
        take: 1, // Just one for preview
      },
      shippingAddress: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Order History</h1>
        <Link href="/account">
          <Button variant="outline">Back to Account</Button>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No orders yet.</p>
          <div className="mt-4">
            <Link href="/collections/all" className="underline">Start Shopping</Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="rounded-card border border-foreground/10 bg-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-medium text-lg">Order #{order.number}</p>
                  <p className="text-sm text-muted-foreground">
                    Placed on {order.createdAt.toLocaleDateString()} • Status: {order.status}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatCurrency(order.total)}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {/* Items Preview */}
                <div className="md:col-span-2">
                  <h3 className="font-medium mb-2">Items</h3>
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 text-sm">
                        <div className="h-12 w-12 bg-muted rounded flex items-center justify-center">
                          {item.title.substring(0, 20)}...
                        </div>
                        <span>{item.title}</span>
                        <span className="ml-auto">Qty: {item.quantity}</span>
                      </div>
                    ))}
                    {order.items.length > 1 && (
                      <p className="text-xs text-muted-foreground">+ {order.items.length - 1} more items</p>
                    )}
                  </div>
                </div>

                {/* Shipping Info */}
                <div>
                  <h3 className="font-medium mb-2">Shipping</h3>
                  <div className="text-sm space-y-1">
                    <p>{order.shippingAddress?.fullName}</p>
                    <p>{order.shippingAddress?.line1}</p>
                    <p>{order.shippingAddress?.city}, {order.shippingAddress?.postalCode}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t flex justify-end">
                <Link href={`/order/${order.id}`}>
                  <Button>View Details</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

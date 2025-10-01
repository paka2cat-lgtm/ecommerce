import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/currency";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          items: true,
        },
      },
      addresses: true,
      wishlists: {
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    redirect("/auth/signin");
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">My Account</h1>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {/* Profile */}
        <div className="rounded-card border border-foreground/10 bg-card p-6">
          <h2 className="text-lg font-medium">Profile</h2>
          <div className="mt-4 space-y-2">
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Role:</strong> {user.role}</p>
          </div>
        </div>

        {/* Addresses */}
        <div className="rounded-card border border-foreground/10 bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Addresses</h2>
            <Button variant="outline" size="sm">Add Address</Button>
          </div>
          <div className="mt-4 space-y-2">
            {user.addresses.length === 0 ? (
              <p className="text-muted-foreground">No addresses saved.</p>
            ) : (
              user.addresses.map((addr) => (
                <div key={addr.id} className="p-3 border rounded">
                  <p>{addr.fullName}</p>
                  <p>{addr.line1}</p>
                  {addr.line2 && <p>{addr.line2}</p>}
                  <p>{addr.city}, {addr.region} {addr.postalCode}</p>
                  <p>{addr.country}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="rounded-card border border-foreground/10 bg-card p-6 md:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Recent Orders</h2>
            <Link href="/account/orders">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </div>
          <div className="mt-4 space-y-4">
            {user.orders.length === 0 ? (
              <p className="text-muted-foreground">No orders yet.</p>
            ) : (
              user.orders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded">
                  <div>
                    <p className="font-medium">Order #{order.number}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.createdAt.toLocaleDateString()} • {order.status}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(order.total)}</p>
                    <p className="text-sm text-muted-foreground">{order.items.length} items</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Wishlist */}
        <div className="rounded-card border border-foreground/10 bg-card p-6 md:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Wishlist</h2>
            <Link href="/account/wishlist">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </div>
          <div className="mt-4">
            {user.wishlists[0]?.items.length === 0 ? (
              <p className="text-muted-foreground">No items in wishlist.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {user.wishlists[0]?.items.slice(0, 3).map((item) => (
                  <div key={item.id} className="p-4 border rounded">
                    <Link href={`/product/${item.product.slug}`}>
                      <p className="font-medium">{item.product.title}</p>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

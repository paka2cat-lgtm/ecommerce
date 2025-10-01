import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/currency";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const [productsCount, ordersCount, usersCount] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count(),
  ]);

  const recentOrders = await prisma.order.findMany({
    include: {
      user: true,
      items: true,
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Admin Dashboard</h1>

      {/* Stats */}
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-card border border-foreground/10 bg-card p-6">
          <h3 className="text-lg font-medium">Total Products</h3>
          <p className="text-3xl font-bold mt-2">{productsCount}</p>
        </div>
        <div className="rounded-card border border-foreground/10 bg-card p-6">
          <h3 className="text-lg font-medium">Total Orders</h3>
          <p className="text-3xl font-bold mt-2">{ordersCount}</p>
        </div>
        <div className="rounded-card border border-foreground/10 bg-card p-6">
          <h3 className="text-lg font-medium">Total Users</h3>
          <p className="text-3xl font-bold mt-2">{usersCount}</p>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold tracking-tight">Recent Orders</h2>
          <Link href="/admin/orders">
            <Button variant="outline">View All Orders</Button>
          </Link>
        </div>

        <div className="rounded-card border border-foreground/10 bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="p-4 font-medium">Order #</th>
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Items</th>
                  <th className="p-4 font-medium">Total</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Date</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b last:border-b-0">
                    <td className="p-4">#{order.number}</td>
                    <td className="p-4">{order.user.email}</td>
                    <td className="p-4">{order.items.length} items</td>
                    <td className="p-4">{formatCurrency(order.total)}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs ${
                        order.status === "PAID" ? "bg-green-100 text-green-800" :
                        order.status === "FULFILLED" ? "bg-blue-100 text-blue-800" :
                        "bg-yellow-100 text-yellow-800"
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4">{order.createdAt.toLocaleDateString()}</td>
                    <td className="p-4">
                      <Link href={`/admin/orders/${order.id}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-12">
        <h2 className="text-xl font-semibold tracking-tight mb-6">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/products">
            <Button className="w-full">Manage Products</Button>
          </Link>
          <Link href="/admin/orders">
            <Button className="w-full" variant="outline">Manage Orders</Button>
          </Link>
          <Link href="/admin/users">
            <Button className="w-full" variant="outline">Manage Users</Button>
          </Link>
          <Link href="/admin/analytics">
            <Button className="w-full" variant="outline">View Analytics</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

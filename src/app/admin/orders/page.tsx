import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/currency";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminOrdersPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const orders = await prisma.order.findMany({
    include: {
      user: true,
      items: true,
      shippingAddress: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Order Management</h1>
        <Link href="/admin">
          <Button variant="outline">Back to Dashboard</Button>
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
              {orders.map((order) => (
                <tr key={order.id} className="border-b last:border-b-0">
                  <td className="p-4">#{order.number}</td>
                  <td className="p-4">
                    <div>
                      <p className="font-medium">{order.user.name}</p>
                      <p className="text-sm text-muted-foreground">{order.user.email}</p>
                    </div>
                  </td>
                  <td className="p-4">{order.items.length} items</td>
                  <td className="p-4">{formatCurrency(order.total)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs ${
                      order.status === "PAID" ? "bg-green-100 text-green-800" :
                      order.status === "FULFILLED" ? "bg-blue-100 text-blue-800" :
                      order.status === "CANCELED" ? "bg-red-100 text-red-800" :
                      "bg-yellow-100 text-yellow-800"
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4">{order.createdAt.toLocaleDateString()}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <Link href={`/admin/orders/${order.id}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                      <form action={updateOrderStatus} className="inline">
                        <input type="hidden" name="orderId" value={order.id} />
                        <input type="hidden" name="status" value="FULFILLED" />
                        <Button type="submit" size="sm" disabled={order.status === "FULFILLED"}>
                          Fulfill
                        </Button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

async function updateOrderStatus(formData: FormData) {
  "use server";

  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return;
  }

  const orderId = String(formData.get("orderId"));
  const status = String(formData.get("status"));

  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });

  // Revalidate or redirect
}

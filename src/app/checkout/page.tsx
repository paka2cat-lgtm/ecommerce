import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { products } from "@/lib/catalog";
import { formatCurrency } from "@/lib/currency";
import { getCartDetailed } from "@/lib/cart-server";
import { hasDb } from "@/lib/env";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createOrder } from "./actions";

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/signin");
  }

  let rows: { product: any; variant: any; qty: number; price: number; line: number }[] = [];
  let subtotal = 0;
  let couponCode: string | null = null;

  if (hasDb) {
    const dbCart = await getCartDetailed();
    if (dbCart) {
      rows = dbCart.rows as any;
      subtotal = dbCart.subtotal;
      couponCode = dbCart.couponCode;
    }
  } else {
    const raw = cookies().get("cart")?.value;
    const cart = raw ? (JSON.parse(raw) as { items: { productId: string; variantId: string; qty: number }[] }) : { items: [] };
    rows = cart.items
      .map((it) => {
        const p = products.find((x) => x.id === it.productId);
        if (!p) return null;
        const v = p.variants.find((vv) => vv.id === it.variantId) || p.variants[0];
        if (!v) return null;
        const price = v.price;
        const line = price * it.qty;
        return { product: p, variant: v, qty: it.qty, price, line };
      })
      .filter(Boolean) as any;
    subtotal = rows.reduce((s, r) => s + r.line, 0);
  }

  if (rows.length === 0) {
    redirect("/cart");
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {/* Order Summary */}
        <div className="space-y-6">
          <div className="rounded-card border border-foreground/10 bg-card p-6">
            <h2 className="text-lg font-medium">Order Summary</h2>
            <div className="mt-4 space-y-4">
              {rows.map((row) => (
                <div key={row.product.id} className="flex items-center gap-4">
                  <div className="h-16 w-16 relative flex-shrink-0 rounded border">
                    <img src={row.product.images[0]?.url || "/window.svg"} alt={row.product.title} className="object-contain w-full h-full" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{row.product.title}</p>
                    <p className="text-sm text-muted-foreground">Qty: {row.qty}</p>
                  </div>
                  <p className="font-medium">{formatCurrency(row.line)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between mt-2">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between mt-2 font-medium">
                <span>Total</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Checkout Form */}
        <div className="space-y-6">
          <form action={createOrder} className="space-y-6">
            {/* Shipping Address */}
            <div className="rounded-card border border-foreground/10 bg-card p-6">
              <h2 className="text-lg font-medium">Shipping Address</h2>
              <div className="mt-4 grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" name="firstName" required />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" name="lastName" required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" defaultValue={session.user.email || ""} required />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" name="phone" required />
                </div>
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea id="address" name="address" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input id="city" name="city" required />
                  </div>
                  <div>
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input id="postalCode" name="postalCode" required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" name="country" defaultValue="Kenya" required />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="rounded-card border border-foreground/10 bg-card p-6">
              <h2 className="text-lg font-medium">Payment</h2>
              <div className="mt-4">
                <p className="text-sm text-muted-foreground">
                  Payment will be processed via M-Pesa after order confirmation.
                </p>
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg">
              Place Order
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

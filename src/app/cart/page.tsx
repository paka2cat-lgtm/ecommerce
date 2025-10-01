import { cookies } from "next/headers";
import Link from "next/link";
import Image from "next/image";
import { products } from "@/lib/catalog";
import { formatCurrency } from "@/lib/currency";
import { updateCartItem, removeFromCart, clearCart, applyCoupon } from "./actions";
import { Button } from "@/components/ui/button";
import { getCartDetailed } from "@/lib/cart-server";
import { hasDb } from "@/lib/env";

export default async function CartPage() {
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
  }

  if (!hasDb) {
    const raw = (await cookies()).get("cart")?.value;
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

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Your cart</h1>

      {rows.length === 0 ? (
        <div className="mt-8 rounded-card border border-foreground/10 bg-card p-6">
          <p>Your cart is empty.</p>
          <div className="mt-4">
            <Link href="/collections/all" className="underline">Continue shopping</Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {rows.map((row) => (
              <div key={row.product.id} className="rounded-card border border-foreground/10 bg-card p-4 flex items-center gap-4">
                <div className="h-20 w-20 relative flex-shrink-0">
                  <Image src={row.product.images[0]?.url || "/window.svg"} alt={row.product.title} fill className="object-contain" />
                </div>
                <div className="flex-1">
                  <Link href={`/product/${row.product.slug}`} className="font-medium">{row.product.title}</Link>
                  <div className="text-xs text-foreground/60">Variant: {row.variant.title || row.variant.sku}</div>
                  <div className="text-sm text-foreground/70">{formatCurrency(row.price)}</div>
                </div>
                <form action={updateCartItem} className="flex items-center gap-2">
                  <input type="hidden" name="productId" value={row.product.id} />
                  <input type="hidden" name="variantId" value={row.variant.id} />
                  <input name="qty" defaultValue={row.qty} type="number" min={0} className="w-16 rounded-md border border-foreground/20 bg-transparent px-2 py-1" />
                  <Button size="sm" variant="subtle">Update</Button>
                </form>
                <form action={removeFromCart}>
                  <input type="hidden" name="productId" value={row.product.id} />
                  <input type="hidden" name="variantId" value={row.variant.id} />
                  <Button size="sm" variant="ghost">Remove</Button>
                </form>
              </div>
            ))}
          </div>

          <div className="rounded-card border border-foreground/10 bg-card p-6 h-fit sticky top-24">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground/70">Subtotal</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            {hasDb && (
              <form action={applyCoupon} className="mt-3 flex gap-2">
                <input name="code" placeholder="Promo code" className="flex-1 rounded-md border border-foreground/20 bg-transparent px-3 py-2 text-sm" defaultValue={couponCode ?? ""} />
                <Button type="submit" variant="subtle">Apply</Button>
              </form>
            )}
            <p className="text-xs text-foreground/60 mt-2">Taxes and shipping calculated at checkout.</p>
            <div className="mt-4 flex gap-2">
              <Link href="/checkout" className="flex-1">
                <Button className="w-full">Checkout</Button>
              </Link>
              <form action={clearCart}>
                <Button type="submit" variant="outline">Clear</Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

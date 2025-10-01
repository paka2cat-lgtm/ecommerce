import Link from "next/link";
import Image from "next/image";
import { Product } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/currency";
import { addToCart } from "@/app/cart/actions";
import { Tilt } from "@/components/motion/tilt";
import { QuickView } from "@/components/quick-view";

export function ProductCard({ product }: { product: Product }) {
  const price = product.variants[0]?.price ?? 0;
  return (
    <Tilt className="group rounded-card border border-foreground/10 bg-card overflow-hidden transition-transform will-change-transform hover:-translate-y-0.5">
      <div className="relative">
        <Link href={`/product/${product.slug}`} className="block">
          <div className="aspect-[16/10] relative">
            <Image src={product.images[0]?.url || "/window.svg"} alt={product.images[0]?.alt || product.title} fill className="object-contain p-6 transition-transform duration-300 group-hover:scale-[1.03]" />
          </div>
        </Link>
        <div className="pointer-events-none absolute right-3 top-3 opacity-0 transition-opacity group-hover:opacity-100">
          <form action={addToCart} className="pointer-events-auto">
            <input type="hidden" name="productId" value={product.id} />
            <input type="hidden" name="variantId" value={product.variants[0]?.id || ""} />
            <input type="hidden" name="qty" value={1} />
            <Button size="sm" variant="subtle">Quick add</Button>
          </form>
        </div>
        <div className="pointer-events-none absolute left-3 top-3 opacity-0 transition-opacity group-hover:opacity-100">
          <QuickView product={product} />
        </div>
      </div>
      <div className="p-4 flex items-start justify-between gap-3">
        <div>
          <Link href={`/product/${product.slug}`} className="font-medium">
            {product.title}
          </Link>
          <p className="text-sm text-foreground/70">{formatCurrency(price)}</p>
        </div>
        <form action={addToCart} className="hidden sm:block">
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="variantId" value={product.variants[0]?.id || ""} />
          <input type="hidden" name="qty" value={1} />
          <Button size="sm">Add</Button>
        </form>
      </div>
    </Tilt>
  );
}

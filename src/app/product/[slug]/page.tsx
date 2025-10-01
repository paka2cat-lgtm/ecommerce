import { getProductBySlug } from "@/lib/data";
import { formatCurrency } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/app/cart/actions";
import { Gallery } from "@/components/pdp/gallery";
import { VariantPicker } from "@/components/pdp/variant-picker";
import { StickyATC } from "@/components/pdp/sticky-atc";
import { RelatedItems } from "@/components/pdp/related";
import { PurchasePanel } from "@/components/pdp/purchase-panel";
import { Reviews } from "@/components/pdp/reviews";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12 text-center">
        <h1 className="text-2xl font-semibold mb-4">Product Not Found</h1>
        <p className="text-muted-foreground mb-6">The product you're looking for doesn't exist or has been removed.</p>
        <a href="/" className="text-primary hover:underline">Go back to home</a>
      </div>
    );
  }

  const price = product.variants[0]?.price ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-12">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <Gallery images={product.images} title={product.title} />
        </div>
        <div className="space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight">{product.title}</h1>
          <p className="text-foreground/70">{product.subtitle}</p>
          <p className="text-sm text-foreground/70">{product.description}</p>
          <PurchasePanel product={product} />
          <StickyATC price={price} />
        </div>
      </div>

      <div className="md:col-span-2">
        <RelatedItems productId={product.id} />
      </div>

      <Reviews productId={product.id} />
    </div>
  );
}

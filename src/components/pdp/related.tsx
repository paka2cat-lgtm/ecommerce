import { getProductBySlug, listProductsByCategory } from "@/lib/data";
import { ProductGrid } from "@/components/product-grid";

export async function RelatedItems({ productId }: { productId: string }) {
  const current = await getProductBySlug(productId);
  if (!current) return null;
  const category = current.categorySlugs[0];
  const all = await listProductsByCategory(category);
  const related = all.filter((p) => p.id !== current.id).slice(0, 3);

  if (!related.length) return null;

  return (
    <div className="mt-12">
      <h2 className="text-xl font-semibold tracking-tight">Related items</h2>
      <div className="mt-4">
        <ProductGrid products={related} />
      </div>
    </div>
  );
}

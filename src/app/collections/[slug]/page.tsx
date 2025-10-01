import { categories } from "@/lib/catalog";
import { listProductsByCategory } from "@/lib/data";
import { ProductGrid } from "@/components/product-grid";
import { Suspense } from "react";

function ProductGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-square bg-muted rounded-card"></div>
          <div className="p-4 space-y-2">
            <div className="h-4 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function CollectionPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const valid = categories.find((c) => c.slug === slug);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-2xl md:text-3xl font-semibold tracking-tight capitalize">{valid?.name ?? "All Products"}</h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductGridWrapper slug={valid ? slug : "all"} />
      </Suspense>
    </div>
  );
}

async function ProductGridWrapper({ slug }: { slug: string }) {
  const items = await listProductsByCategory(slug);
  return <ProductGrid products={items} />;
}

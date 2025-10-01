import { searchProducts } from "@/lib/data";
import { ProductGrid } from "@/components/product-grid";
import { Suspense } from "react";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";

interface SearchPageProps {
  searchParams: { q?: string };
}

async function SearchResults({ query }: { query: string }) {
  const products = await searchProducts(query);
  return <ProductGrid products={products} />;
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || "";

  if (!query) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-12 text-center">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Search Products</h1>
        <p className="text-muted-foreground mt-4">Enter a search term to find products.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
          Search results for "{query}"
        </h1>
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <SearchResults query={query} />
      </Suspense>
    </div>
  );
}

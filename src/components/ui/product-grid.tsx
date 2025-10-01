import { ProductCard } from "./product-card";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

interface ProductGridProps {
  products: Product[];
  className?: string;
  loading?: boolean;
}

export function ProductGrid({ products, className }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No products found.</p>
      </div>
    );
  }

  return (
    <div className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", className)}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          id={product.id}
          slug={product.slug}
          title={product.title}
          subtitle={product.subtitle}
          brand={product.brand}
          price={product.variants[0]?.price || 0}
          currency="USD"
          imageUrl={product.images[0]?.url}
          imageAlt={product.title}
          averageRating={product.averageRating}
          reviewCount={product.reviewCount}
        />
      ))}
    </div>
  );
}

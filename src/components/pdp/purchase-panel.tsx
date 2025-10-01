"use client";

import * as React from "react";
import { Product } from "@/lib/types";
import { formatCurrency } from "@/lib/currency";
import { VariantPicker } from "@/components/pdp/variant-picker";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/app/cart/actions";

export function PurchasePanel({ product }: { product: Product }) {
  const [variantId, setVariantId] = React.useState(product.variants[0]?.id);
  const selected = product.variants.find((v) => v.id === variantId) || product.variants[0];
  const stock = selected?.inventory ?? 0;
  const inStock = stock > 0;
  const lowStock = inStock && stock <= 5;

  return (
    <div className="space-y-6">
      <div className="text-xl font-medium">{formatCurrency(selected?.price ?? 0)}</div>
      <VariantPicker variants={product.variants} onChange={setVariantId} />

      <div className="text-sm">
        {inStock ? (
          <span className={lowStock ? "text-accent" : "text-green-600 dark:text-green-400"}>
            {lowStock ? `Low stock (${stock} left)` : "In stock"}
          </span>
        ) : (
          <span className="text-red-600 dark:text-red-400">Out of stock</span>
        )}
      </div>

      <form action={addToCart} className="flex items-center gap-3">
        <input type="hidden" name="productId" value={product.id} />
        <input type="hidden" name="variantId" value={variantId} />
        <input type="hidden" name="qty" value={1} />
        <Button disabled={!inStock} className="hidden md:inline-flex">Add to cart</Button>
      </form>

      {/* Desktop sticky panel */}
      <div className="hidden md:block sticky top-24 rounded-card border border-foreground/10 bg-card p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-foreground/70">Price</div>
          <div className="font-medium">{formatCurrency(selected?.price ?? 0)}</div>
        </div>
        <form action={addToCart} className="mt-3">
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="variantId" value={variantId} />
          <input type="hidden" name="qty" value={1} />
          <Button disabled={!inStock} className="w-full">Add to cart</Button>
        </form>
      </div>
    </div>
  );
}

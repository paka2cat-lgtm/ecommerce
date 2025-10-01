"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "./button";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";

interface ProductCardProps {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  brand?: string;
  price: number;
  currency: string;
  imageUrl?: string;
  imageAlt?: string;
  className?: string;
  isWishlisted?: boolean;
  onWishlistToggle?: () => void;
  averageRating?: number;
  reviewCount?: number;
}

export function ProductCard({
  id,
  slug,
  title,
  subtitle,
  brand,
  price,
  currency,
  imageUrl,
  imageAlt,
  className,
  isWishlisted = false,
  onWishlistToggle,
  averageRating,
  reviewCount,
}: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(isWishlisted);
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!session) {
      // Redirect to sign in
      window.location.href = "/auth/signin";
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/wishlist/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id }),
      });

      if (res.ok) {
        const data = await res.json();
        setWishlisted(data.action === "added");
        onWishlistToggle?.();
        toast.success(data.action === "added" ? "Added to wishlist" : "Removed from wishlist");
      } else {
        toast.error("Failed to update wishlist");
      }
    } catch (error) {
      console.error("Wishlist toggle failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("group relative overflow-hidden rounded-card border border-foreground/10 bg-card hover:shadow-lg transition-shadow", className)}>
      <Link href={`/product/${slug}`} className="block">
        <div className="aspect-square relative overflow-hidden bg-muted">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt || title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No image
            </div>
          )}
          <button
            onClick={handleWishlist}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors"
          >
            <Heart className={cn("h-4 w-4", wishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground")} />
          </button>
        </div>
        <div className="p-4 space-y-2">
          {brand && (
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {brand}
            </p>
          )}
          <h3 className="font-medium text-sm leading-tight line-clamp-2">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {subtitle}
            </p>
          )}
          {averageRating !== undefined && (
            <div className="flex items-center gap-1 text-sm text-yellow-600">
              <span className="text-xs">⭐</span>
              <span>{averageRating.toFixed(1)}</span>
              {reviewCount !== undefined && reviewCount > 0 && (
                <span className="text-xs text-muted-foreground">({reviewCount})</span>
              )}
            </div>
          )}
          <p className="font-semibold text-sm">
            {currency} {price.toLocaleString()}
          </p>
        </div>
      </Link>
      <div className="p-4 pt-0">
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => toast.success("Added to cart")}
        >
          Add to Cart
        </Button>
      </div>
    </div>
  );
}

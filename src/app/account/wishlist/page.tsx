import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/product-grid";

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/signin");
  }

  const wishlist = await prisma.wishlist.findFirst({
    where: { userId: session.user.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              variants: true,
              images: true,
            },
          },
        },
      },
    },
  });

  const products = wishlist?.items.map((item) => ({
    id: item.product.id,
    slug: item.product.slug,
    title: item.product.title,
    subtitle: item.product.subtitle,
    brand: item.product.brand,
    price: item.product.variants[0]?.price ?? 0,
    currency: item.product.variants[0]?.currency ?? "KES",
    imageUrl: item.product.images[0]?.url,
    imageAlt: item.product.images[0]?.alt,
  })) || [];

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">My Wishlist</h1>
      <ProductGrid products={products} />
    </div>
  );
}

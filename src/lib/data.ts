import { prisma } from "@/lib/prisma";
import { products as mockProducts, categories as mockCategories } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export async function listProductsByCategory(categorySlug: string): Promise<Product[]> {
  const useDb = !!process.env.DATABASE_URL;
  if (!useDb) return mockCategory(categorySlug);
  try {
    const where = categorySlug === "all" ? {} : { categories: { some: { slug: categorySlug } } };
    const items = await prisma.product.findMany({
      where,
      include: {
        variants: true,
        images: true,
        categories: true,
        reviews: {
          select: { rating: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 48,
    });
    return items.map(toProduct);
  } catch (error) {
    console.error("Error fetching products by category:", error);
    return mockCategory(categorySlug);
  }
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const useDb = !!process.env.DATABASE_URL;
  if (!useDb) return mockProducts.find((p) => p.slug === slug);
  try {
    const item = await prisma.product.findUnique({
      where: { slug },
      include: { variants: true, images: true, categories: true },
    });
    return item ? toProduct(item) : undefined;
  } catch {
    return mockProducts.find((p) => p.slug === slug);
  }
}

function toProduct(db: any): Product {
  const reviews = db.reviews || [];
  const averageRating = reviews.length > 0 ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length : undefined;

  return {
    id: db.id,
    slug: db.slug,
    title: db.title,
    subtitle: db.subtitle ?? undefined,
    description: db.description ?? undefined,
    brand: db.brand ?? undefined,
    categorySlugs: (db.categories || []).map((c: any) => c.slug),
    images: (db.images || []).map((m: any) => ({ url: m.url, alt: m.alt ?? undefined, width: m.width ?? undefined, height: m.height ?? undefined })),
    variants: (db.variants || []).map((v: any) => ({ id: v.id, sku: v.sku, title: v.title ?? undefined, price: v.price, inventory: v.inventory })),
    active: db.active,
    averageRating,
    reviewCount: reviews.length,
  };
}

export async function searchProducts(query: string, categorySlug?: string): Promise<Product[]> {
  const useDb = !!process.env.DATABASE_URL;
  if (!useDb) return mockSearch(query, categorySlug);
  try {
    const where: any = {};
    if (categorySlug && categorySlug !== "all") {
      where.categories = { some: { slug: categorySlug } };
    }
    if (query) {
      where.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { subtitle: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
      ];
    }
    const items = await prisma.product.findMany({
      where,
      include: {
        variants: true,
        images: true,
        categories: true,
        reviews: {
          select: { rating: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 48,
    });
    return items.map(toProduct);
  } catch {
    return mockSearch(query, categorySlug);
  }
}

function mockCategory(slug: string): Product[] {
  if (slug === "all") return mockProducts;
  return mockProducts.filter((p) => p.categorySlugs.includes(slug));
}

function mockSearch(query: string, categorySlug?: string): Product[] {
  let results = mockProducts;
  if (categorySlug && categorySlug !== "all") {
    results = results.filter((p) => p.categorySlugs.includes(categorySlug));
  }
  if (query) {
    results = results.filter((p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.subtitle?.toLowerCase().includes(query.toLowerCase()) ||
      p.description?.toLowerCase().includes(query.toLowerCase())
    );
  }
  return results;
}

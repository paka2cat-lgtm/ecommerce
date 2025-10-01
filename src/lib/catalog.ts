import { Product, Category } from "./types";

// Mock categories
export const categories: Category[] = [
  { slug: "all", name: "All Products" },
  { slug: "fashion", name: "Fashion" },
  { slug: "electronics", name: "Electronics" },
  { slug: "home", name: "Home & Living" },
];

// Mock products (KES minor units)
export const products: Product[] = [
  {
    id: "p-tee-001",
    slug: "nairobitee",
    title: "Nairobi Heritage Tee",
    subtitle: "Soft cotton, local print",
    brand: "Ecom Luxe",
    description:
      "Celebrate Nairobi with this premium tee. Breathable cotton and a timeless silhouette.",
    categorySlugs: ["fashion"],
    images: [
      { url: "/window.svg", alt: "Tee" },
    ],
    variants: [
      { id: "v-tee-001-s", sku: "TEE-NAI-S", title: "S", price: 2500_00, inventory: 12 },
      { id: "v-tee-001-m", sku: "TEE-NAI-M", title: "M", price: 2500_00, inventory: 23 },
      { id: "v-tee-001-l", sku: "TEE-NAI-L", title: "L", price: 2500_00, inventory: 8 },
    ],
    active: true,
  },
  {
    id: "p-headphones-001",
    slug: "safari-sound",
    title: "Safari Sound Headphones",
    subtitle: "Wireless ANC over-ears",
    brand: "Ecom Luxe",
    description:
      "Crisp audio with active noise cancelling. Long battery life for daily commutes.",
    categorySlugs: ["electronics"],
    images: [
      { url: "/window.svg", alt: "Headphones" },
    ],
    variants: [
      { id: "v-head-001", sku: "HEAD-ANC-1", title: "Default", price: 12999_00, inventory: 15 },
    ],
    active: true,
  },
  {
    id: "p-mug-001",
    slug: "karibu-mug",
    title: "Karibu Ceramic Mug",
    subtitle: "Hand-glazed stoneware",
    brand: "Ecom Luxe",
    description:
      "Warm mornings, warmer coffee. Hand-glazed ceramic with a comfortable handle.",
    categorySlugs: ["home"],
    images: [
      { url: "/window.svg", alt: "Mug" },
    ],
    variants: [
      { id: "v-mug-001", sku: "MUG-KAR-1", title: "Default", price: 1499_00, inventory: 40 },
    ],
    active: true,
  },
];

export function listProductsByCategory(slug: string) {
  if (slug === "all") return products;
  return products.filter((p) => p.categorySlugs.includes(slug));
}

export function getProductBySlug(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getProductById(id: string) {
  return products.find((p) => p.id === id);
}

export type Variant = {
  id: string;
  sku: string;
  title?: string;
  price: number; // minor units (cents)
  inventory: number;
};

export type Product = {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;
  brand?: string;
  categorySlugs: string[];
  images: { url: string; alt?: string; width?: number; height?: number }[];
  variants: Variant[];
  active: boolean;
  averageRating?: number;
  reviewCount?: number;
};

export type Category = {
  slug: string;
  name: string;
  description?: string;
};

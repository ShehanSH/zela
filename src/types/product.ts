export type ProductStatus = "available" | "sold-out" | "coming-soon";

export type ProductCategory =
  | "office-wear"
  | "casual-wear"
  | "tops"
  | "blouses"
  | "dresses";

export interface Product {
  id: string;
  slug: string;
  name: string;
  price?: number;
  /** When set and lower than `price`, the product is shown as an offer. */
  salePrice?: number;
  /** Short badge shown on offers, e.g. "20% OFF". Generated if left empty. */
  offerLabel?: string;
  currency?: string;
  color?: string;
  material?: string;
  sizes?: string[];
  images: string[];
  categories: ProductCategory[];
  status: ProductStatus;
  isNewArrival?: boolean;
  featuredLabel?: string;
  description?: string;
  seoTitle?: string;
  seoDescription?: string;
  alt: string;
  /** Higher numbers sort first. Set from the clock when a product is created. */
  displayOrder?: number;
}

export interface Collection {
  slug: ProductCategory;
  name: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  image: string;
}

/** Site-wide promotion banner, stored in Firestore at `settings/promo`. */
export interface Promo {
  enabled: boolean;
  text: string;
  link?: string;
}

export interface CartItem {
  productId: string;
  size?: string;
  quantity: number;
}

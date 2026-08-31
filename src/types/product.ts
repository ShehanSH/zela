export type ProductStatus = "available" | "sold-out" | "coming-soon";

/** Category slug stored on products, e.g. "office-wear". Managed in the admin dashboard. */
export type ProductCategory = string;

export interface Product {
  id: string;
  slug: string;
  name: string;
  price?: number;
  /**
   * Prices for sizes that cost more or less than `price`. Sizes left out cost
   * `price`, so a product where every size costs the same has nothing here.
   * Usually only XL is listed, e.g. `{ XL: 1890 }`.
   */
  sizePrices?: Record<string, number> | null;
  /**
   * The offer, as a percentage off, e.g. `20`. Set in the dashboard and applied
   * to whichever price the size costs, so every size is reduced by the same
   * percentage.
   */
  offerPercent?: number | null;
  /**
   * The reduced price of the base `price`, worked out from `offerPercent` when
   * the product is saved. Older products set this directly.
   */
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
  /** Higher numbers sort first. Set in the admin product list with ↑ ↓ or when a product is created. */
  displayOrder?: number;
}

export interface Collection {
  slug: string;
  name: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  image: string;
}

/** Categories document at `settings/categories` in Firestore. */
export interface CategoriesSetting {
  items: Collection[];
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

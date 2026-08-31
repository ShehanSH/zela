import type { Product, ProductCategory } from "../types/product";

export function findBySlug(products: Product[], slug: string) {
  return products.find((product) => product.slug === slug);
}

export function findById(products: Product[], id: string) {
  return products.find((product) => product.id === id);
}

export function newArrivals(products: Product[]) {
  return products.filter((product) => product.isNewArrival);
}

export function available(products: Product[]) {
  return products.filter((product) => product.status === "available");
}

export function soldOut(products: Product[]) {
  return products.filter((product) => product.status === "sold-out");
}

export function comingSoon(products: Product[]) {
  return products.filter((product) => product.status === "coming-soon");
}

export function featured(products: Product[]) {
  return products.filter((product) => product.featuredLabel && product.status === "available");
}

export function onOffer(products: Product[]) {
  return products.filter((product) => isOnOffer(product));
}

export function byCategory(products: Product[], slug: string) {
  return products.filter((product) => product.categories.includes(slug as ProductCategory));
}

export function related(products: Product[], product: Product, limit = 4) {
  return products
    .filter(
      (item) =>
        item.id !== product.id &&
        item.categories.some((category) => product.categories.includes(category)),
    )
    .slice(0, limit);
}

/** Products saved before offers were a percentage carry only a sale price. */
function ratioFromSalePrice(product: Product) {
  const { price, salePrice } = product;
  if (price && salePrice && salePrice < price) return (price - salePrice) / price;
  return 0;
}

/** How much the offer takes off, as a fraction: 0.2 means 20% off. */
export function discountRatio(product: Product) {
  const percent = product.offerPercent;
  if (percent && percent > 0 && percent < 100) return percent / 100;
  return ratioFromSalePrice(product);
}

export function isOnOffer(product: Product) {
  return product.price != null && discountRatio(product) > 0;
}

/** The price a customer actually pays, before any size is chosen. */
export function effectivePrice(product: Product) {
  return effectivePriceForSize(product);
}

/** The normal, pre-offer price of one size. Sizes without their own price cost `price`. */
export function priceForSize(product: Product, size?: string) {
  const own = size ? product.sizePrices?.[size] : undefined;
  return own ?? product.price;
}

/**
 * What a customer pays for one size. The offer percentage comes off whatever
 * that size costs, so a dearer XL is reduced by the same percentage.
 */
export function effectivePriceForSize(product: Product, size?: string) {
  const normal = priceForSize(product, size);
  if (normal == null) return undefined;

  const ratio = discountRatio(product);
  return ratio > 0 ? Math.round(normal * (1 - ratio)) : normal;
}

/**
 * The cheapest and dearest a product can be across its sizes. Used to show
 * "From Rs. X" before the customer picks a size.
 */
export function priceRange(product: Product) {
  const sizes = product.sizes?.length ? product.sizes : [undefined];
  const prices = sizes
    .map((size) => effectivePriceForSize(product, size))
    .filter((price): price is number => price != null);

  if (!prices.length) return null;
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

/** True when the sizes do not all cost the same. */
export function hasMixedPrices(product: Product) {
  const range = priceRange(product);
  return Boolean(range && range.min !== range.max);
}

export function discountPercent(product: Product) {
  return Math.round(discountRatio(product) * 100);
}

export function offerBadge(product: Product) {
  if (!isOnOffer(product)) return null;
  return product.offerLabel?.trim() || `${discountPercent(product)}% OFF`;
}

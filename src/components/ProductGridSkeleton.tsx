export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="product-card-skeleton">
          <div className="product-card-skeleton-image" />
          <div className="product-card-skeleton-line" />
          <div className="product-card-skeleton-line is-short" />
        </div>
      ))}
    </div>
  );
}

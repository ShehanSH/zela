import { useState } from "react";
import type { Product } from "../types/product";

export function ProductGallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const current = product.images[index] ?? product.images[0];

  return (
    <div className="gallery">
      <div className="gallery-main">
        <img
          src={current}
          alt={`${product.alt} — view ${index + 1}`}
          width={900}
          height={1200}
          decoding="async"
        />
        {product.images.length > 1 ? (
          <>
            <button
              type="button"
              className="gallery-nav prev"
              aria-label="Previous image"
              onClick={() => setIndex((value) => (value === 0 ? product.images.length - 1 : value - 1))}
            >
              ‹
            </button>
            <button
              type="button"
              className="gallery-nav next"
              aria-label="Next image"
              onClick={() => setIndex((value) => (value === product.images.length - 1 ? 0 : value + 1))}
            >
              ›
            </button>
          </>
        ) : null}
      </div>
      {product.images.length > 1 ? (
        <div className="gallery-thumbs" role="tablist" aria-label="Product images">
          {product.images.map((image, imageIndex) => (
            <button
              key={image}
              type="button"
              role="tab"
              aria-selected={imageIndex === index}
              className={imageIndex === index ? "is-active" : ""}
              onClick={() => setIndex(imageIndex)}
            >
              <img src={image} alt="" width={120} height={160} loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

import { useRef, useState, type TouchEvent } from "react";
import type { Product } from "../types/product";

export function ProductGallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const current = product.images[index] ?? product.images[0];
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  function step(direction: 1 | -1) {
    setIndex((value) => (value + direction + product.images.length) % product.images.length);
  }

  function onTouchEnd(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || product.images.length < 2) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    // Only a mostly sideways swipe changes the photo, so page scrolling still works.
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }

  return (
    <div className="gallery">
      <div
        className="gallery-main"
        onTouchStart={(event) => {
          touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }}
        onTouchEnd={onTouchEnd}
      >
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
              onClick={() => step(-1)}
            >
              ‹
            </button>
            <button
              type="button"
              className="gallery-nav next"
              aria-label="Next image"
              onClick={() => step(1)}
            >
              ›
            </button>
            <span className="gallery-count">
              {index + 1} / {product.images.length}
            </span>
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
              <img src={image} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

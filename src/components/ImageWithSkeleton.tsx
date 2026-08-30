import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fetchPriority?: "high" | "low" | "auto";
  sizes?: string;
};

export function ImageWithSkeleton({ src, alt, className = "", eager = false, fetchPriority, sizes }: Props) {
  const [loaded, setLoaded] = useState(false);

  return (
    <span className={`img-frame ${loaded ? "is-loaded" : ""} ${className}`.trim()}>
      <span className="img-skeleton" aria-hidden="true" />
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchpriority={fetchPriority}
        sizes={sizes}
        onLoad={() => setLoaded(true)}
      />
    </span>
  );
}

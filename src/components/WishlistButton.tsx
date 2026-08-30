import { useToast } from "../hooks/useToast";
import { useWishlist } from "../hooks/useWishlist";

export function WishlistButton({
  productId,
  productName,
  className = "",
}: {
  productId: string;
  productName: string;
  className?: string;
}) {
  const { has, toggle } = useWishlist();
  const { notify } = useToast();
  const saved = has(productId);

  return (
    <button
      type="button"
      className={`wishlist-btn ${saved ? "is-saved" : ""} ${className}`.trim()}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        const added = toggle(productId);
        notify(added ? "Saved to wishlist" : "Removed from wishlist");
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 20s-7.2-4.54-9.33-8.4C1.2 8.8 2.4 5.5 5.5 4.7c1.84-.48 3.7.3 4.7 1.86C11.2 5 13.06 4.22 14.9 4.7c3.1.8 4.3 4.1 2.83 6.9C19.2 15.46 12 20 12 20z"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </button>
  );
}

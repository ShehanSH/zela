import { Link, NavLink } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { useWishlist } from "../hooks/useWishlist";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsAppLink";

/**
 * Bottom navigation for phones, within thumb reach. Hidden on wider screens,
 * and on product pages that show the buy bar instead (see index.css).
 */
export function MobileTabBar() {
  const { count } = useWishlist();
  const { count: cartCount } = useCart();

  return (
    <nav className="tabbar" aria-label="Quick links">
      <NavLink to="/" end>
        <Icon path="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4Z" />
        Home
      </NavLink>
      <Link to="/collection">
        <Icon path="M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z" />
        Shop
      </Link>
      <WhatsAppLink className="tabbar-chat">
        <WhatsAppIcon size={22} />
        Chat
      </WhatsAppLink>
      <NavLink to="/wishlist" aria-label={`Wishlist, ${count} saved`}>
        <Icon path="M12 20.5 4.6 13a4.6 4.6 0 0 1 6.5-6.5l.9.9.9-.9A4.6 4.6 0 0 1 19.4 13Z" />
        {count > 0 ? <span className="count-pill">{count}</span> : null}
        Wishlist
      </NavLink>
      <NavLink to="/cart" aria-label={`Cart, ${cartCount} items`}>
        <Icon path="M6.5 8h11l-.7 12h-9.6ZM9 8V6.6a3 3 0 0 1 6 0V8" />
        {cartCount > 0 ? <span className="count-pill">{cartCount}</span> : null}
        Cart
      </NavLink>
    </nav>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

import { Link } from "react-router-dom";
import { SocialLinks } from "./SocialLinks";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <img src="/newlogo.png" alt="Zela" width="88" height="88" />
          <p className="footer-tagline">Office &amp; Casual Wear</p>
        </div>
        <div>
          <p className="footer-heading">Explore</p>
          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/collection">Collection</Link>
            </li>
            <li>
              <Link to="/about">About Us</Link>
            </li>
            <li>
              <Link to="/#contact">Contact</Link>
            </li>
            <li>
              <Link to="/wishlist">Wishlist</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="footer-heading">Connect</p>
          <SocialLinks className="footer-social" />
        </div>
      </div>
      <p className="footer-copy">© {new Date().getFullYear()} Zela. Made in Sri Lanka.</p>
    </footer>
  );
}

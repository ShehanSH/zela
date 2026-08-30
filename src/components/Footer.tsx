import { Link } from "react-router-dom";
import { BRAND, SOCIAL } from "../data/site";
import { WhatsAppLink } from "./WhatsAppLink";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <img src="/newlogo.png" alt="Zela" width="88" height="88" />
          <p className="footer-tagline">Office &amp; Casual Wear</p>
          <p className="footer-note">{BRAND.madeIn}</p>
          <p className="footer-note">{BRAND.delivery}</p>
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
              <Link to="/new-arrivals">Shop</Link>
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
          <ul>
            <li>
              <WhatsAppLink>WhatsApp</WhatsAppLink>
            </li>
            <li>
              <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <a href={SOCIAL.facebook} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
            </li>
            <li>
              <a href={SOCIAL.tiktok} target="_blank" rel="noopener noreferrer">
                TikTok
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="footer-copy">© {new Date().getFullYear()} Zela. Made in Sri Lanka.</p>
    </footer>
  );
}

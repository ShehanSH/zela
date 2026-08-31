import { Link } from "react-router-dom";
import { BRAND, SITE_URL, SOCIAL } from "../data/site";
import { useCatalog } from "../data/catalog";
import { HomeCatalog } from "../components/HomeCatalog";
import { MadeInNote } from "../components/MadeInNote";
import { Seo } from "../components/Seo";
import { SocialLinks } from "../components/SocialLinks";
import { WhatsAppIcon, WhatsAppLink } from "../components/WhatsAppLink";

function iconForCategory(slug: string) {
  if (slug.includes("blouse")) return "blouse";
  if (slug.includes("dress")) return "dress";
  if (slug.includes("top")) return "top";
  return "top";
}

export function HomePage() {
  const { categories } = useCatalog();

  const stripCategories = [
    ...categories.slice(0, 3).map((category) => ({
      to: `/collections/${category.slug}`,
      name: category.name,
      text: category.description,
      icon: iconForCategory(category.slug),
    })),
    {
      to: "/#shop-new",
      name: "New Arrivals",
      text: "Fresh styles just for you.",
      icon: "spark",
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Zela",
      url: SITE_URL,
      logo: `${SITE_URL}/newlogo.png`,
      description: "Women's office and casual wear made in Sri Lanka.",
      areaServed: "Sri Lanka",
      sameAs: [SOCIAL.instagram, SOCIAL.facebook, SOCIAL.tiktok],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Zela",
      url: SITE_URL,
    },
  ];

  return (
    <>
      <Seo
        title="Zela | Women's Office & Casual Wear in Sri Lanka"
        description="Discover timeless office and casual wear designed for comfort, confidence and you. Browse Zela and order via WhatsApp."
        path="/"
        image="/hero-banner-small.webp"
        jsonLd={jsonLd}
      />

      <section className="hero">
        <picture className="hero-media">
          <source media="(min-width: 900px)" srcSet="/hero-banner.webp" />
          <img
            src="/hero-banner-small.webp"
            alt="Woman wearing a lilac embroidered puff sleeve blouse from Zela"
            width={2000}
            height={1067}
            fetchpriority="high"
            decoding="async"
          />
        </picture>

        <div className="hero-copy">
          <p className="eyebrow">Where confidence meets everyday elegance</p>
          <h1>Elevate Your Everyday Style.</h1>
          <p className="hero-text">
            Discover timeless office &amp; casual wear designed for comfort, confidence and you.
          </p>
          <div className="hero-actions">
            <WhatsAppLink className="btn btn-gold">
              <WhatsAppIcon />
              Shop on WhatsApp
            </WhatsAppLink>
            <Link className="btn btn-gold-outline" to="/#shop">
              Browse collection
            </Link>
          </div>
        </div>
      </section>

      <ul className="trust-bar">
        <li>
          <RibbonIcon />
          <div>
            <strong>Quality fabrics</strong>
            <span>Comfort meets style</span>
          </div>
        </li>
        <li>
          <HangerIcon />
          <div>
            <strong>Trending designs</strong>
            <span>Stay stylish always</span>
          </div>
        </li>
        <li>
          <DeliveryIcon />
          <div>
            <strong>Island delivery</strong>
            <span>All island delivery available</span>
          </div>
        </li>
      </ul>

      <nav className="category-strip" aria-label="Shop by category">
        {stripCategories.map((category) => (
          <Link key={category.name} className="category-item" to={category.to}>
            <span className="category-icon" aria-hidden="true">
              {category.icon === "top" ? <TopIcon /> : null}
              {category.icon === "blouse" ? <BlouseIcon /> : null}
              {category.icon === "dress" ? <DressIcon /> : null}
              {category.icon === "spark" ? <SparkIcon /> : null}
            </span>
            <span>
              <strong>{category.name}</strong>
              <em>{category.text}</em>
            </span>
            <span className="category-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        ))}
      </nav>

      <HomeCatalog />

      <section className="brand-story" id="about">
        <p className="eyebrow">About Us</p>
        <h2>{BRAND.storyHeading}</h2>
        <p>{BRAND.story}</p>
        <MadeInNote />
      </section>

      <section className="wa-cta contact-section" id="contact">
        <p className="eyebrow">Contact</p>
        <h2>Found something you love?</h2>
        <p>Message us on WhatsApp and we'll help you with your order.</p>
        <WhatsAppLink className="btn btn-gold">
          <WhatsAppIcon />
          Chat with Zela on WhatsApp
        </WhatsAppLink>
        <p className="contact-social-label">Or follow us on social media</p>
        <SocialLinks />
      </section>
    </>
  );
}

function RibbonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="12" cy="10" r="5" />
      <path d="m9 14.5-1.5 6L12 18l4.5 2.5L15 14.5" />
    </svg>
  );
}

function HangerIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M12 4.5a2 2 0 0 1 2 2c0 1.2-2 2-2 3" />
      <path d="M4 18.5 12 10l8 8.5H4Z" />
    </svg>
  );
}

function DeliveryIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M3 7h11v9H3z" />
      <path d="M14 10h4l3 3v3h-7v-6Z" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </svg>
  );
}

function TopIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M8 6 4 9v11h16V9l-4-3" />
      <path d="M8 6c1.2 1.6 6.8 1.6 8 0" />
    </svg>
  );
}

function BlouseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M8 5.5 4 9v10h16V9l-4-3.5" />
      <path d="M8 5.5c1.4 2 6.6 2 8 0" />
      <path d="M12 8v11" />
    </svg>
  );
}

function DressIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M9 4h6" />
      <path d="M10 4v3L6 20h12L14 7V4" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M12 4v4M12 16v4M4 12h4M16 12h4M7 7l2.2 2.2M14.8 14.8 17 17M17 7l-2.2 2.2M9.2 14.8 7 17" />
    </svg>
  );
}

import { Link } from "react-router-dom";
import { useCatalog } from "../data/catalog";
import { comingSoon as pickComingSoon, featured as pickFeatured, newArrivals as pickNewArrivals, onOffer, soldOut as pickSoldOut } from "../data/queries";
import { BRAND, SITE_URL, SOCIAL } from "../data/site";
import { Seo } from "../components/Seo";
import { ProductGrid } from "../components/ProductGrid";
import { ProductGridSkeleton } from "../components/ProductGridSkeleton";
import { SectionHeader } from "../components/SectionHeader";
import { WhatsAppIcon, WhatsAppLink } from "../components/WhatsAppLink";

const categories = [
  {
    to: "/collections/tops",
    name: "Tops",
    text: "Stylish & comfortable everyday tops.",
    icon: "top",
  },
  {
    to: "/collections/blouses",
    name: "Blouses",
    text: "Elegant designs for every occasion.",
    icon: "blouse",
  },
  {
    to: "/collections/dresses",
    name: "Dresses",
    text: "Feel confident, look beautiful.",
    icon: "dress",
  },
  {
    to: "/new-arrivals",
    name: "New Arrivals",
    text: "Fresh styles just for you.",
    icon: "spark",
  },
];

export function HomePage() {
  const { products, loading } = useCatalog();
  const newArrivals = pickNewArrivals(products);
  const featured = pickFeatured(products);
  const comingSoon = pickComingSoon(products);
  const soldOut = pickSoldOut(products);
  const offers = onOffer(products);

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
            <Link className="btn btn-gold-outline" to="/collection">
              Browse Collection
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
          <BoxIcon />
          <div>
            <strong>Easy returns</strong>
            <span>Hassle free returns</span>
          </div>
        </li>
      </ul>

      <nav className="category-strip" aria-label="Shop by category">
        {categories.map((category) => (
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

      <section className="section" id="new-arrivals">
        <SectionHeader
          title="New Arrivals"
          text="Fresh styles, made for every day."
          actionTo="/new-arrivals"
          actionLabel="View all arrivals"
        />
        {loading ? <ProductGridSkeleton count={4} /> : <ProductGrid products={newArrivals} eagerCount={2} />}
      </section>

      {offers.length ? (
        <section className="section section-alt" id="offers">
          <SectionHeader
            title="Offers"
            text="Reduced prices, while stocks last."
            actionTo="/offers"
            actionLabel="View all offers"
          />
          <ProductGrid products={offers} />
        </section>
      ) : null}

      {featured.length ? (
        <section className="section">
          <SectionHeader title="Featured pieces" text="New and best picks from the current collection." />
          <ProductGrid products={featured} />
        </section>
      ) : null}

      <section className="section section-alt" id="coming-soon">
        <SectionHeader
          title="Coming Soon"
          text="Something beautiful is on the way."
          actionTo="/coming-soon"
          actionLabel="See upcoming"
        />
        {comingSoon.length ? (
          <ProductGrid products={comingSoon} />
        ) : (
          <p className="quiet-note">
            New styles are in the making. Follow Zela on Instagram, Facebook and TikTok for launch updates.
          </p>
        )}
      </section>

      {soldOut.length ? (
        <section className="section">
          <SectionHeader title="Recently loved" text="Sold out for now — still worth a look." />
          <ProductGrid products={soldOut} />
        </section>
      ) : null}

      <section className="brand-story" id="about">
        <p className="eyebrow">About Us</p>
        <h2>{BRAND.storyHeading}</h2>
        <p>{BRAND.story}</p>
        <p className="quiet-note">
          {BRAND.madeIn} {BRAND.delivery}
        </p>
      </section>

      <section className="wa-cta" id="contact">
        <h2>Found something you love?</h2>
        <p>Message us on WhatsApp and we'll help you with your order.</p>
        <WhatsAppLink className="btn btn-gold">
          <WhatsAppIcon />
          Chat with Zela on WhatsApp
        </WhatsAppLink>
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

function BoxIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M4 8.5 12 5l8 3.5v10L12 22 4 18.5v-10Z" />
      <path d="M12 12.5 20 9M12 12.5V22M12 12.5 4 9" />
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

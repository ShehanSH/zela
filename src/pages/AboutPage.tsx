import { BRAND } from "../data/site";
import { Seo } from "../components/Seo";
import { WhatsAppIcon, WhatsAppLink } from "../components/WhatsAppLink";

export function AboutPage() {
  return (
    <div className="page about-page">
      <Seo
        title="About Us | Zela Sri Lanka"
        description="Zela designs women's office and casual wear in Sri Lanka — style made for every day."
        path="/about"
        image="/newlogo.png"
      />
      <p className="eyebrow">About Us</p>
      <h1>{BRAND.storyHeading}</h1>
      <p className="section-text">{BRAND.story}</p>
      <p className="quiet-note">
        {BRAND.madeIn} {BRAND.delivery}
      </p>
      <WhatsAppLink className="btn btn-gold">
        <WhatsAppIcon />
        Chat with Zela
      </WhatsAppLink>
    </div>
  );
}

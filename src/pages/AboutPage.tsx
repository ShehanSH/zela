import { BRAND } from "../data/site";
import { MadeInNote } from "../components/MadeInNote";
import { Seo } from "../components/Seo";
import { SocialLinks } from "../components/SocialLinks";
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
      <MadeInNote />
      <section className="about-contact">
        <h2>Get in touch</h2>
        <p className="section-text">Order on WhatsApp or follow Zela on social media for new arrivals and updates.</p>
        <WhatsAppLink className="btn btn-gold">
          <WhatsAppIcon />
          Chat with Zela
        </WhatsAppLink>
        <SocialLinks />
      </section>
    </div>
  );
}

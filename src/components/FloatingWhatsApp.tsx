import { WhatsAppIcon, WhatsAppLink } from "./WhatsAppLink";

export function FloatingWhatsApp() {
  return (
    <WhatsAppLink className="floating-wa" aria-label="Chat with Zela on WhatsApp">
      <WhatsAppIcon size={26} />
      <span className="sr-only">Chat with Zela on WhatsApp</span>
    </WhatsAppLink>
  );
}

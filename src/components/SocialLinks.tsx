import { SOCIAL } from "../data/site";
import { generalWhatsAppMessage, whatsappUrl } from "../utils/whatsapp";
import { WhatsAppIcon } from "./WhatsAppLink";

const links = [
  {
    href: whatsappUrl(generalWhatsAppMessage()),
    label: "WhatsApp",
    icon: <WhatsAppIcon size={20} />,
  },
  {
    href: SOCIAL.facebook,
    label: "Facebook",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M14 8.5h2.5L16 12h-2v8h-3.5v-8H9V12h1.5V8.2C10.5 6.1 11.8 5 14 5h2.5v2.8H14.8c-.7 0-.8.3-.8.7V8.5Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    href: SOCIAL.tiktok,
    label: "TikTok",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M14.5 5c.4 1.8 1.5 3.1 3.5 3.6V12c-1.4 0-2.7-.4-3.8-1.1v5.4c0 2.8-2.3 4.7-5 4.7-2.7 0-4.7-2-4.7-4.7S6.5 11.3 9.2 11.3c.4 0 .8 0 1.2.2v3.1c-.3-.1-.6-.2-1-.2-1.2 0-2.1 1-2.1 2.1s.9 2.1 2.1 2.1 2.1-1 2.1-2.1V5h3Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    href: SOCIAL.instagram,
    label: "Instagram",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
      </svg>
    ),
  },
] as const;

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`social-links ${className}`.trim()}>
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={link.label === "WhatsApp" ? "social-link-wa" : undefined}
          >
            <span className="social-icon">{link.icon}</span>
            <span>{link.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

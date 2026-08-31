import { BRAND } from "../data/site";

function SriLankaFlagIcon() {
  return (
    <img
      src="/sri-lanka-flag.svg"
      alt=""
      width={28}
      height={14}
      className="sri-lanka-flag"
      decoding="async"
      aria-hidden="true"
    />
  );
}

export function MadeInNote({ className = "" }: { className?: string }) {
  return (
    <div className={`made-in-note ${className}`.trim()}>
      <p className="made-in-line">
        <span>{BRAND.madeIn}</span>
        <SriLankaFlagIcon />
      </p>
      <p className="delivery-line">{BRAND.delivery}</p>
    </div>
  );
}

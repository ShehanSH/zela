import { Link } from "react-router-dom";

export function EmptyState({
  title,
  text,
  actionTo,
  actionLabel,
}: {
  title: string;
  text: string;
  actionTo: string;
  actionLabel: string;
}) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="btn btn-primary" to={actionTo}>
        {actionLabel}
      </Link>
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  text,
  actionTo,
  actionLabel,
  as = "h2",
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  actionTo?: string;
  actionLabel?: string;
  as?: "h1" | "h2";
}) {
  const Heading = as;
  return (
    <header className="section-header">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Heading>{title}</Heading>
      {text ? <p className="section-text">{text}</p> : null}
      {actionTo && actionLabel ? (
        <Link className="text-link" to={actionTo}>
          {actionLabel}
        </Link>
      ) : null}
    </header>
  );
}

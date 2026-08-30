import { Link } from "react-router-dom";
import { Seo } from "../components/Seo";

export function NotFoundPage() {
  return (
    <div className="page empty-page">
      <Seo
        title="Page Not Found | Zela"
        description="The style you're looking for may have moved. Explore the Zela collection."
        path="/404"
        noindex
      />
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>The style you're looking for may have moved.</p>
      <Link className="btn btn-primary" to="/collection">
        Explore Zela Collection
      </Link>
    </div>
  );
}

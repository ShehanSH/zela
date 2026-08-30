import { useParams, useSearchParams } from "react-router-dom";
import { collections } from "../data/collections";
import { useCatalog } from "../data/catalog";
import { available, byCategory, comingSoon, newArrivals, onOffer, soldOut } from "../data/queries";
import { FilterBar } from "../components/FilterBar";
import { ProductGrid } from "../components/ProductGrid";
import { ProductGridSkeleton } from "../components/ProductGridSkeleton";
import { EmptyState, SectionHeader } from "../components/SectionHeader";
import { Seo } from "../components/Seo";
import { NotFoundPage } from "./NotFoundPage";

type Mode = "all" | "new" | "coming" | "offers" | "collection";

export function CollectionPage({ mode = "all" }: { mode?: Mode }) {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const status = params.get("status");
  const { products, loading } = useCatalog();

  const collection = slug ? collections.find((item) => item.slug === slug) : undefined;
  if (mode === "collection" && slug && !collection) {
    return <NotFoundPage />;
  }

  let list = products;
  let title = "Women's clothing collection";
  let text = "Browse Zela office wear, casual wear, blouses, tops and dresses.";
  let seoTitle = "Women's Clothing Collection | Zela Sri Lanka";
  let seoDescription =
    "Browse Zela's full collection of women's office wear, casual wear, blouses, tops and dresses. Order via WhatsApp.";
  let path = "/collection";
  let image = "/images/item4/1.webp";

  if (mode === "new") {
    list = newArrivals(products);
    title = "New Arrivals";
    text = "Fresh styles, made for every day.";
    seoTitle = "New Arrivals | Zela Sri Lanka";
    seoDescription =
      "See the latest Zela styles. Fresh women's office and casual wear, made in Sri Lanka. Order via WhatsApp.";
    path = "/new-arrivals";
    image = "/images/item7/1.webp";
  } else if (mode === "offers") {
    list = onOffer(products);
    title = "Offers";
    text = "Current reductions — while stocks last.";
    seoTitle = "Offers & Sale | Zela Sri Lanka";
    seoDescription =
      "Current offers on Zela women's office and casual wear. Reduced prices while stocks last. Order via WhatsApp.";
    path = "/offers";
  } else if (mode === "coming") {
    list = comingSoon(products);
    title = "Coming Soon";
    text = "Something beautiful is on the way.";
    seoTitle = "Coming Soon | Zela Sri Lanka";
    seoDescription =
      "Something beautiful is on the way. Preview upcoming Zela styles and follow us for launch updates.";
    path = "/coming-soon";
  } else if (collection) {
    list = byCategory(products, collection.slug);
    title = collection.name;
    text = collection.description;
    seoTitle = collection.seoTitle;
    seoDescription = collection.seoDescription;
    path = `/collections/${collection.slug}`;
    image = collection.image;
  } else if (status === "available") {
    list = available(products);
    title = "Available now";
    text = "Pieces you can order today via WhatsApp.";
    seoTitle = "Available Women's Clothing | Zela Sri Lanka";
    seoDescription = "Shop available Zela women's clothing. Order via WhatsApp.";
    path = "/collection?status=available";
  } else if (status === "sold-out") {
    list = soldOut(products);
    title = "Sold out";
    text = "Loved pieces that are currently unavailable.";
    seoTitle = "Sold Out Styles | Zela Sri Lanka";
    seoDescription = "See recently loved Zela styles that are currently sold out.";
    path = "/collection?status=sold-out";
  }

  return (
    <div className="page">
      <Seo title={seoTitle} description={seoDescription} path={path} image={image} />
      <SectionHeader as="h1" eyebrow="Zela" title={title} text={text} />
      <FilterBar />
      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : list.length ? (
        <ProductGrid products={list} eagerCount={4} />
      ) : (
        <EmptyState
          title="Nothing here just yet"
          text="This part of the collection is waiting for its next chapter."
          actionTo="/collection"
          actionLabel="Explore collection"
        />
      )}
    </div>
  );
}

import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { CollectionPage } from "./pages/CollectionPage";
import { NotFoundPage } from "./pages/NotFoundPage";

const ProductPage = lazy(() => import("./pages/ProductPage").then((module) => ({ default: module.ProductPage })));
const WishlistPage = lazy(() => import("./pages/WishlistPage").then((module) => ({ default: module.WishlistPage })));
const CartPage = lazy(() => import("./pages/CartPage").then((module) => ({ default: module.CartPage })));
const SizeGuidePage = lazy(() => import("./pages/SizeGuidePage").then((module) => ({ default: module.SizeGuidePage })));
const AboutPage = lazy(() => import("./pages/AboutPage").then((module) => ({ default: module.AboutPage })));
const AdminPage = lazy(() => import("./pages/AdminPage").then((module) => ({ default: module.AdminPage })));

function PageFallback() {
  return <div className="page-fallback" aria-hidden="true" />;
}

export default function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="collection" element={<CollectionPage mode="all" />} />
          <Route path="new-arrivals" element={<CollectionPage mode="new" />} />
          <Route path="offers" element={<CollectionPage mode="offers" />} />
          <Route path="coming-soon" element={<CollectionPage mode="coming" />} />
          <Route path="collections/:slug" element={<CollectionPage mode="collection" />} />
          <Route path="products/:slug" element={<ProductPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="size-guide" element={<SizeGuidePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

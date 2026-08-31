import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { PromoBanner } from "./PromoBanner";
import { ToastViewport } from "./Toast";

export function Layout() {
  const location = useLocation();

  useEffect(() => {
    const menu = document.getElementById("mobile-nav");
    if (menu) menu.classList.remove("is-open");
    if (location.hash) {
      const id = location.hash === "#shop-new" ? "#shop" : location.hash;
      const target = document.querySelector(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <>
      <PromoBanner />
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <ToastViewport />
    </>
  );
}

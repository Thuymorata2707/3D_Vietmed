import React, { useEffect, useMemo, useState } from "react";
import Header from "./components/Header.jsx";
import ProductDetail from "./components/ProductDetail.jsx";
import { Footer } from "./components/CompanySections.jsx";
import HomePage from "./pages/HomePage.jsx";
import AllProductsPage from "./pages/AllProductsPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import NewsPage from "./pages/NewsPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import UltrasoundPage from "./pages/categories/UltrasoundPage.jsx";
import LaboratoryPage from "./pages/categories/LaboratoryPage.jsx";
import BiochemistryPage from "./pages/categories/BiochemistryPage.jsx";
import HematologyPage from "./pages/categories/HematologyPage.jsx";
import ImmunologyPage from "./pages/categories/ImmunologyPage.jsx";
import UrinalysisPage from "./pages/categories/UrinalysisPage.jsx";
import FujirebioPage from "./pages/categories/FujirebioPage.jsx";
import RehabPage from "./pages/categories/RehabPage.jsx";
import RehabilitationPage from "./pages/categories/RehabilitationPage.jsx";
import TherapyPage from "./pages/categories/TherapyPage.jsx";
import ChemicalsPage from "./pages/categories/ChemicalsPage.jsx";
import EndoscopyPage from "./pages/categories/EndoscopyPage.jsx";
import DigestiveEndoscopyPage from "./pages/categories/DigestiveEndoscopyPage.jsx";
import EntEndoscopyPage from "./pages/categories/EntEndoscopyPage.jsx";
import OtherEndoscopyPage from "./pages/categories/OtherEndoscopyPage.jsx";
import CellSeparationPage from "./pages/categories/CellSeparationPage.jsx";
import AirPurifierPage from "./pages/categories/AirPurifierPage.jsx";
import PressureMattressPage from "./pages/categories/PressureMattressPage.jsx";
import { asset } from "./assets.js";
import PointerInk from "./components/PointerInk.jsx";
import RoomPlanPage from "./pages/RoomPlanPage.jsx";

const categoryPaths = {
  us: "/collections/may-sieu-am",
  lab: "/collections/may-xet-nghiem",
  therapy: "/collections/thiet-bi-phuc-hoi-chuc-nang-vat-ly-tri-lieu",
  chem: "/collections/hoa-chat-mindray",
  scope: "/collections/sonoscape",
  cells: "/collections/may-chiet-tach-te-bao",
  air: "/collections/cleanbio-air-fit",
  bed: "/collections/dem-chong-loet",
};
const routes = {
  "/": HomePage,
  "/collections/all": AllProductsPage,
  "/collections/may-sieu-am": UltrasoundPage,
  "/collections/may-xet-nghiem": LaboratoryPage,
  "/collections/may-xet-nghiem-sinh-hoa": BiochemistryPage,
  "/collections/sinh-hoa": BiochemistryPage,
  "/collections/huyet-hoc": HematologyPage,
  "/collections/mien-dich": ImmunologyPage,
  "/collections/nuoc-tieu": UrinalysisPage,
  "/collections/fujirebio": FujirebioPage,
  "/collections/xet-nghiem-mien-dich-fujirebio": FujirebioPage,
  "/collections/thiet-bi-phuc-hoi-chuc-nang-vat-ly-tri-lieu": RehabPage,
  "/collections/thiet-bi-phcn-vltl": RehabPage,
  "/collections/thiet-bi-phuc-hoi-chuc-nang": RehabilitationPage,
  "/collections/vat-ly-tri-lieu": TherapyPage,
  "/collections/thiet-bi-vat-ly-tri-lieu": TherapyPage,
  "/collections/hoa-chat-mindray": ChemicalsPage,
  "/collections/hoa-chat-sinh-pham": ChemicalsPage,
  "/collections/sonoscape": EndoscopyPage,
  "/collections/may-noi-soi": EndoscopyPage,
  "/collections/may-noi-soi-tieu-hoa": DigestiveEndoscopyPage,
  "/collections/may-noi-soi-tmh": EntEndoscopyPage,
  "/collections/may-soi-khac": OtherEndoscopyPage,
  "/collections/may-chiet-tach-te-bao": CellSeparationPage,
  "/collections/cleanbio-air-fit": AirPurifierPage,
  "/collections/may-loc-khong-khi-khu-khuan": AirPurifierPage,
  "/collections/dem-chong-loet": PressureMattressPage,
  "/pages/about-us": AboutPage,
  "/pages/gioi-thieu": AboutPage,
  "/pages/lien-he": ContactPage,
  "/pages/thiet-ke-phong": RoomPlanPage,
  "/blogs/vietmed": NewsPage,
  "/blogs/y-khoa": NewsPage,
  "/blogs/tuyen-dung": NewsPage,
};

function browserLocation() {
  if (window.location.protocol === "file:") {
    const page = window.location.hash.startsWith("#page/") ? window.location.hash.slice(5) : "/";
    return page || "/";
  }
  return `${window.location.pathname}${window.location.search}`;
}

export default function App() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [location, setLocation] = useState(browserLocation);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savedIds, setSavedIds] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem("vietmed:saved") || "[]")); } catch { return new Set(); }
  });
  const [savedOnly, setSavedOnly] = useState(false);

  useEffect(() => {
    try { localStorage.setItem("vietmed:saved", JSON.stringify([...savedIds])); } catch { /* Storage can be unavailable for file URLs. */ }
  }, [savedIds]);
  useEffect(() => {
    const source = globalThis.VIETMED_LOCAL?.products || fetch(asset("data/products.json")).then((response) => { if (!response.ok) throw new Error("Không tải được danh mục sản phẩm"); return response.json(); });
    Promise.resolve(source).then(setItems).catch((reason) => setError(reason.message)).finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    const update = () => setLocation(browserLocation());
    window.addEventListener("popstate", update);
    window.addEventListener("hashchange", update);
    return () => { window.removeEventListener("popstate", update); window.removeEventListener("hashchange", update); };
  }, []);

  const navigate = (path) => {
    if (window.location.protocol === "file:") window.location.hash = `page/${path.replace(/^\//, "")}`;
    else window.history.pushState({}, "", path);
    setLocation(browserLocation());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const toggleSaved = (id) => setSavedIds((previous) => {
    const next = new Set(previous);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const openProduct = (product, photoMode = false) => setSelected({ product, photoMode });
  const closeProduct = () => setSelected(null);
  const updateSearch = (value) => {
    const path = `/collections/all?search=${encodeURIComponent(value)}`;
    if (window.location.protocol === "file:") window.location.hash = `page/${path.replace(/^\//, "")}`;
    else window.history.replaceState({}, "", path);
    setLocation(browserLocation());
  };
  const routePath = (location.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  const search = new URLSearchParams(location.split("?")[1] || "").get("search") || "";
  const Page = routes[routePath] || AllProductsPage;
  const common = { items, onOpen: openProduct, onNavigate: navigate, savedIds, onSave: toggleSaved, savedOnly, onToggleSaved: () => setSavedOnly((value) => !value), query: search, onQuery: updateSearch };
  const pageProps = Page === HomePage ? { ...common, onCategory: (category) => navigate(categoryPaths[category] || "/collections/all") } : { ...common, categoryPaths };
  const catalogProps = useMemo(() => pageProps, [Page, items, location, savedIds, savedOnly]);

  return <>
    <Header onNavigate={navigate} path={routePath} />
    <PointerInk />
    {loading ? <div className="loading-state"><span className="loading-mark">VM</span><span>Đang tải danh mục thiết bị...</span></div> : error ? <div className="error-state"><strong>Chưa thể tải danh mục</strong><span>{error}</span><button onClick={() => window.location.reload()}>Tải lại trang</button></div> : <Page {...catalogProps} />}
    {!loading && !error && <Footer onNavigate={navigate} />}
    {selected && <ProductDetail key={selected.product.id} product={selected.product} initialPhoto={selected.photoMode} onClose={closeProduct} />}
  </>;
}

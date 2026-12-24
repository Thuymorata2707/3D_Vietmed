import React from "react";
import Catalog from "../components/Catalog.jsx";
export default function AllProductsPage(props) { return <><div className="page-width content-page-head"><div className="breadcrumbs"><button onClick={() => props.onNavigate("/")}>Trang chủ</button><span>›</span><strong>Sản phẩm</strong></div></div><Catalog {...props} active="all" onCategory={(id) => id === "all" ? props.onNavigate("/collections/all") : props.onNavigate(props.categoryPaths[id] || "/collections/all")} /></>; }

import React, { useState } from "react";
import { Box, ChevronDown, Menu, Search, X } from "lucide-react";
import { asset } from "../assets.js";

const products = [
  { title: "Máy siêu âm", path: "/collections/may-sieu-am" },
  { title: "Máy xét nghiệm", path: "/collections/may-xet-nghiem", children: [["Sinh hóa", "/collections/may-xet-nghiem-sinh-hoa"], ["Huyết học", "/collections/huyet-hoc/"], ["Miễn dịch", "/collections/mien-dich"], ["Nước tiểu", "/collections/nuoc-tieu"], ["Xét nghiệm miễn dịch Fujirebio", "/collections/fujirebio"]] },
  { title: "Thiết bị PHCN & VLTL", path: "/collections/thiet-bi-phuc-hoi-chuc-nang-vat-ly-tri-lieu", children: [["Thiết bị phục hồi chức năng", "/collections/thiet-bi-phuc-hoi-chuc-nang"], ["Thiết bị vật lý trị liệu", "/collections/vat-ly-tri-lieu"]] },
  { title: "Hóa chất - sinh phẩm", path: "/collections/hoa-chat-mindray" },
  { title: "Máy nội soi", path: "/collections/sonoscape", children: [["Máy nội soi tiêu hóa", "/collections/may-noi-soi-tieu-hoa"], ["Máy nội soi TMH", "/collections/may-noi-soi-tmh"], ["Máy soi khác", "/collections/may-soi-khac"]] },
  { title: "Máy chiết tách tế bào", path: "/collections/may-chiet-tach-te-bao" },
  { title: "Máy lọc không khí khử khuẩn", path: "/collections/cleanbio-air-fit" },
  { title: "Đệm chống loét", path: "/collections/dem-chong-loet" },
];
const news = [["Vietmed", "/blogs/vietmed"], ["Y khoa", "/blogs/y-khoa"], ["Tuyển dụng", "/blogs/tuyen-dung"]];

export default function Header({ onNavigate, path }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState("");

  const [query, setQuery] = useState("");
  const close = () => { setOpen(false); setExpanded(""); };
  const go = (event, path) => {
    event.preventDefault();
    event.currentTarget.blur();
    close();
    setQuery("");
    onNavigate(path);
  };
  const submit = (event) => {
    event.preventDefault();
    close();
    onNavigate("/collections/all?search=" + encodeURIComponent(query.trim()));
  };
  return <header className="site-header" onKeyDown={e => {
    if (e.key === "Escape") { close(); e.target.blur(); }
  }}>
    <div className="page-width nav-row">
      <a className="brand-logo" href="/" onClick={(event) => go(event, "/")} aria-label="VIETMED - Trang chủ"><img src={asset("images/vietmed.png")} alt="VIETMED" /></a>
      <button className="mobile-menu" aria-expanded={open} onClick={() => setOpen(!open)} aria-label={open ? "Đóng menu" : "Mở menu"}>{open ? <X /> : <Menu />}</button>
      <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Điều hướng chính">
        <a aria-current={path === "/" ? "page" : undefined} href="/" onClick={(event) => go(event, "/")}>Trang chủ</a>
        <a aria-current={path === "/pages/about-us" ? "page" : undefined} href="/pages/about-us" onClick={(event) => go(event, "/pages/about-us")}>Giới thiệu</a>
        <div className={`nav-products ${expanded === "products" ? "is-expanded" : ""}`}><a aria-current={path.startsWith("/collections/") ? "page" : undefined} href="/collections/all" onClick={(event) => go(event, "/collections/all")}>Sản phẩm <ChevronDown className="nav-arrow" size={15} /></a><button className="nav-expand" aria-label="Mở danh mục sản phẩm" aria-expanded={expanded === "products"} onClick={() => setExpanded(expanded === "products" ? "" : "products")}><ChevronDown size={15} /></button><div className="nav-dropdown">{products.map((item) => <div className="nav-menu-group" key={item.path}><a className="nav-menu-title" href={item.path} onClick={(event) => go(event, item.path)}>{item.title}</a>{item.children?.map(([label, path]) => <a className="nav-menu-child" href={path} onClick={(event) => go(event, path)} key={path}>{label}</a>)}</div>)}</div></div>
        <div className={`nav-products nav-news ${expanded === "news" ? "is-expanded" : ""}`}><a aria-current={path.startsWith("/blogs/") ? "page" : undefined} href="/blogs/vietmed" onClick={(event) => go(event, "/blogs/vietmed")}>Tin tức <ChevronDown className="nav-arrow" size={15} /></a><button className="nav-expand" aria-label="Mở danh mục tin tức" aria-expanded={expanded === "news"} onClick={() => setExpanded(expanded === "news" ? "" : "news")}><ChevronDown size={15} /></button><div className="nav-dropdown news-dropdown">{news.map(([label, path]) => <a className="nav-menu-title" href={path} onClick={(event) => go(event, path)} key={path}>{label}</a>)}</div></div>
        <a aria-current={path === "/pages/lien-he" ? "page" : undefined} href="/pages/lien-he" onClick={(event) => go(event, "/pages/lien-he")}>Liên hệ</a>
        <a aria-current={path === "/pages/thiet-ke-phong" ? "page" : undefined} href="/pages/thiet-ke-phong" onClick={(event) => go(event, "/pages/thiet-ke-phong")} className="planner-link"><Box size={16} />Thiết kế phòng</a>
      </nav>
      <form className="nav-search" role="search" onSubmit={submit}>
        <input type="search" aria-label="Tìm kiếm sản phẩm" value={query} onChange={event => setQuery(event.target.value)} placeholder="Tìm kiếm sản phẩm..." />
        <button aria-label="Tìm kiếm"><Search size={19} /></button>
      </form>
    </div>
  </header>;
}

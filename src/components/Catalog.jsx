import React from "react";
import { Search, X } from "lucide-react";
import ProductCard from "./ProductCard.jsx";

export const CATEGORY_GROUPS = [
  { id: "all", label: "Tất cả", keys: [] },
  { id: "us", label: "Máy siêu âm", keys: ["us"] },
  { id: "lab", label: "Máy xét nghiệm", keys: ["lab"] },
  { id: "therapy", label: "VLTL - PHCN", keys: ["therapy", "rehab"] },
  { id: "chem", label: "Hóa chất - sinh phẩm", keys: ["chem"] },
  { id: "scope", label: "Máy nội soi", keys: ["scope"] },
  { id: "cells", label: "Tách chiết tế bào", keys: ["cells"] },
  { id: "air", label: "Lọc không khí", keys: ["air"] },
  { id: "bed", label: "Đệm chống loét", keys: ["bed"] },
];

export default function Catalog({ items, active, onCategory, query, onQuery, onOpen, savedIds, onSave, savedOnly, onToggleSaved }) {
  const group = CATEGORY_GROUPS.find((item) => item.id === active) || CATEGORY_GROUPS[0];
  const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLocaleLowerCase("vi");
  const normalized = normalize(query.trim());
  const [brand, setBrand] = React.useState("");
  const [kind, setKind] = React.useState("");
  const [order, setOrder] = React.useState("");
  const brands = [...new Set(items.map((item) => item.brand))].sort((a, b) => a.localeCompare(b, "vi"));
  const kinds = [...new Set(items.map((item) => item.type))].sort((a, b) => a.localeCompare(b, "vi"));
  const visible = items.filter((item) => {
    const inGroup = !group.keys.length || group.keys.includes(item.category);
    const text = normalize([item.name, item.model, item.brand, item.type, item.label].join(" "));
    return inGroup && (!savedOnly || savedIds.has(item.id)) && (!brand || item.brand === brand) && (!kind || item.type === kind) && (!normalized || text.includes(normalized));
  }).sort((a, b) => order === "az" ? a.name.localeCompare(b.name, "vi") : order === "za" ? b.name.localeCompare(a.name, "vi") : order === "brand" ? a.brand.localeCompare(b.brand, "vi") : a.id - b.id);
  return <section className="catalog-section" id="danh-muc"><div className="page-width">
    <div className="catalog-heading"><h1>Tất cả sản phẩm</h1><label className="catalog-search"><Search size={18} /><input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Tìm tên, model, thương hiệu" />{query && <button onClick={() => onQuery("")} aria-label="Xóa tìm kiếm"><X size={16} /></button>}</label></div>
    <div className="category-tabs" role="tablist" aria-label="Lọc danh mục">{CATEGORY_GROUPS.map((item) => <button key={item.id} className={active === item.id ? "active" : ""} role="tab" aria-selected={active === item.id} onClick={() => onCategory(item.id)}>{item.label}</button>)}</div>
    <div className="catalog-tools"><div className="catalog-selects"><select aria-label="Lọc thương hiệu" value={brand} onChange={(event) => setBrand(event.target.value)}><option value="">Tất cả thương hiệu</option>{brands.map((value) => <option key={value}>{value}</option>)}</select><select aria-label="Lọc loại sản phẩm" value={kind} onChange={(event) => setKind(event.target.value)}><option value="">Tất cả loại sản phẩm</option>{kinds.map((value) => <option key={value}>{value}</option>)}</select><select aria-label="Sắp xếp" value={order} onChange={(event) => setOrder(event.target.value)}><option value="">Nổi bật</option><option value="az">Tên A–Z</option><option value="za">Tên Z–A</option><option value="brand">Theo thương hiệu</option></select></div><button className={savedOnly ? "saved-filter active" : "saved-filter"} onClick={onToggleSaved}>{savedOnly ? "Đang xem mục đã lưu" : "Xem mục đã lưu"} <span>{savedIds.size}</span></button></div>
    <div className="catalog-result-count">{visible.length} sản phẩm {group.id !== "all" && <span>· {group.label}</span>}{savedOnly && <span> · Đã lưu</span>}</div>
    {visible.length ? <div className="product-grid catalog-grid">{visible.map((item) => <ProductCard key={item.id} product={item} onOpen={onOpen} saved={savedIds.has(item.id)} onSave={onSave} />)}</div> : <div className="empty-results"><Search /><strong>{savedOnly && !savedIds.size ? "Chưa có sản phẩm đã lưu" : "Không tìm thấy sản phẩm phù hợp"}</strong><span>Thử từ khóa hoặc danh mục khác</span></div>}
  </div></section>;
}

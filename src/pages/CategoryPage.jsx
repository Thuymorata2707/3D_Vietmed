import React, { useMemo, useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import ProductCard from "../components/ProductCard.jsx";

export default function CategoryPage({ config, items, onOpen, onNavigate, savedIds, onSave }) {
  const [sort, setSort] = useState("featured");
  const products = useMemo(() => {
    const list = items.filter((item) => config.keys.includes(item.category) && (!config.brand || item.brand === config.brand) && (!config.matches || config.matches(item)));
    if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
    if (sort === "za") list.sort((a, b) => b.name.localeCompare(a.name, "vi"));
    return list;
  }, [items, config, sort]);

  return <main className="category-page">
    <div className="category-page-banner"><div className="page-width"><div className="breadcrumbs"><button onClick={() => onNavigate("/")}>Trang chủ</button><ChevronRight size={13} /><span>Sản phẩm</span><ChevronRight size={13} /><strong>{config.title}</strong></div><div className="category-page-intro"><div><h1>{config.title}</h1><p>{config.description}</p></div></div></div></div>
    <div className="page-width category-content">{!!config.related?.length && <div className="category-subnav">{config.related?.map((item) => <button key={item.title} onClick={() => onNavigate(item.path)}>{item.title}<ArrowRight size={14} /></button>)}</div>}<div className="category-content-head"><h2>{products.length} sản phẩm</h2><label>Sắp xếp <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Nổi bật</option><option value="az">Tên A–Z</option><option value="za">Tên Z–A</option></select></label></div>
      {products.length ? <div className="product-grid category-products">{products.map((item) => <ProductCard key={item.id} product={item} onOpen={onOpen} saved={savedIds.has(item.id)} onSave={onSave} />)}</div> : <div className="empty-results"><strong>Danh mục đang được cập nhật</strong><span>Tham khảo thêm sản phẩm tại website Vietmed</span><a href="https://vietmed.vn" target="_blank" rel="noreferrer">Mở vietmed.vn <ArrowRight size={15} /></a></div>}
    </div>
  </main>;
}

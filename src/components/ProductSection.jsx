import React, { useRef } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "./ProductCard.jsx";

export default function ProductSection({ title, category, items, onOpen, onAll, savedIds, onSave }) {
  const rail = useRef(null);
  if (!items.length) return null;
  const slide = (step) => {
    const el = rail.current;
    const end = el.scrollWidth - el.clientWidth;
    const distance = el.children[1].offsetLeft - el.children[0].offsetLeft;
    const left = step > 0 && el.scrollLeft >= end - 1 ? 0 :
      step < 0 && el.scrollLeft < 1 ? end : el.scrollLeft + step * distance;
    el.scrollTo({ left, behavior: "smooth" });
  };
  return <section className="product-section page-width" id={`nhom-${category}`}>
    <div className="section-heading">
      <h2>{title}</h2>
      <button className="text-link" onClick={() => onAll(category)}>Xem tất cả <ArrowUpRight size={16} /></button>
    </div>
    <div className="collection-wrap">
      <div className="product-grid collection-rail" ref={rail}>
        {items.map(item => <ProductCard key={item.id} product={item} onOpen={onOpen} saved={savedIds.has(item.id)} onSave={onSave} />)}
      </div>
      <button className="slide-prev" onClick={() => slide(-1)} aria-label={title + " trước"}><ChevronLeft /></button>
      <button className="slide-next" onClick={() => slide(1)} aria-label={title + " tiếp theo"}><ChevronRight /></button>
    </div>
  </section>;
}

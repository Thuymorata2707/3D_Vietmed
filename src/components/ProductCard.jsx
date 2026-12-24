import React from "react";
import { ArrowRight, Box, Heart } from "lucide-react";
import { asset } from "../assets.js";

const logos = {
  Alpinion: "alpinion_a2ab940d8f37477cac1fd0f3683660ea.png",
  Minato: "minato_44fb9c55835c4e838f93b1da02ad05b9.png",
  Mindray: "mindray_c4ddb39784774c07b1a3cb1c37312749.jpg",
};

export default function ProductCard({ product, onOpen, saved = false, onSave }) {
  const logo = logos[product.brand];
  const title = product.name.replace(product.model, product.model.replaceAll("-", "‑"));
  return <article className="product-card">
    <button className="product-card-image" onClick={() => onOpen(product, true)} aria-label={`Xem ${product.name}`}>
      {product.id === 1 ? (
        <span className="traction-photo"><img loading="lazy" decoding="async" src={asset("images/1.webp")} alt={product.name} /></span>
      ) : <img loading="lazy" decoding="async" src={asset(`images/thumbs/${product.id}.webp`)} alt={product.name} />}
    </button>
    <button className={saved ? "product-save is-saved" : "product-save"} onClick={() => onSave?.(product.id)} aria-label={saved ? `Bỏ lưu ${product.name}` : `Lưu ${product.name}`} aria-pressed={saved}><Heart size={16} fill={saved ? "currentColor" : "none"} /></button>
    <div className="product-card-copy">
      <span className="product-brand">{logo ? <img src={asset("images/" + logo)} alt={product.brand} loading="lazy" /> : product.brand}</span>
      <button className="product-name" onClick={() => onOpen(product, true)}>{title}</button>
      <div className="product-links">
        <button onClick={() => onOpen(product, true)}>Xem chi tiết <ArrowRight size={16} /></button>
        <button onClick={() => onOpen(product)} aria-label={`Xem 3D ${product.name}`}><Box size={15} /> 3D</button>
      </div>
    </div>
  </article>;
}

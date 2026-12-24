import React from "react";
import { asset } from "../assets.js";
import Hero from "../components/Hero.jsx";
import ProductSection from "../components/ProductSection.jsx";

import { AboutSection, NewsSection } from "../components/CompanySections.jsx";

const sections = [
  { title: "Máy siêu âm", category: "us", icon: "icon-maysieuam" },
  { title: "Máy xét nghiệm", category: "lab", icon: "icon-mayxetnghiem" },
  { title: "Thiết bị vật lý trị liệu - phục hồi chức năng", category: "therapy", icon: "icon-thietbiphcn" },
  { title: "Hóa chất - sinh phẩm", category: "chem", icon: "icon-hcsinhpham" },
  { title: "Máy nội soi", category: "scope", icon: "icon-maynoisoi" },
  { title: "Máy lọc không khí khử khuẩn", category: "air", icon: "7272cf4e-2c8f-47eb-869c-d04301e6c45c" },
  { title: "Đệm chống loét", category: "bed", icon: "c714b820-39bb-47fa-8327-c0e2bceb14d1" },
  { title: "Máy chiết tách tế bào", category: "cells", icon: "icon-maychiettachtb" },
];

const featured = [
  [6, 16, 8, 14, 17, 15, 24],
  [58, 57, 10, 23, 7, 19, 20, 44, 18, 56],
  [2, 3, 46, 1, 5, 25, 4, 45, 39],
];

export default function HomePage({ items, onOpen, onCategory, savedIds, onSave }) {
  const byId = new Map(items.map(item => [item.id, item]));
  return <main>
    <Hero items={items} onOpen={onOpen} onCategory={onCategory} />
    <section className="home-categories page-width">
      <h2>Danh mục sản phẩm</h2>
      <div>{sections.map(({category, title, icon}) =>
        <button key={category} onClick={() => onCategory(category)}>
          <img src={asset("images/" + icon + ".png")} alt="" loading="lazy" />
          {category === "therapy" ? "Máy VLTL - PHCN" : title}
        </button>)}</div>
    </section>
    {featured.map((ids, i) => <ProductSection key={sections[i].category} {...sections[i]}
      items={ids.map(id => byId.get(id)).filter(Boolean)} onOpen={onOpen}
      onAll={onCategory} savedIds={savedIds} onSave={onSave} />)}
    <AboutSection />
    <NewsSection />
  </main>;
}

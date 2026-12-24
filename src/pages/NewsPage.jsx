import React from "react";
import { ArrowUpRight } from "lucide-react";
import { NewsSection } from "../components/CompanySections.jsx";

const links = [
  { title: "Vietmed", href: "https://vietmed.vn/blogs/tat-ca-tin-tuc" },
  { title: "Y khoa", href: "https://vietmed.vn/blogs/y-khoa" },
  { title: "Tuyển dụng", href: "https://vietmed.vn/blogs/tuyen-dung" },
];
export default function NewsPage() {
  return <main className="content-page news-page"><div className="page-width content-page-head"><div className="breadcrumbs"><a href="/">Trang chủ</a><span>›</span><strong>Tin tức</strong></div><h1>Tin tức</h1></div><div className="news-categories page-width">{links.map((item) => <a href={item.href} target="_blank" rel="noreferrer" key={item.title}>{item.title}<ArrowUpRight size={16} /></a>)}</div><NewsSection /></main>;
}

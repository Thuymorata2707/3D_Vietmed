import React from "react";
import { ArrowUpRight, Headset, MapPin, Phone } from "lucide-react";
import { ContactSection } from "../components/CompanySections.jsx";

export default function ContactPage() {
  return <main className="content-page contact-page"><div className="page-width content-page-head"><div className="breadcrumbs"><a href="/">Trang chủ</a><span>›</span><strong>Liên hệ</strong></div></div><ContactSection page /><section className="contact-details page-width"><article><Phone /><span><strong>Hotline</strong><a href="tel:18006844">1800 6844</a><small>0243 9933 133</small></span></article><article><Headset /><span><strong>Email</strong><a href="mailto:lenghi@vietmed.vn">lenghi@vietmed.vn</a><small>Hỗ trợ khách hàng và tư vấn</small></span></article><article><MapPin /><span><strong>Hệ thống chi nhánh</strong><a href="https://vietmed.vn/pages/lien-he" target="_blank" rel="noreferrer">Xem địa chỉ doanh nghiệp <ArrowUpRight size={14} /></a><small>Phân phối sản phẩm trên toàn quốc</small></span></article></section></main>;
}

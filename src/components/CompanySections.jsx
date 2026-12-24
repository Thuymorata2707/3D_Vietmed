import React from "react";
import { ArrowUpRight, BadgeCheck, Headset, MapPin, Wrench } from "lucide-react";
import { asset } from "../assets.js";

const updates = [
  { title: "Tin tức Vietmed", detail: "Hoạt động, sản phẩm và giải pháp thiết bị y tế từ VIETMED.", href: "https://vietmed.vn/blogs/vietmed" },
  { title: "Tin tức y khoa", detail: "Cập nhật tiến bộ khoa học, phương pháp điều trị và khuyến cáo y tế.", href: "https://vietmed.vn/blogs/y-khoa" },
  { title: "Quy trình chuyển giao", detail: "Tư vấn, lắp đặt, hướng dẫn vận hành và chính sách sau bán hàng.", href: "https://vietmed.vn/pages/chinh-sach" },
];

export function AboutSection() {
  return <section className="about-section" id="gioi-thieu"><div className="page-width about-grid"><div className="about-mark"><img src={asset("images/vietmed.png")} alt="VIETMED" /><span>Thiết bị và Công nghệ Y tế Việt Nam</span></div><div className="about-copy"><span className="section-kicker">THƯƠNG HIỆU VÌ SỨC KHỎE</span><h2>Thiết bị và công nghệ y tế Việt Nam</h2><p>Vietmed phân phối, đầu tư và cung cấp giải pháp trang thiết bị y tế hiện đại, góp phần nâng cao chất lượng chẩn đoán, điều trị và chăm sóc sức khỏe nhân dân.</p><a className="text-link" href="https://vietmed.vn/pages/about-us" target="_blank" rel="noreferrer">Tìm hiểu về Vietmed <ArrowUpRight size={17} /></a></div></div></section>;
}

export function NewsSection() {
  return <section className="news-section" id="tin-tuc"><div className="page-width"><div className="section-heading"><div><span className="section-kicker">THÔNG TIN & CHIA SẺ</span><h2>Tin tức</h2></div><a className="text-link" href="https://vietmed.vn/blogs/vietmed" target="_blank" rel="noreferrer">Xem tin mới <ArrowUpRight size={17} /></a></div><div className="news-grid">{updates.map((item, index) => <a className="news-card" href={item.href} target="_blank" rel="noreferrer" key={item.title}><span className="news-index">0{index + 1}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div><ArrowUpRight size={18} /></a>)}</div><div className="service-strip"><div><Headset /><strong>Hệ thống chi nhánh</strong><span>Phân phối trên toàn quốc</span></div><div><Wrench /><strong>Quy trình chuyển giao</strong><span>Hiệu quả và tuân thủ quy định</span></div><div><BadgeCheck /><strong>Hỗ trợ sau bán hàng</strong><span>Đồng hành cùng cơ sở y tế</span></div></div></div></section>;
}

export function ContactSection({ page = false }) {
  return <section className="contact-section" id="lien-he"><div className="page-width contact-layout"><div><span className="section-kicker">KẾT NỐI VỚI VIETMED</span>{page ? <h1>Liên hệ Vietmed</h1> : <h2>Liên hệ Vietmed</h2>}<p>Tư vấn thiết bị, lắp đặt và bảo hành.</p><div className="contact-buttons"><a className="button button-light" href="tel:18006844">Gọi 1800 6844</a><a className="button button-contact-outline" href="https://zalo.me/18006844" target="_blank" rel="noreferrer">Nhắn Zalo <ArrowUpRight size={16} /></a></div></div><div className="contact-card"><div><MapPin /><span><strong>Trụ sở Hà Nội</strong><small>Lô D24 - NV14, ô 6, khu D, KĐT Lê Trọng Tấn - Geleximco, Phường Dương Nội, Hà Nội</small></span></div><div><Headset /><span><strong>Tổng đài</strong><small><a href="tel:18006844">1800 6844</a> · 0243 9933 133</small></span></div><div><ArrowUpRight /><span><strong>Email</strong><small><a href="mailto:lenghi@vietmed.vn">lenghi@vietmed.vn</a></small></span></div><a className="branch-link" href="https://vietmed.vn/pages/lien-he" target="_blank" rel="noreferrer">Xem hệ thống chi nhánh <ArrowUpRight size={16} /></a></div></div></section>;
}

export function Footer({ onNavigate }) {
  const link = (path, label) => <a href={path} onClick={event => { event.preventDefault(); onNavigate(path); }}>{label}</a>;
  return <footer className="site-footer"><div className="page-width footer-main"><div className="footer-brand"><img src={asset("images/vietmed.png")} alt="VIETMED" /><p>Công ty TNHH Thiết bị và Công nghệ y tế Việt Nam</p><span>Tiên phong chất lượng - Vì sức khỏe cộng đồng</span></div><div><h3>Về Vietmed</h3>{link("/pages/about-us", "Giới thiệu")}{link("/collections/all", "Sản phẩm")}{link("/pages/thiet-ke-phong", "Thiết kế phòng")}</div><div><h3>Hỗ trợ khách hàng</h3>{link("/pages/lien-he", "Hệ thống chi nhánh")}<a href="https://vietmed.vn/pages/chinh-sach">Chính sách và hỗ trợ</a><a href="mailto:lenghi@vietmed.vn">Liên hệ</a></div><div className="footer-call"><span>Tổng đài tư vấn</span><a href="tel:18006844">1800 6844</a><a href="https://zalo.me/18006844" target="_blank" rel="noreferrer">Tư vấn qua Zalo <ArrowUpRight size={15} /></a></div></div><div className="footer-bottom"><div className="page-width"><span>© VIETMED</span><span><a href="https://vietmed.vn" target="_blank" rel="noreferrer">vietmed.vn</a></span></div></div></footer>;
}

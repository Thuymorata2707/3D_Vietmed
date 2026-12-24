import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageCircle, Pause, Play, Rotate3D } from "lucide-react";
import { asset } from "../assets.js";

const banners = [
  { id: 6, title: "Máy siêu âm", line: "Dòng máy siêu âm X-CUBE đến từ Hàn Quốc.", phone: "0906639988" },
  { id: 56, title: "Máy xét nghiệm", line: "Tự động hóa xét nghiệm huyết học, sinh hóa và miễn dịch.", phone: "0906639988" },
  { id: 35, title: "Xét nghiệm miễn dịch", line: "Khám phá dòng máy miễn dịch tự động Lumipulse.", phone: "0936338022" },
  { id: 39, title: "Vật lý trị liệu", line: "Thiết bị vật lý trị liệu và phục hồi chức năng từ Nhật Bản.", phone: "0936339522" },
];

export default function Hero({ items, onOpen, onCategory }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [modelFailed, setModelFailed] = useState(false);
  const modelRoot = useRef(null);
  const viewer = useRef(null);
  const feature = banners[active];
  const product = items.find((item) => item.id === feature.id) || items[0];

  useEffect(() => {
    if (!product || !modelRoot.current) return undefined;
    let mounted = true;
    setModelFailed(false);
    const render = async () => {
      try {
        const ProductView = globalThis.VietmedProductView;
        if (!ProductView) throw new Error("Bộ dựng 3D chưa tải xong");
        if (!viewer.current) viewer.current = new ProductView(modelRoot.current, true);
        await viewer.current.set(product);
        if (mounted) viewer.current.spin(false);
      } catch (error) {
        console.error("Không tải được mô hình banner", error);
        if (mounted) setModelFailed(true);
      }
    };
    render();
    return () => { mounted = false; };
  }, [product?.id]);

  useEffect(() => () => { viewer.current?.dispose(); viewer.current = null; }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => setActive((value) => (value + 1) % banners.length), 8000);
    return () => window.clearTimeout(timer);
  }, [paused, active]);

  const change = (step) => setActive((value) => (value + step + banners.length) % banners.length);
  if (!product) return null;
  return (
    <section className="hero" id="trang-chu">
      <div className="hero-backdrop" />
      <div className="page-width hero-layout">
        <div className="hero-copy">
          <div className="hero-label">Thiết bị y tế <span /> {product.model}</div>
          <h1 key={feature.id}>{feature.title}<br /><em>{product.brand}</em></h1>
          <p className="hero-model">{feature.line}</p>
          <div className="hero-actions"><button className="button button-primary" onClick={() => onCategory(product.category)}>Khám phá ngay <ArrowUpRight size={17} /></button><a className="button button-outline" href="https://zalo.me/18006844" target="_blank" rel="noreferrer"><MessageCircle size={17} /> Đăng ký tư vấn</a></div>
          <div className="hero-contact"><span>Hotline</span><a href={`tel:${feature.phone}`}>{feature.phone.replace(/(....)(...)(...)/, "$1 $2 $3")}</a><span className="contact-divider" /><span>Tổng đài: <a href="tel:18006844">1800 6844</a></span></div>
          <div className="hero-controls"><button aria-label="Banner trước" onClick={() => change(-1)}><ArrowLeft size={17} /></button><div className="hero-dots">{banners.map((banner, index) => <button key={banner.id} className={active === index ? "active" : ""} aria-label={banner.title} aria-current={active === index} onClick={() => setActive(index)} />)}</div><button aria-label="Banner tiếp theo" onClick={() => change(1)}><ArrowRight size={17} /></button>
            <button className="slide-pause" onClick={() => setPaused(!paused)} aria-label={paused ? "Tiếp tục trình chiếu" : "Tạm dừng trình chiếu"}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>
          </div>
        </div>
        <div className="hero-product-wrap" onPointerDown={() => setPaused(true)}>
          <svg className="hero-calibration" viewBox="0 0 500 500" aria-hidden="true">
            <circle cx="250" cy="250" r="221" strokeDasharray="1 6.714" strokeWidth="6" />
            <circle cx="250" cy="250" r="202" />
            <path d="M250 22V46 M250 454V478 M22 250H46 M454 250H478" />
            <path stroke="var(--red)" strokeWidth="3" d="M250 29 A221 221 0 0 1 406 94" transform={`rotate(${active * 90} 250 250)`} />
          </svg>
          <div className="hero-product-stage" ref={modelRoot} aria-label={`Mô hình 3D ${product.name}`}>
            {modelFailed && <img src={asset(`images/thumbs/${product.id}.webp`)} alt={product.name} />}
          </div>
          <button className="hero-product-caption" onClick={() => onOpen(product)}><Rotate3D size={22} /><span><small>Kéo để xoay 3D</small><strong>{product.brand} {product.model}</strong></span><ArrowUpRight size={18} /></button>
        </div>
      </div>
    </section>
  );
}

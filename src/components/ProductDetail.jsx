import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Box, ChevronLeft, ChevronRight, Expand, Image as ImageIcon, Minus, Plus, RotateCcw, RotateCw, X } from "lucide-react";
import { asset } from "../assets.js";

export default function ProductDetail({ product, onClose, initialPhoto }) {
  const [photoMode, setPhotoMode] = useState(!!initialPhoto);
  const [photo, setPhoto] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const viewerElement = useRef(null);
  const viewer = useRef(null);
  const photos = product.photos?.length ? product.photos : [];

  useEffect(() => {
    const key = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    document.body.classList.add("dialog-open");
    return () => { window.removeEventListener("keydown", key); document.body.classList.remove("dialog-open"); viewer.current?.spin(false); };
  }, [onClose]);
  useEffect(() => {
    if (photoMode) {
      setSpinning(false);
      return;
    }
    let instance;
    try {
      instance = new globalThis.VietmedProductView(viewerElement.current);
    } catch (error) {
      console.error("Không thể khởi tạo bộ xem 3D", error);
      setPhotoMode(true);
      return;
    }
    viewer.current = instance;
    instance.set(product).catch(error => {
      if (viewer.current !== instance) return;
      console.error("Không tải được mô hình 3D", error);
      setPhotoMode(true);
    });
    return () => {
      viewer.current = null;
      instance.dispose();
    };
  }, [product, photoMode]);

  return <div className="detail-overlay" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className={expanded ? "detail-dialog is-expanded" : "detail-dialog"} role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <button className="detail-close" onClick={onClose} aria-label="Đóng"><X size={21} /></button>
      <div className="detail-visual">
        <div className="detail-tabs"><button aria-pressed={!photoMode} className={!photoMode ? "selected" : ""} onClick={() => setPhotoMode(false)}><Box size={16} /> Mô hình 3D</button><button aria-pressed={photoMode} className={photoMode ? "selected" : ""} onClick={() => setPhotoMode(true)}><ImageIcon size={16} /> Ảnh sản phẩm</button></div>
        {photoMode ? <div key="photos" className="detail-photo"><img key={photo} onError={event => {
          const fallback = asset(`images/thumbs/${product.id}.webp`);
          if (event.currentTarget.getAttribute("src") !== fallback) event.currentTarget.src = fallback;
        }} src={asset(photos[photo]?.file || `images/thumbs/${product.id}.webp`)} alt={`${product.name} - ảnh ${photo + 1}`} />{photos.length > 1 && <span className="photo-count">{photo + 1} / {photos.length}</span>}{photos.length > 1 && <><button className="photo-prev" onClick={() => setPhoto((photo + photos.length - 1) % photos.length)} aria-label="Ảnh trước"><ChevronLeft /></button><button className="photo-next" onClick={() => setPhoto((photo + 1) % photos.length)} aria-label="Ảnh sau"><ChevronRight /></button></>}</div> : <div key="model" className="detail-viewer" ref={viewerElement} />}
        {!photoMode && <div className="viewer-controls"><button onClick={() => viewer.current?.zoom(1.2)} aria-label="Phóng to"><Plus size={17} /></button><button onClick={() => viewer.current?.zoom(1 / 1.2)} aria-label="Thu nhỏ"><Minus size={17} /></button><button onClick={() => { viewer.current?.reset(); setSpinning(false); }} aria-label="Đặt lại góc nhìn"><RotateCcw size={16} /></button><button className={spinning ? "control-active" : ""} onClick={() => { const next = !spinning; setSpinning(next); viewer.current?.spin(next); }} aria-label="Tự động xoay"><RotateCw size={16} /></button><button onClick={() => setExpanded(!expanded)} aria-label="Phóng rộng"><Expand size={16} /></button></div>}
        {photos.length > 1 && <div className="detail-thumbnails">{photos.map((item, index) => <button key={item.file} className={photoMode && photo === index ? "active" : ""} onClick={() => { setPhoto(index); setPhotoMode(true); }}><img loading="lazy" src={asset(item.file)} alt={`Ảnh ${index + 1}`} /></button>)}</div>}
      </div>
      <div className="detail-info"><span className="detail-brand">{product.brand}</span><h2 id="detail-title">{product.name}</h2><div className="detail-rule" /><h3>Thông tin sản phẩm</h3>{(product.description?.length ? product.description : [`${product.name} thuộc nhóm ${product.type.toLowerCase()} của ${product.brand}.`, "Liên hệ VIETMED để được tư vấn thông tin và cấu hình phù hợp."]).map((text, index) => <p key={index}>{text}</p>)}<div className="detail-actions"><a className="button button-primary" href={product.url} target="_blank" rel="noreferrer">Xem tại Vietmed <ArrowUpRight size={17} /></a><a className="button button-outline" href="tel:18006844">Tư vấn 1800 6844</a></div><p className="detail-note">Mô hình 3D minh họa hình dáng thiết bị, không dùng làm bản vẽ lắp đặt.</p></div>
    </section>
  </div>;
}

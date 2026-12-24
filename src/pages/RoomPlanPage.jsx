import React, { useEffect, useMemo, useState } from "react";
import { Box, Check, Download, Expand, Save, Trash2 } from "lucide-react";
import RotationControl from "../components/room/RotationControl.jsx";
import { footprint, constrain, layoutIssues } from "../components/room/footprint.js";
import RoomCanvas2D from "../components/room/RoomCanvas2D.jsx";
import RoomScene3D from "../components/room/RoomScene3D.jsx";
import "../room-planner.css";

const STORAGE_KEY = "vietmed:room-plan:v1";
const defaultState = { name: "Phòng khám mới", room: { width: 600, length: 500, height: 280 }, placements: [] };
const presets = {
  desk: { name: "Bàn làm việc", width: 140, length: 70, height: 75 },
  floorAc: { name: "Điều hòa cây", width: 50, length: 45, height: 180 },
  wallAc: { name: "Điều hòa treo tường", width: 90, length: 30, height: 30 },
};
const safeNumber = (value, fallback) => Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : fallback;
const idOf = () => globalThis.crypto?.randomUUID?.() || `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function initialPlan() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.room && Array.isArray(saved.placements)) return saved;
  } catch { /* Use a fresh room when there is no saved browser draft. */ }
  return defaultState;
}

function placementLabel(item) {
  if (item.kind === "desk") return "BÀN";
  if (item.kind === "floorAc") return "ĐH CÂY";
  if (item.kind === "wallAc") return "ĐH TREO";
  return item.model || item.name;
}

function DimensionField({ label, value, onChange, min = 1, max = 3000, step = "any" }) {
  return <label className="room-field"><span>{label}</span><div><input type="number" min={min} max={max} step={step} value={value} onChange={(event) => onChange(safeNumber(event.target.value, value))} /><b>cm</b></div></label>;
}

function FurnishingForm({ onAdd }) {
  const [kind, setKind] = useState("desk");
  const [name, setName] = useState(presets.desk.name);
  const [width, setWidth] = useState(presets.desk.width);
  const [length, setLength] = useState(presets.desk.length);
  const [height, setHeight] = useState(presets.desk.height);
  const choose = (next) => {
    const preset = presets[next];
    setKind(next); setName(preset.name); setWidth(preset.width); setLength(preset.length); setHeight(preset.height);
  };
  return <div className="room-furnish-form">
    <label className="room-field"><span>Vật dụng</span><select value={kind} onChange={(event) => choose(event.target.value)}><option value="desk">Bàn làm việc</option><option value="floorAc">Điều hòa cây</option><option value="wallAc">Điều hòa treo tường</option></select></label>
    <label className="room-field"><span>Tên hiển thị</span><input value={name} onChange={(event) => setName(event.target.value)} /></label>
    <div className="room-dim-grid"><DimensionField label="Ngang" value={width} onChange={setWidth} /><DimensionField label="Sâu" value={length} onChange={setLength} /><DimensionField label="Cao" value={height} onChange={setHeight} /></div>
    <button className="room-add-furnishing" onClick={() => onAdd({ kind, name: name.trim() || presets[kind].name, width, length, height })}>+ Thêm vào phòng</button>
  </div>;
}

const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");
const sizeOf = (d) => ({
  width: d.width / 10, length: d.depth / 10, height: d.height / 10,
  estimated: !!d.reference, dimensionSource: d.source, dimensionManuallyEdited: false,
});
const sizeLabel = (d) => d ? [d.width, d.depth, d.height].join(" × ") + " mm" : "Nhập kích thước";

function ManualSize({ product, onSubmit, onClose }) {
  return <form className="room-manual" onSubmit={(event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    onSubmit(product, Object.fromEntries(["width","length","height"].map(key => [key, Number(values.get(key)) / 10])));
    onClose();
  }}>
    <strong>{product.model} · Nhập theo tài liệu (mm)</strong>
    <div className="room-dim-grid">{["width","length","height"].map((key,i) =>
      <label className="room-field" key={key}>{["Ngang","Sâu","Cao"][i]}<input type="number" name={key} min="0.1" step="any" required /></label>)}</div>
    <button className="room-restore">Thêm máy</button> <button type="button" className="room-restore" onClick={onClose}>Hủy</button>
  </form>;
}

function SelectedProperties({ item, dimensions, onChange, onRemove }) {
  if (!item) return <div className="room-selection-empty"><Box size={19} /> Chọn một vật dụng trong sơ đồ để sửa kích thước và vị trí.</div>;
  return <div className="room-properties">
    <div className="room-property-title"><div><span>{item.kind === "product" ? item.brand : "VẬT DỤNG PHÒNG"}</span><h3>{item.name}</h3></div><button className="room-delete" onClick={onRemove} aria-label="Xóa vật dụng"><Trash2 size={17} /></button></div>
    <div className="room-dim-grid"><DimensionField label="Ngang" value={item.width} onChange={(value) => onChange({ width: value })} /><DimensionField label="Sâu" value={item.length} onChange={(value) => onChange({ length: value })} /><DimensionField label="Cao" value={item.height} onChange={(value) => onChange({ height: value })} /></div>
    <div className="room-dim-grid"><DimensionField label="Tâm X" value={Math.round(item.x)} onChange={(value) => onChange({ x: value })} /><DimensionField label="Tâm Y" value={Math.round(item.y)} onChange={(value) => onChange({ y: value })} />{item.kind === "wallAc" && <label className="room-field"><span>Xoay</span><select value={item.rotation} onChange={(event) => onChange({ rotation: Number(event.target.value) })}><option value="0">0°</option><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option></select></label>}</div>
    {item.kind === "product" && <small className={item.estimated ? "room-estimate" : "room-dimension-source"}>
      {item.dimensionManuallyEdited ? "Đã nhập tay" : item.estimated ? "Cần đối chiếu" : "Theo tài liệu kỹ thuật"}
      {dimensions && <>
        <a href={dimensions.source} target="_blank" rel="noreferrer">{sizeLabel(dimensions)} ↗</a>
        {dimensions.note}
        {item.dimensionManuallyEdited && <button className="room-restore" onClick={() => onChange(sizeOf(dimensions))}>Dùng lại số liệu</button>}
      </>}
      {item.estimated && !dimensions && "Kích thước mẫu cũ chưa xác minh"}
    </small>}
  </div>;
}

export default function RoomPlanPage({ items = [] }) {
  const [plan, setPlan] = useState(initialPlan);
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState("3d");
  const [search, setSearch] = useState("");
  const [savedAt, setSavedAt] = useState("");
  const [saved, setSaved] = useState(false);
  const selected = plan.placements.find((item) => item.id === selectedId) || null;
  const issues = useMemo(() => layoutIssues(plan.room, plan.placements), [plan.room, plan.placements]);
  const unconfirmed = plan.placements.filter(item => item.estimated).length;
  const [filter, setFilter] = useState("all");
  const [manual, setManual] = useState(null);
  const available = useMemo(() => items.filter((p) => {
    if (p.excludeFromRoom) return false;
    const status = !p.dimensionsMm ? "missing" : p.dimensionsMm.reference ? "reference" : "document";
    return (filter === "all" || filter === status) &&
      normalize([p.name,p.brand,p.model,p.type].join(" ")).includes(normalize(search));
  }), [items, search, filter]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(plan)); setSaved(true); } catch { setSaved(false); }
  }, [plan]);
  useEffect(() => {
    if (!items.length) return;
    const productById = new Map(items.map((product) => [product.id, product]));
    setPlan((current) => {
      let changed = false;
      const placements = current.placements.map((placement) => {
        const product = productById.get(placement.productId);
        const productModule = placement.productModule || product?.module;
        const dimensions = product?.dimensionsMm;
        const isUntouchedPlaceholder = placement.estimated && placement.width === 100 && placement.length === 65 && placement.height === 145;
        const hasDimensions = dimensions && [dimensions.width, dimensions.depth, dimensions.height].every((value) => Number.isFinite(value) && value > 0);
        if ((isUntouchedPlaceholder || placement.dimensionSource) && hasDimensions && !placement.dimensionManuallyEdited) {
          changed = true;
          return { ...placement, productModule, ...sizeOf(dimensions) };
        }
        if (!productModule || productModule === placement.productModule) return placement;
        changed = true;
        return { ...placement, productModule };
      });
      return changed ? { ...current, placements } : current;
    });
  }, [items]);
  const updateRoom = (field, value) => setPlan((current) => ({ ...current, room: { ...current.room, [field]: value } }));
  const addPlacement = (item) => {
    const placement = { ...item, id: idOf(), x: plan.room.width / 2, y: plan.room.length / 2, rotation: 0, shortLabel: placementLabel(item) };
    // Prefer a free spot near the middle, then try edges of existing footprints.
    const axes = (axis, size, limit) => {
      const candidates = [limit / 2, size / 2, limit - size / 2];
      for (const other of plan.placements) {
        const bounds = footprint(other);
        const extent = 2 * (axis === "x" ? bounds.halfX : bounds.halfY);
        const delta = (size + extent) / 2 + 5;
        candidates.push(other[axis] + delta, other[axis] - delta);
      }
      return candidates.filter(v => v >= size / 2 && v <= limit - size / 2);
    };
    const xs = axes("x", item.width, plan.room.width);
    const ys = item.kind === "wallAc" ? [item.length/2] : axes("y", item.length, plan.room.length);
    searchSpot: for (const y of ys) for (const x of xs) {
      if (!plan.placements.some(other => layoutIssues(plan.room, [{...placement,x,y},other]).has(placement.id))) {
        Object.assign(placement, {x,y});
        break searchSpot;
      }
    }
    setPlan((current) => ({ ...current, placements: [...current.placements, placement] }));
    setSelectedId(placement.id);
    setView("3d");
  };
  const addProduct = (product, manualSize) => {
    if (!product.dimensionsMm && !manualSize) return setManual(product);
    addPlacement({
      kind: "product", productId: product.id, productModule: product.module,
      name: product.name, model: product.model, brand: product.brand,
      ...(manualSize ? { ...manualSize, dimensionManuallyEdited: true } : sizeOf(product.dimensionsMm)),
    });
  };
  const updatePlacement = (id, patch) => setPlan((current) => ({ ...current, placements: current.placements.map((item) => item.id === id ? { ...item, ...patch, ...(item.kind === "product" && !patch.dimensionSource && ["width", "length", "height"].some((field) => Object.hasOwn(patch, field)) ? { estimated: false, dimensionSource: undefined, dimensionManuallyEdited: true } : {}) } : item) }));
  const rotateSelected = (degrees, origin) => {
    const rotation = ((degrees % 360) + 360) % 360;
    const center = constrain(plan.room, { ...selected, ...origin, rotation });
    updatePlacement(selected.id, { rotation, ...center });
  };
  const movePlacement = (id, point) => setPlan((current) => {
    const item = current.placements.find((entry) => entry.id === id);
    if (!item) return current;
    let rotation = item.rotation;
    if (item.kind === "wallAc") {
      const nearest = [point.x, current.room.width - point.x, point.y, current.room.length - point.y].indexOf(Math.min(point.x, current.room.width - point.x, point.y, current.room.length - point.y));
      rotation = nearest < 2 ? 90 : 0;
    }
    const moved = { ...item, ...point, rotation };
    let { x, y } = constrain(current.room, moved);
    if (item.kind === "wallAc") {
      const {halfX, halfY} = footprint(moved);
      const w = halfX * 2, d = halfY * 2;
      const distances = [x, current.room.width - x, y, current.room.length - y];
      const wall = distances.indexOf(Math.min(...distances));
      if (wall === 0) x = w / 2;
      if (wall === 1) x = current.room.width - w / 2;
      if (wall === 2) y = d / 2;
      if (wall === 3) y = current.room.length - d / 2;
    }
    return { ...current, placements: current.placements.map((entry) => entry.id === id ? { ...entry, x, y, rotation } : entry) };
  });
  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(plan)); setSaved(true); setSavedAt(new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })); } catch { setSaved(false); }
  };
  const download = () => {
    const blob = new Blob([JSON.stringify({ ...plan, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = `${plan.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "vietmed-room-plan"}.json`; link.click(); URL.revokeObjectURL(url);
  };

  return <main className="room-page">
    <header className="room-page-head page-width"><div className="breadcrumbs"><a href="/">Trang chủ</a><span>›</span><strong>Thiết kế phòng</strong></div><div className="room-heading-row"><div><span className="section-kicker">CÔNG CỤ BỐ TRÍ THIẾT BỊ</span><h1>Thiết kế phòng khám của bạn</h1><p>Kích thước thiết bị theo thứ tự ngang × sâu × cao.</p></div><div className="room-head-actions"><button onClick={save}><Save size={16} /> Lưu phương án</button><button onClick={() => window.print()}><Expand size={16} /> In / PDF</button><button onClick={download}><Download size={16} /> Tải tệp</button></div></div></header>
    <div className="room-workspace page-width">
      <aside className="room-sidebar">
        <section className="room-panel room-setup"><div className="room-panel-title"><span>01</span><h2>Kích thước phòng</h2></div><label className="room-field"><span>Tên phương án</span><input value={plan.name} onChange={(event) => setPlan((current) => ({ ...current, name: event.target.value }))} /></label><div className="room-dim-grid"><DimensionField label="Ngang" value={plan.room.width} onChange={(value) => updateRoom("width", value)} max={3000} /><DimensionField label="Dài" value={plan.room.length} onChange={(value) => updateRoom("length", value)} max={3000} /><DimensionField label="Cao" value={plan.room.height} onChange={(value) => updateRoom("height", value)} max={1000} /></div><small>Đơn vị cm · sơ đồ được chia lưới 50 cm</small></section>
        <section className="room-panel"><div className="room-panel-title"><span>02</span><h2>Thêm thiết bị y tế</h2></div>
          <input className="room-search" placeholder="Tìm tên, model, hãng" value={search} onChange={(event) => setSearch(event.target.value)} />
          <label className="room-filter"><select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Nguồn kích thước">
            <option value="all">Tất cả thiết bị</option><option value="document">Tài liệu kỹ thuật</option><option value="reference">Cần đối chiếu</option><option value="missing">Chưa có số đo</option>
          </select>{available.length} mục</label>
          {manual && <ManualSize key={manual.id} product={manual} onSubmit={addProduct} onClose={()=>setManual(null)} />}
          <div className="room-product-list">{available.map(product => {
            const d = product.dimensionsMm;
            return <button key={product.id} onClick={() => addProduct(product)}>
              <span><b>{product.name}</b><small>{product.brand} · {sizeLabel(d)}</small>
                {d?.reference && <small className="room-estimate">Cần đối chiếu</small>}
              </span><span className="room-plus">+</span>
            </button>;
          })}{!available.length && <p>Không tìm thấy thiết bị.</p>}</div></section>
        <section className="room-panel"><div className="room-panel-title"><span>03</span><h2>Bàn & điều hòa</h2></div><FurnishingForm onAdd={addPlacement} /></section>
      </aside>
      <section className="room-editor">
        <div className="room-editor-toolbar"><div className="room-view-toggle"><button className={view === "3d" ? "active" : ""} onClick={() => setView("3d")}>Xem 3D</button><button className={view === "2d" ? "active" : ""} onClick={() => setView("2d")}>Mặt bằng 2D</button></div><span className={issues.size || unconfirmed ? "room-warning" : "room-ok"}>{issues.size ? `${issues.size} vật dụng cần kiểm tra` : unconfirmed ? `${unconfirmed} kích thước cần đối chiếu` : <><Check size={15} /> Không chồng lấn</>}</span></div>
        {selected && issues.has(selected.id) && <div className="room-conflict" role="status">
          {selected.height > plan.room.height ? `Cao hơn trần ${Number((selected.height - plan.room.height).toFixed(3))} cm` :
            layoutIssues(plan.room,[selected]).size ? "Vượt mép phòng" : "Chồng lên vật dụng khác"} · {selected.shortLabel}
        </div>}
        <div className="room-canvas-panel">{view === "2d" ? <RoomCanvas2D room={plan.room} items={plan.placements} selectedId={selectedId} issueIds={issues} onSelect={setSelectedId} onMove={movePlacement} /> : <RoomScene3D room={plan.room} items={plan.placements} selectedId={selectedId} onSelect={setSelectedId} onMove={movePlacement} />}</div>
        {selected && selected.kind !== "wallAc" &&
          <RotationControl key={selected.id} item={selected} onRotate={rotateSelected} />}
        {!!plan.placements.length && <div className="room-inventory">{plan.placements.map((entry,index) =>
          <button key={entry.id} aria-pressed={selectedId===entry.id} data-error={issues.has(entry.id)} onClick={()=>setSelectedId(entry.id)}>
            {index+1}. {entry.shortLabel}{issues.has(entry.id) ? " · Kiểm tra vị trí" : entry.estimated ? " · Đối chiếu" : ""}
          </button>)}</div>}
        <section className="room-selected-panel"><SelectedProperties dimensions={items.find(p => p.id === selected?.productId)?.dimensionsMm} item={selected} onChange={(patch) => selected && updatePlacement(selected.id, patch)} onRemove={() => { setPlan((current) => ({ ...current, placements: current.placements.filter((item) => item.id !== selected.id) })); setSelectedId(null); }} /></section>
        <div className="room-editor-foot"><span>{plan.placements.length} vật dụng trong phòng</span><span>{Math.round(plan.room.width * plan.room.length / 10000 * 100) / 100} m²</span><span>{saved ? <><Check size={14} /> Đã lưu trên trình duyệt{savedAt ? ` · ${savedAt}` : ""}</> : "Chưa lưu"}</span></div>
      </section>
    </div>
    <div className="room-print-footer">{plan.placements.map(entry => <p key={entry.id}>{entry.name} · {entry.rotation}° · {entry.width} × {entry.length} × {entry.height} cm {entry.estimated ? "· Cần đối chiếu" : entry.dimensionManuallyEdited ? "· Nhập tay" : ""} {items.find(p => p.id === entry.productId)?.dimensionsMm?.note}</p>)}</div>
  </main>;
}

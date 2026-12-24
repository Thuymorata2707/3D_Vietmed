import React, { useRef, useState } from "react";

export default function RotationControl({ item, onRotate }) {
  const origin = useRef(null);
  const [draft, setDraft] = useState(null);
  const angle = item.rotation;
  function turn(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    if (Math.hypot(dx,dy) > 5) onRotate(Math.round(Math.atan2(dx,-dy) * 180 / Math.PI), origin.current);
  }
  return <div className="room-rotate">
    <div className="room-dial" role="slider" tabIndex={0} aria-label="Xoay vật dụng"
      aria-valuemin={0} aria-valuemax={359} aria-valuenow={angle}
      style={{ "--angle": angle + "deg" }}
      onKeyDown={e => {
        const delta = {ArrowLeft:-1, ArrowRight:1, ArrowUp:1, ArrowDown:-1}[e.key];
        if (delta) { e.preventDefault(); onRotate(angle + delta); }
      }}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        origin.current = {x:item.x, y:item.y};
        e.currentTarget.setPointerCapture(e.pointerId);
        turn(e);
      }} onPointerMove={turn} />
    <label>Góc xoay <input type="number" value={draft ?? angle}
      onFocus={e => { origin.current = {x:item.x, y:item.y}; e.target.select(); }}
      onChange={e => {
        setDraft(e.target.value);
        if (Number.isFinite(e.target.valueAsNumber)) onRotate(Math.round(e.target.valueAsNumber), origin.current);
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} />°</label>
    <div>{[-90,-15,15,90].map(step =>
      <button key={step} onClick={() => onRotate(angle + step)}>{step > 0 ? "+" : ""}{step}°</button>)}
      <button onClick={() => onRotate(0)}>Về 0°</button>
    </div>
  </div>;
}

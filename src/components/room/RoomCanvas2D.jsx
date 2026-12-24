import React, { useRef, useState } from "react";

const colors = { product: "#337579", desk: "#9b6a43", floorAc: "#46667a", wallAc: "#7185a0" };

export default function RoomCanvas2D({ room, items, selectedId, issueIds, onSelect, onMove }) {
  const svgRef = useRef(null);
  const dragRef = useRef(null);
  const [hover, setHover] = useState(null);
  const point = (event) => {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(svgRef.current.getScreenCTM().inverse());
  };
  const start = (event) => {
    const id = event.target.closest("[data-placement-id]")?.getAttribute("data-placement-id");
    if (!id) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const item = items.find((entry) => entry.id === id);
    const p = point(event);
    dragRef.current = { id, dx: item.x - p.x, dy: item.y - p.y };
    onSelect(id);
  };
  const move = (event) => {
    if (!dragRef.current) return;
    const p = point(event);
    onMove(dragRef.current.id, { x: p.x + dragRef.current.dx, y: p.y + dragRef.current.dy });
  };
  const finish = () => { dragRef.current = null; };

  return <div className="room-canvas-wrap">
    <div className="room-canvas-scale"><span>Chiều dài {room.length} cm</span><span>Chiều rộng {room.width} cm</span></div>
    <svg ref={svgRef} className="room-canvas" viewBox={`0 0 ${room.width} ${room.length}`} role="img" aria-label={`Sơ đồ phòng ${room.width} nhân ${room.length} cm`} onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}>
      <defs><pattern id="room-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M 50 0 L 0 0 0 50" fill="none" stroke="#dbe5e9" strokeWidth="1" /></pattern></defs>
      <rect width={room.width} height={room.length} fill="#fffdfc" />
      <rect width={room.width} height={room.length} fill="url(#room-grid)" />
      <rect x="0" y="0" width={room.width} height={room.length} fill="none" stroke="#536b7d" strokeWidth="7" />
      {items.map((item) => {
        const active = item.id === selectedId;
        const issue = issueIds.has(item.id);
        const fill = colors[item.kind] || colors.product;
        return <g key={item.id} data-placement-id={item.id} transform={`translate(${item.x} ${item.y}) rotate(${item.rotation})`} onMouseEnter={() => setHover(item.id)} onMouseLeave={() => setHover(null)} style={{ cursor: "grab", touchAction: "none" }}>
          <rect x={-item.width / 2} y={-item.length / 2} width={item.width} height={item.length} rx="5" fill={fill} fillOpacity={item.kind === "wallAc" ? .68 : .88} stroke={issue ? "#dc2626" : active ? "#321d20" : "#fff"} strokeWidth={active ? 4 : issue ? 5 : 2} />
          <text x="0" y="-2" textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize={Math.min(item.width / (item.shortLabel.length * .72), item.length * .23)} fontWeight="700" pointerEvents="none">{item.shortLabel}</text>
          <text x="0" y={item.length * .24} textAnchor="middle" fill="#fff" fontSize={Math.min(item.width / 9, item.length * .16)} pointerEvents="none">{item.width}×{item.length} cm</text>
          {active && <path d="M -5 0 L 0 -5 L 5 0 Z" transform={`translate(0 ${item.length / 2 - 2})`} fill="white" pointerEvents="none" />}
          {hover === item.id && <title>{item.name} · {item.width} × {item.length} cm · {item.rotation}°</title>}
        </g>;
      })}
    </svg>
    <div className="room-canvas-note">Kéo thiết bị để bố trí · chạm thiết bị để chỉnh kích thước</div>
  </div>;
}

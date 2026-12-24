import React, { useEffect, useRef } from "react";

export default function PointerInk() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let width = 0;
    let height = 0;
    let frame = 0;
    let lastStamp = 0;
    const marks = [];
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const addMark = (event, strong = false) => {
      if (event.pointerType === "touch") return;
      const now = performance.now();
      if (!strong && now - lastStamp < 27) return;
      lastStamp = now;
      marks.push({ x: event.clientX, y: event.clientY, born: now, life: strong ? 760 : 620, radius: strong ? 120 : 84 });
      if (marks.length > 26) marks.shift();
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onPointerDown = (event) => addMark(event, true);
    const draw = (now) => {
      frame = 0;
      context.clearRect(0, 0, width, height);
      for (let index = marks.length - 1; index >= 0; index -= 1) {
        const mark = marks[index];
        const progress = (now - mark.born) / mark.life;
        if (progress >= 1) { marks.splice(index, 1); continue; }
        const radius = mark.radius * (0.68 + progress * 0.7);
        const gradient = context.createRadialGradient(mark.x, mark.y, 0, mark.x, mark.y, radius);
        gradient.addColorStop(0, `rgba(190, 17, 32, ${0.10 * (1 - progress)})`);
        gradient.addColorStop(0.42, `rgba(207, 29, 43, ${0.065 * (1 - progress)})`);
        gradient.addColorStop(1, "rgba(207, 29, 43, 0)");
        context.fillStyle = gradient;
        context.fillRect(mark.x - radius, mark.y - radius, radius * 2, radius * 2);
      }
      if (marks.length) frame = requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", addMark, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", addMark);
      window.removeEventListener("pointerdown", onPointerDown);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-ink-canvas" aria-hidden="true" />;
}

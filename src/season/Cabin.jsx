import React, { useEffect, useRef } from "react";
import { drawCast, loadCast } from "../cast";
import { roomScale } from "../space";

const aveScale = 1.45;
const stations = [
  [178, "Call Santa", "call"],
  [601, "Write wishes", "edit"],
  [740, "Postbox", "box"],
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default function Cabin({ visit, reduced, position, introduced }) {
  const available = introduced ? stations : stations.slice(0, 1);
  const ref = useRef(null),
    destination = useRef(null);
  function walk(x, y = 395, action) {
    destination.current = {
      x: clamp(x, 50, 750),
      y: clamp(y, 375, 493),
      action,
    };
  }
  useEffect(() => {
    const canvas = ref.current,
      c = canvas.getContext("2d"),
      keys = new Set(),
      ave = position.current;
    const bg = new Image();
    bg.src = "/world/winter/cabin.webp";
    loadCast(["ave"]).catch(() => {});
    let frame,
      last = performance.now(),
      offset = 0,
      width = 800;
    function key(e) {
      if (
        !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(
          e.key,
        )
      )
        return;
      if (e.key === " " && e.target !== canvas) return;
      e.preventDefault();
      if (e.type === "keyup") {
        keys.delete(e.key);
        return;
      }
      destination.current = null;
      keys.add(e.key);
      if (e.key === " ")
        for (const [x, , action] of available)
          if (Math.abs(x - ave.x) <= 69 && ave.y < 451) visit(action);
    }
    function tap(e) {
      const r = canvas.getBoundingClientRect(),
        x = offset + ((e.clientX - r.left) * width) / r.width,
        y = ((e.clientY - r.top) * 533) / r.height;
      canvas.focus();
      if (y < 330) {
        for (const [sx, , action] of available)
          if (Math.abs(x - sx) < (sx === 740 ? 55 : 86))
            return walk(sx, 395, action);
      }
      walk(x, y);
    }
    const blur = () => keys.clear();
    function paint(now) {
      const dt = Math.min(0.05, (now - last) / 1000),
        t = reduced ? 0 : now / 1000;
      last = now;
      const scale = roomScale(canvas.clientWidth, canvas.clientHeight);
      width = Math.min(800, Math.max(340, canvas.clientWidth / scale));
      const w = Math.round(width);
      if (canvas.width !== w) canvas.width = w;
      const target = destination.current;
      let dx = target
          ? target.x - ave.x
          : Number(keys.has("ArrowRight")) - keys.has("ArrowLeft"),
        dy = target
          ? target.y - ave.y
          : Number(keys.has("ArrowDown")) - keys.has("ArrowUp");
      let d = Math.hypot(dx, dy);
      if (target && d < 3) {
        destination.current = null;
        if (target.action) visit(target.action);
      }
      ave.moving = d > 0;
      const step = Math.min(target ? d : Infinity, dt * 234) / (d || 1);
      ave.x = clamp(ave.x + dx * step, 50, 750);
      ave.y = clamp(ave.y + dy * step, 375, 493);
      if (d) {
        ave.row =
          Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0;
      }
      offset = clamp(ave.x - width / 2, 0, 800 - width);
      c.save();
      c.translate(-offset, 0);
      if (bg.naturalWidth) {
        c.drawImage(bg, 0, 0, 800, 533);
        c.globalCompositeOperation = "screen";
        const pulse = Math.sin(t * 11) * 4 + Math.sin(t * 7) * 4;
        c.globalAlpha = 0.32;
        c.drawImage(bg, 708, 422, 125, 79, 369, 220 + pulse, 65, 41 - pulse);
        const glow = c.createRadialGradient(400, 256, 8, 400, 256, 130 + pulse);
        glow.addColorStop(0, "#ff9f21");
        glow.addColorStop(1, "#ff801100");
        c.fillStyle = glow;
        c.fillRect(245, 100, 310, 310);
        c.fillStyle = "#fffcc3";
        for (let i = 0; i < 42; i++) {
          c.globalAlpha = 0.55 + 0.44 * Math.sin(i + t * 3);
          c.fillRect((i * 137) % 800, 310 - ((i * 53 + t * 14) % 296), 3, 3);
        }
        c.globalAlpha = 1;
        c.globalCompositeOperation = "source-over";
      }
      // Scale around the feet so the shadow stays on the floor.
      c.translate(ave.x, ave.y);
      c.scale(aveScale, aveScale);
      drawCast(c, { ...ave, x: 0, y: 0 }, t);
      c.restore();
      frame = requestAnimationFrame(paint);
    }
    frame = requestAnimationFrame(paint);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", blur);
    canvas.addEventListener("pointerdown", tap);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", blur);
      canvas.removeEventListener("pointerdown", tap);
    };
  }, [visit, reduced, position, introduced]);
  return (
    <>
      <div className="np-scene">
        <canvas
          ref={ref}
          height="533"
          tabIndex={0}
          aria-label={
            introduced
              ? "Explore with arrows or tap. Phone on left, desk and postbox on right. Press Space nearby."
              : "Call Santa at the glowing screen on the left."
          }
        />
      </div>
      <div className="np-actions">
        {!introduced && <span>← Try the glowing screen</span>}
        {available.map(([x, label, action]) => (
          <button
            key={x}
            className="fest-btn"
            onClick={() => walk(x, 395, action)}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}

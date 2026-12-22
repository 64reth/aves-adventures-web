import React, { useEffect, useRef, useState } from "react";
import { drawCast, loadCast } from "../cast";
import "./finale.css";

const beats = [
  [0, "Ave returns to the plaza…"],
  [3, "Look! Our friends are here!"],
  [6, "Santa! Come and count with us…"],
  [8, "Three…"],
  [9, "Two…"],
  [10, "One…"],
  [11, "Light up Little World!"],
  [14, "We did it together!"],
  [17, "Christmas Explorer stamp earned!"],
];
const group = [
  ["ave", 256, 325],
  ["adam", 52, 267],
  ["lola", 105, 288],
  ["zara", 422, 291],
  ["bobby", 466, 266],
  ["boba", 161, 315],
  ["pancake", 372, 321],
  ["taco", 310, 328],
];

function Gathering({ beat }) {
  const canvas = useRef(null);
  useEffect(() => {
    const c = canvas.current.getContext("2d");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame,
      cancelled = false;
    loadCast(group.map(([id]) => id))
      .catch(() => {
        // Still play the gathering with any sheets that loaded successfully.
      })
      .then(() => {
        const start = performance.now();
        function render(now) {
          if (cancelled) return;
          const t = reduced.matches ? 0 : (now - start) / 1000;
          c.clearRect(0, 0, 520, 350);
          group.forEach(([id, x, y], i) => {
            if (i && beat < 1) return;
            const entry =
              !reduced.matches && beat === (i ? 1 : 0)
                ? Math.max(0, 1 - t / 1.7)
                : 0;
            const dance =
              beat >= 6 && !reduced.matches
                ? Math.max(0, Math.sin(t * 6 + i))
                : 0;
            drawCast(
              c,
              {
                id,
                x: x + entry * (i ? (x < 260 ? -220 : 220) : 0),
                y: y + (i ? 0 : entry * 105) - dance * 11,
                moving: entry > 0 || dance > 0,
                phase: i / 4,
                row: entry ? (i ? (x < 260 ? 2 : 1) : 3) : 0,
                facing: x < 260 ? 1 : -1,
              },
              t,
            );
          });
          if (!reduced.matches) frame = requestAnimationFrame(render);
        }
        render(start);
      });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [beat]);
  return <canvas width="520" height="350" ref={canvas} />;
}

export default function Finale({ complete, fx }) {
  const [beat, setBeat] = useState(0);
  const [run, replay] = useState(0);
  const done = useRef(complete);
  done.current = complete;
  useEffect(() => {
    const timers = beats.map(([at], i) =>
      setTimeout(() => {
        setBeat(i);
        if (at === 17) done.current();
      }, at * 1000),
    );
    return () => timers.forEach(clearTimeout);
  }, [run]);
  useEffect(() => {
    if (beat === 6 || beat === 8) fx?.("bell");
  }, [beat, fx]);
  return (
    <div className="solstice-show">
      <div
        key={run}
        className={"solstice-square" + (beat >= 6 ? " shining" : "")}
        aria-hidden
      >
        <div className="solstice-tree" />
        {beat >= 2 && <span className="santa-wave" />}
        <Gathering beat={beat} />
      </div>
      <p aria-live="polite">{beats[beat][1]}</p>
      {beat === 8 && (
        <button
          className="fest-btn"
          onClick={() => {
            setBeat(0);
            replay((r) => r + 1);
          }}
        >
          Replay celebration
        </button>
      )}
    </div>
  );
}

import React, { useEffect, useRef, useState } from "react";
import "./winter.css";

export default function Snow({ complete, fx }) {
  const [mode, setMode] = useState("ready");
  const [score, setScore] = useState(0);
  const [x, move] = useState(50);
  const [flakes, draw] = useState([]);
  const player = useRef(50),
    actions = useRef({});
  actions.current = { complete, fx };
  function slide(value) {
    player.current = Math.max(9, Math.min(91, value));
    move(player.current);
  }
  function pointer(e) {
    const r = e.currentTarget.getBoundingClientRect();
    slide(((e.clientX - r.left) * 100) / r.width);
  }
  const playing = mode === "drift" || mode === "float";
  useEffect(() => {
    if (!playing) return;
    let frame,
      last = 0,
      next = 0,
      id = 0,
      points = 0,
      falling = [];
    function animate(now) {
      frame = requestAnimationFrame(animate);
      if (now - last < 32) return;
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      next -= dt;
      if (next <= 0 && falling.length < 4) {
        const start = 12 + Math.random() * 76;
        falling.push({ id: ++id, start, x: start, y: 0 });
        next = mode === "float" ? 1.6 : 1 - 0.035 * points;
      }
      falling = falling.filter((f) => {
        f.y += dt * (mode === "float" ? 14 : 23 + points * 1.8);
        if (mode === "drift")
          f.x = f.start + Math.sin(f.y / 16) * [0, 5, -9][f.id % 3];
        if (mode === "float") f.y = Math.min(f.y, 82);
        if (f.y >= 78 && f.y <= 94 && Math.abs(player.current - f.x) < 13) {
          if (points < 9) {
            actions.current.fx();
            setScore(++points);
          }
          return false;
        }
        return f.y < 104;
      });
      draw([...falling]);
      if (points === 9) {
        cancelAnimationFrame(frame);
        setMode("won");
        actions.current.complete();
      }
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [mode, playing]);
  function start(e, type) {
    setScore(0);
    slide(50);
    draw([]);
    setMode(type);
    e.currentTarget
      .closest(".winter-game")
      .querySelector("[role=slider]")
      .focus();
  }
  return (
    <div className="winter-game">
      <p>
        Catch nine stars of snow! Tap, drag or use ← →. In gentle play, flakes
        wait for you.
      </p>
      <div
        className="winter-stage"
        role="slider"
        aria-label="Move the basket"
        aria-valuenow={Math.round(x)}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pointer(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons) pointer(e);
        }}
        onKeyDown={(e) => {
          if (
            ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)
          ) {
            e.preventDefault();
            e.stopPropagation();
            slide(
              player.current +
                (e.key === "ArrowLeft" || e.key === "ArrowDown" ? -6 : 6),
            );
          }
        }}
      >
        {playing &&
          flakes.map((f) => (
            <span
              aria-hidden
              key={f.id}
              className="winter-flake"
              style={{ left: f.x + "%", top: f.y + "%" }}
            >
              {["❄", "❅", "❆"][f.id % 3]}
            </span>
          ))}
        <div className="winter-basket" style={{ left: x + "%" }}>
          <span key={score}>{score ? "✧".repeat(Math.min(4, score)) : ""}</span>
        </div>
        <strong role="status">
          {mode === "won" ? "A basket full of snow!" : score + " / 9"}
        </strong>
      </div>
      {!playing && (
        <>
          <button onClick={(e) => start(e, "drift")}>
            {mode === "won" ? "Play again" : "Swirling snow"}
          </button>{" "}
          <button onClick={(e) => start(e, "float")}>Gentle play</button>
        </>
      )}
    </div>
  );
}

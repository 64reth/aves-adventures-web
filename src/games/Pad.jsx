import React from "react";
import "./pad.css";
export default function Pad({ keys, jump = false }) {
  return (
    <div className="play-pad" aria-label="Game controls">
      {Object.entries({
        Left: "←",
        Up: jump ? "Jump" : "↑",
        ...(!jump && { Down: "↓" }),
        Right: "→",
      }).map(([direction, label]) => {
        const key = "Arrow" + direction;
        const release = () => {
          keys.current[key] = false;
        };
        return (
          <button
            key={key}
            aria-label={label === "Jump" ? label : direction}
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              keys.current[key] = true;
            }}
            onPointerUp={release}
            onPointerCancel={release}
            onLostPointerCapture={release}
            onKeyDown={(e) => {
              if (["Enter", " "].includes(e.key)) keys.current[key] = true;
            }}
            onBlur={release}
            onKeyUp={release}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

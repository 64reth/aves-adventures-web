import React, { useEffect, useRef, useState } from "react";
import "./winter.css";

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
export default function Finale({ complete }) {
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
  return (
    <div className="winter-show">
      <div
        key={run}
        className={"winter-stage " + (beat >= 6 ? "lit" : "")}
        aria-hidden
      >
        <svg viewBox="0 0 320 200" width="100%" height="100%">
          <rect x="151" y="125" width="18" height="35" fill="#894132" />
          {[0, 1, 2].map((i) => (
            <g
              key={i}
              transform={
                "translate(160 " +
                (77 - i * 27) +
                ") scale(" +
                (1 - i * 0.18) +
                ")"
              }
            >
              <path d="M0 0L-71 68H71Z" fill="#11483f" />
              <path
                d="M0 0L-71 62L-42 55L-26 62L0 54L25 62L42 55L71 62Z"
                fill="#19826a"
              />
              <path d="M0 0L-34 30L-13 26L0 34L15 26L35 30Z" fill="#e1f8ff" />
              {[-2, -1, 0, 1, 2].map((j) => (
                <circle
                  key={j}
                  className="winter-light"
                  cx={j * 20}
                  cy={50 - j * j * 2}
                  r="4.5"
                  fill={j % 2 ? "#ff6077" : "#ffd869"}
                />
              ))}
            </g>
          ))}
          <path
            className="winter-light"
            d="M160 4L165 15L178 15L168 24L171 36L160 29L149 36L152 24L142 15L155 15Z"
            fill="#fff98e"
          />
          {beat >= 2 && (
            <g transform="translate(201 108)">
              <rect x="4" y="46" width="36" height="12" fill="#44273b" />
              <rect y="25" width="44" height="26" rx="9" fill="#d23040" />
              <rect y="40" width="44" height="6" fill="#44273b" />
              <rect x="19" y="39" width="7" height="8" fill="#ffcd46" />
              <circle cx="22" cy="18" r="19" fill="white" />
              <rect x="7" y="8" width="30" height="15" rx="6" fill="#ffbc97" />
              <path d="M2 8L14 -11H34L43 6L28 1V8Z" fill="#d23040" />
              <path d="M1 8H38" stroke="white" strokeWidth="6" />
              <circle cx="42" cy="6" r="5" fill="white" />
              <path
                d="M12 18q3-6 6 0 M25 18q3-6 6 0 M19 26q3 4 6 0"
                fill="none"
                stroke="#55273e"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
        <div className="winter-ave" />
        {beat >= 1 &&
          ["lola", "adam", "boba", "taco", "pancake", "zara", "bobby"].map(
            (name, i) => (
              <img
                key={name}
                src={"/world/" + name + "-close.webp"}
                alt=""
                style={{
                  left: [1, 13, 25, 53, 65, 77, 88][i] + "%",
                  animationDelay: i * 0.12 + "s",
                }}
              />
            ),
          )}
      </div>
      <p aria-live="polite">{beats[beat][1]}</p>
      {beat === 8 && (
        <button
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

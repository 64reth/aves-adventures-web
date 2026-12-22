import React, { useEffect, useRef } from "react";
export default function Flight({ marks, reduced, fx, arrive }) {
  const done = useRef(arrive);
  done.current = arrive;
  useEffect(() => {
    const end = setTimeout(() => done.current(), reduced ? 2200 : 13000);
    const cues = (
      reduced
        ? []
        : [
            0, 850, 1550, 2100, 2600, 2740, 2880, 3100, 4000, 4950, 5720, 6400,
            7000, 7800, 8350, 8910, 9650, 10400, 11200, 11800,
          ]
    ).map((t) =>
      setTimeout(
        () =>
          fx(
            [2600, 7000, 11200].includes(t)
              ? "bell"
              : t < 2100
                ? "toy"
                : "crystal",
          ),
        t,
      ),
    );
    return () => {
      clearTimeout(end);
      cues.forEach(clearTimeout);
    };
  }, [reduced, fx]);
  return (
    <div className={"airfilm" + (reduced ? " air-still" : "")}>
      <div className="air-sky" />
      <div className="air-town">
        {[0, 1, 2].map((i) => (
          <i key={i} />
        ))}
      </div>
      <div className="air-desk">
        <div className="nick-portrait nick-cheer" />
      </div>
      <div className="air-route">
        {Array.from({ length: 18 }, (_, i) => (
          <span key={i} style={{ "--i": i }}>
            ✦
          </span>
        ))}
        <div className="air-letter">
          <div className="air-note">
            Dear Santa
            <br />
            {marks}
          </div>
          <div className="air-pocket" />
          <div className="air-flap" />
          <b>★</b>
          {[1, -1].map((dir) => (
            <svg
              key={dir}
              viewBox="0 0 90 70"
              style={{
                transform: "scaleX(" + dir + ")",
                left: dir === 1 ? "98%" : "-44%",
              }}
            >
              <path
                fill="ivory"
                stroke="#efb75b"
                strokeWidth="3"
                d="M2 37 Q34 40 84 4 Q88 22 62 35 Q80 33 75 41 Q67 53 46 54 Q57 66 31 66 Q5 66 2 56 Z"
              />
            </svg>
          ))}
        </div>
      </div>
      <strong>
        {reduced ? "Special delivery to Santa" : "North Pole Air Mail"}
      </strong>
      <button className="fest-btn" onClick={arrive}>
        Skip flight
      </button>
    </div>
  );
}

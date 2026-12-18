import React, { useState } from "react";
import "./make.css";

const paint = {
  Cherry: "#cb3851",
  Ocean: "#257cad",
  Honey: "#ed952f",
  Pine: "#178374",
  Grape: "#9866bd",
};
const designs = {
  toy: ["Teddy", "Train", "Robot"],
  stocking: ["Stripes", "Dots", "Diamonds"],
};
const ornaments = [
  "Ruby",
  "Blue",
  "Lights",
  "Ribbon",
  "Tinsel",
  "Cane",
  "Bell",
];
const sweets = ["Gumdrop", "Mint", "Icing", "Snow", "Cane", "Heart"];
const layouts = {
  tree: [
    [50, 11],
    [39, 33],
    [61, 33],
    [29, 55],
    [50, 55],
    [71, 55],
    [19, 77],
    [40, 77],
    [61, 77],
    [82, 77],
  ],
  house: [
    [29, 59],
    [71, 59],
    [30, 26],
    [70, 26],
    [50, 75],
    [27, 66],
    [73, 66],
    [50, 39],
    [20, 29],
    [80, 29],
    [29, 87],
    [71, 87],
  ],
  stocking: [
    [42, 30],
    [63, 30],
    [42, 52],
    [63, 52],
    [22, 74],
    [43, 74],
    [64, 74],
  ],
  Teddy: [
    [50, 29],
    [50, 57],
    [28, 56],
    [72, 56],
    [35, 80],
    [65, 80],
  ],
  Robot: [
    [50, 29],
    [50, 57],
    [25, 56],
    [75, 56],
    [36, 80],
    [64, 80],
  ],
  Train: [
    [30, 44],
    [63, 57],
    [79, 33],
    [23, 75],
    [49, 75],
    [75, 75],
  ],
};
const names = {
  house: [
    "Left wall",
    "Right wall",
    "Left roof",
    "Right roof",
    "Door",
    "Left window",
    "Right window",
  ],
  Train: [
    "Cab",
    "Boiler",
    "Chimney",
    "Back wheel",
    "Middle wheel",
    "Front wheel",
  ],
  toy: ["Head", "Body", "Left arm", "Right arm", "Left foot", "Right foot"],
};
function Bow({ fill = "#ff5372" }) {
  return (
    <path fill={fill} d="M-21 -13L0 -4L21 -13V12L0 4L-21 12Z M-4 -5H4V5H-4Z" />
  );
}
function Candy({ name, colour }) {
  const n = name.toLowerCase();
  if (n === "orange")
    return (
      <>
        <circle r="16" fill="#ff9a24" />
        <path fill="#45c47a" d="M0 -14Q-3 -27 15 -22Q13 -13 0 -14" />
        <circle cx="-6" cy="-5" r="4" fill="#ffe8a6" stroke="none" />
      </>
    );
  if (n === "star")
    return (
      <path
        fill="#ffd849"
        d="M0 -22L7 -8L22 -6L11 5L14 20L0 12L-14 20L-11 5L-22 -6L-7 -8Z"
      />
    );
  if (n === "bow" || n === "ribbon") return <Bow fill={colour} />;
  if (n === "tinsel" || n === "lights")
    return (
      <>
        <path
          d="M-26 -9Q0 18 26 -9"
          fill="none"
          stroke={n === "lights" ? "#483251" : "#ffc449"}
          strokeWidth="6"
        />
        {[-20, -10, 0, 10, 20].map((x, i) => (
          <circle
            key={x}
            cx={x}
            cy={5 - (x * x) / 45}
            r="4"
            fill={["#ff7893", "#fcf487", "#68faff"][i % 3]}
          />
        ))}
      </>
    );
  if (/cane|stick/.test(n))
    return (
      <g transform="rotate(24)">
        {["white", "#dd3347"].map((s, i) => (
          <path
            key={s}
            d="M-10 -7A10 10 0 1 1 10 -7V18"
            stroke={s}
            strokeWidth="9"
            strokeDasharray={i ? "5 6" : undefined}
            fill="none"
          />
        ))}
      </g>
    );
  if (/bell/.test(n))
    return (
      <>
        <circle r="6" cy="12" fill="orange" />
        <path
          fill="#ffc537"
          d="M-18 10L-13 3Q-14 -17 0 -17Q14 -17 13 3L18 10Z"
        />
      </>
    );
  if (n === "heart")
    return (
      <path
        fill="#ff5482"
        d="M0 17Q-30 -3 -14 -14Q-7 -18 0 -10Q7 -18 14 -14Q30 -3 0 17Z"
      />
    );
  if (n === "icing" || n === "snow")
    return (
      <path
        d={
          n === "snow"
            ? "M0 -18V18M-16 -9L16 9M-16 9L16 -9"
            : "M-24 -5Q-12 15 0 -5Q12 15 24 -5"
        }
        fill="none"
        stroke="white"
        strokeWidth="6"
      />
    );
  if (/gift|parcel|present/.test(n))
    return (
      <>
        <rect x="-15" y="-10" width="30" height="26" fill="#ff6383" />
        <path stroke="#ffe88b" strokeWidth="7" d="M0 -11V16M-15 -5H15" />
      </>
    );
  return (
    <>
      <circle
        r="16"
        fill={
          {
            Ruby: "#ff4560",
            Blue: "#53bbff",
            Mint: "#51e5be",
            Gumdrop: "#e363cc",
          }[name] || colour
        }
      />
      {ornaments.includes(name) || sweets.includes(name) ? (
        <circle r="5" cx="-5" cy="-6" fill="white" />
      ) : (
        <text
          textAnchor="middle"
          y="6"
          fill="white"
          stroke="none"
          fontSize="18"
        >
          {name[0]}
        </text>
      )}
    </>
  );
}
function Part({ design, i, colour }) {
  const box = (x, y, w, h, fill = colour, r = 5) => (
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
  );
  if (design === "house") {
    if (i < 2)
      return (
        <g transform={i ? "scale(-1 1)" : undefined}>
          <path fill="#d17b39" d="M-38 68V-44L68 -106V68Z" />
          <path
            stroke="#ffe0a9"
            strokeDasharray="3 11"
            d="M-30 54V-34L57 -85"
            fill="none"
          />
        </g>
      );
    if (i < 4)
      return (
        <g transform={i === 3 ? "scale(-1 1)" : undefined}>
          <path fill="#90422f" d="M-66 21L64 -52V-15L-57 54Z" />
          <path
            fill="#fffbea"
            d="M-70 19L64 -58V-35L40 -22Q30 4 19 -10L-3 3Q-16 27 -26 16L-50 30Q-71 53 -70 19Z"
          />
        </g>
      );
    if (i === 4)
      return (
        <>
          {box(-24, -31, 48, 60, colour, 12)}
          <circle cx="12" r="4" fill="#ffe170" />
        </>
      );
    return (
      <>
        {box(-19, -18, 38, 36, "#ffdd76")}
        <path d="M0 -18V18M-19 0H19" strokeWidth="5" />
      </>
    );
  }
  if (design === "Train") {
    if (!i)
      return (
        <>
          {box(-40, -39, 80, 97)}
          {box(-49, -49, 98, 15, "#cc4152")}
          {box(-23, -24, 46, 42, "#faf6d9")}
        </>
      );
    if (i === 1)
      return (
        <>
          {box(-66, -26, 139, 55)}
          {box(-150, 23, 235, 14, "#f1ac39")}
        </>
      );
    if (i === 2)
      return (
        <>
          {box(-13, -18, 26, 51)}
          {box(-22, -26, 44, 15, "#e43953")}
        </>
      );
    return (
      <>
        <circle r="28" fill={colour} />
        <circle r="13" fill="#ffe390" />
        <circle r="5" fill="#714550" />
      </>
    );
  }
  const bear = design === "Teddy";
  if (!i)
    return (
      <>
        {bear ? (
          [-36, 36].map((x) => (
            <circle key={x} cx={x} cy="-28" r="20" fill={colour} />
          ))
        ) : (
          <path strokeWidth="8" d="M0 -29V-49" />
        )}
        {box(-49, -39, 98, 78, colour, bear ? 37 : 11)}
        {box(-31, -17, 62, 41, "#ffeacf", 18)}
        {[-15, 15].map((x) => (
          <circle key={x} cx={x} cy="-4" r="4" fill="#472236" />
        ))}
        <path d="M-9 8Q0 19 9 8" fill="none" />
      </>
    );
  if (i === 1)
    return (
      <>
        {box(-44, -36, 88, 76, colour, bear ? 34 : 9)}
        {box(-25, -19, 50, 49, "#ffebc4", 16)}
      </>
    );
  return box(-23, -24, 46, 51, colour, bear ? 22 : 6);
}

export default function Make(props) {
  return <Bench key={props.id} {...props} />;
}

function Bench({ id, complete, fx, gifts = [] }) {
  const [design, select] = useState(designs[id]?.[0] || id);
  const [pieces, put] = useState({});
  const [chosen, choose] = useState("");
  const [colour, tint] = useState("Cherry");
  const [done, finish] = useState(false);
  const toy = id === "toy",
    tree = id === "tree",
    sock = id === "stocking",
    house = id === "house";
  const points = layouts[toy ? design : id];
  const labels = names[design] || names[id] || [];
  const missing = labels.map((_, i) => i).filter((i) => !pieces[i]);
  const assembly = missing.length > 0;
  const tray = toy
    ? ["Bow", "Star", "Heart"]
    : tree
      ? ornaments
      : house
        ? sweets
        : ["Orange", ...gifts.filter((g) => g !== "Orange")];
  const active = tray.includes(chosen) ? chosen : tray[0];
  const ink = paint[colour];
  const count = Object.keys(pieces).length;
  const ready =
    !assembly &&
    (toy
      ? pieces.trim
      : tree
        ? pieces[0] && count >= 4
        : sock
          ? count >= 2
          : count >= 9);
  const action = tree
    ? "Switch on"
    : toy
      ? "Wrap it"
      : house
        ? "Light the windows"
        : "Hang it up";
  const hint = assembly
    ? "Tap a + to fit a piece. Pick a colour before each step."
    : toy
      ? "Choose a badge, then tap + to pin it on."
      : tree
        ? "Tap the top for a star. Pick trimmings and fill three branches."
        : house
          ? "Add two treats or icing to the roof or garden."
          : "Pick a gift, then tap two spots. Explore outside for more gifts!";
  function place(i) {
    fx();
    put({
      ...pieces,
      [i]:
        i === "trim"
          ? active
          : labels[i]
            ? colour
            : tree && i === 0
              ? "Star"
              : active,
    });
  }
  function reset(d) {
    select(d);
    put({});
    finish(false);
    choose("");
  }
  const spots =
    toy && !assembly
      ? [...points, design === "Train" ? [61, 56] : [50, 55]]
      : points;
  return (
    <div className="winter-make">
      <div className="wm-scene">
        <svg viewBox="0 0 320 240" aria-hidden="true">
          <rect width="320" height="240" fill="#324471" />
          {Array.from({ length: 42 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 79) % 320}
              cy={(i * i * 13) % 230}
              r={1 + (i % 3)}
              fill="#fffaee"
            />
          ))}
          <path
            d="M0 205Q100 183 200 206Q250 221 320 184V240H0"
            fill="#fff7df"
          />
          <g stroke="#532538" strokeWidth="3" strokeLinejoin="round">
            {tree && (
              <>
                <path fill="#a65c36" d="M143 177H177V226H143Z" />
                {[0, 1, 2].map((i) => (
                  <g
                    key={i}
                    transform={
                      "translate(160 " +
                      (27 + i * 40) +
                      ") scale(" +
                      (0.67 + i * 0.24) +
                      " 1)"
                    }
                  >
                    <path
                      fill={done ? "#159571" : "#146457"}
                      d="M0 0L112 101Q55 116 0 99Q-55 116 -112 101Z"
                    />
                    <path
                      fill="none"
                      stroke={done ? "#fff099" : "#ffb451"}
                      strokeWidth="5"
                      d="M-76 71Q0 100 76 71"
                    />
                  </g>
                ))}
              </>
            )}
            {sock && (
              <>
                <path
                  fill={ink}
                  d="M104 53H238V174Q238 218 201 218H62Q14 218 14 181Q14 144 62 144H104Z"
                />
                {design === "Diamonds"
                  ? Array.from({ length: 15 }, (_, i) => (
                      <path
                        key={i}
                        transform={
                          "translate(" +
                          (128 + 42 * (i % 3)) +
                          " " +
                          (72 + 29 * Math.floor(i / 3)) +
                          ")"
                        }
                        d="M0 -13L16 0L0 13L-16 0Z"
                        fill="#fff5cf"
                        opacity=".55"
                        stroke="none"
                      />
                    ))
                  : Array.from({ length: 5 }, (_, i) => (
                      <path
                        key={i}
                        d={"M110 " + (70 + 29 * i) + "h120"}
                        stroke="#fff5cf"
                        strokeWidth={design === "Dots" ? 9 : 5}
                        strokeDasharray={design === "Dots" ? "9 16" : "none"}
                        opacity=".6"
                      />
                    ))}
                <rect
                  x="90"
                  y="18"
                  rx="14"
                  width="161"
                  height="41"
                  fill="#fff4ca"
                />
                <g transform="translate(168 38)">
                  <Bow fill={ink} />
                </g>
              </>
            )}
            {points.map(
              ([x, y], i) =>
                pieces[i] && (
                  <g
                    key={i + pieces[i]}
                    transform={"translate(" + x * 3.2 + " " + y * 2.4 + ")"}
                  >
                    <g className={done ? "wm-glow" : "wm-drop"}>
                      {labels[i] ? (
                        <Part design={design} i={i} colour={paint[pieces[i]]} />
                      ) : (
                        <Candy name={pieces[i]} colour={ink} />
                      )}
                    </g>
                  </g>
                ),
            )}
            {pieces.trim && (
              <g
                transform={
                  design === "Train"
                    ? "translate(195 134)"
                    : "translate(160 132)"
                }
              >
                <Candy name={pieces.trim} colour={ink} />
              </g>
            )}
            {toy && done && (
              <g className="wm-drop">
                {/* translucent wrapping */}
                <rect
                  x="20"
                  y="10"
                  width="280"
                  height="218"
                  fill="#ffffff39"
                  rx="14"
                  stroke="#fff"
                />
                <path d="M20 197H300" stroke="#ce2449" strokeWidth="20" />
                <g transform="translate(160 197) scale(1.5)">
                  <Bow fill="#ffdc56" />
                </g>
              </g>
            )}
          </g>
        </svg>
        {!done &&
          spots.map(([x, y], i) => {
            if (
              assembly &&
              (!labels[i] || pieces[i] || (house && missing[0] < 2 && i >= 2))
            )
              return null;
            if (!assembly && labels[i]) return null;
            const slot = toy && !assembly ? "trim" : i;
            return (
              <button
                key={i}
                className="wm-hit"
                style={{ left: x + "%", top: y + "%" }}
                aria-label={
                  labels[i] ||
                  (tree && !i ? "Star" : active) + " at spot " + (i + 1)
                }
                onClick={() => place(slot)}
              >
                {pieces[slot] ? "" : "+"}
              </button>
            );
          })}
      </div>
      <div className="wm-tools">
        <div role="status">
          {done
            ? "Ready for the celebration!"
            : ready
              ? "Lovely! Keep creating or finish below."
              : hint}
        </div>
        {!done && (
          <>
            {designs[id] && (
              <div>
                {designs[id].map((d) => (
                  <button
                    key={d}
                    aria-pressed={design === d}
                    onClick={() => d !== design && reset(d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
            <div>
              {Object.entries(paint).map(([c, v]) => (
                <button
                  key={c}
                  aria-label={c}
                  title={c}
                  aria-pressed={c === colour}
                  onClick={() => tint(c)}
                >
                  <span style={{ background: v }} />
                </button>
              ))}
            </div>
            {assembly ? (
              <b>{missing.map((i) => labels[i]).join(" · ")}</b>
            ) : (
              <div>
                {tray.map((t) => (
                  <button
                    key={t}
                    aria-pressed={active === t}
                    onClick={() => choose(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <div>
          {!done && (
            <button
              disabled={!ready}
              className="wm-finish"
              onClick={() => {
                finish(true);
                fx();
                complete({ design, pieces, colour });
              }}
            >
              {action}
            </button>
          )}
          {done && (
            <button onClick={() => finish(false)}>Keep decorating</button>
          )}
          <button onClick={() => reset(design)}>
            {done ? "Make another" : "Reset"}
          </button>
        </div>
      </div>
    </div>
  );
}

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
  stocking: ["Berry", "Holly", "Plum"],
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
    [50, 15],
    [39, 33],
    [61, 33],
    [29, 55],
    [50, 55],
    [71, 55],
    [23, 77],
    [40, 77],
    [61, 77],
    [77, 77],
  ],
  house: [
    [34, 62],
    [66, 62],
    [31, 27],
    [69, 27],
    [50, 75],
    [27, 66],
    [73, 66],
    [50, 39],
    [29, 36],
    [71, 36],
    [29, 87],
    [71, 87],
  ],
  stocking: [
    [50, 35],
    [64, 35],
    [50, 55],
    [64, 55],
    [33, 77],
    [48, 74],
    [64, 74],
  ],
  Teddy: [
    [50, 29],
    [50, 57],
    [34, 56],
    [66, 56],
    [39, 73],
    [61, 73],
  ],
  Robot: [
    [50, 29],
    [50, 57],
    [32, 56],
    [68, 56],
    [39, 73],
    [61, 73],
  ],
  Train: [
    [30, 49],
    [63, 57],
    [74, 41],
    [25, 72],
    [49, 72],
    [73, 72],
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
const atlas = "/world/winter/crafts.webp";
const icons = {
  Star: 6,
  Ruby: 7,
  Blue: 8,
  Lights: 9,
  Ribbon: 10,
  Tinsel: 11,
  Cane: 12,
  "Candy cane": 12,
  Bell: 13,
  Orange: 14,
  Gumdrop: 15,
  Mint: 16,
  Icing: 17,
  Snow: 18,
  Heart: 19,
  Bow: 35,
};
const hues = { Cherry: 0, Ocean: 208, Honey: 30, Pine: 125, Grape: 284 };
function Sprite({ tile, x = 0, y = 0, w, h = w, half, tint, flip }) {
  const left = (tile % 6) * 160 + (half === "right" ? 80 : 0);
  const top = Math.floor(tile / 6) * 160;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}
      style={{ filter: tint ? "hue-rotate(" + hues[tint] + "deg)" : undefined }}
    >
      <svg
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        viewBox={`${left} ${top} ${half ? 80 : 160} 160`}
        preserveAspectRatio="none"
        overflow="hidden"
      >
        <image width="960" height="960" href={atlas} />
      </svg>
    </g>
  );
}
function Piece({ design, i, name, colour }) {
  if (design === "house") {
    if (i < 2) return <Sprite tile={4} w={128} h={152} y={-4} tint={name} />;
    if (i < 4)
      return (
        <Sprite
          tile={5}
          w={122}
          h={144}
          y={12}
          half={i === 2 ? "left" : "right"}
          tint={name}
        />
      );
    if (i < 7)
      return (
        <Sprite
          tile={i === 4 ? 20 : 21}
          w={49}
          h={i === 4 ? 70 : 49}
          tint={name}
        />
      );
  }
  const model = {
    Teddy: [
      [23, 119, 105],
      [24, 98, 96],
      [25, 52, 75],
      [25, 52, 75],
      [26, 61, 60],
      [26, 61, 60],
    ],
    Robot: [
      [27, 110, 107],
      [28, 98, 88],
      [29, 52, 80],
      [29, 52, 80],
      [30, 64, 60],
      [30, 64, 60],
    ],
    Train: [
      [31, 112, 114],
      [32, 144, 69],
      [33, 54, 69],
      [34, 62, 62],
      [34, 62, 62],
      [34, 62, 62],
    ],
  }[design];
  if (model) {
    const [tile, w, h] = model[i];
    return (
      <Sprite
        tile={tile}
        w={w}
        h={h}
        flip={design !== "Train" && (i === 3 || i === 5)}
        tint={name}
      />
    );
  }
  const garland = ["Icing", "Lights", "Tinsel"].includes(name);
  return (
    <Sprite
      tile={icons[name]}
      w={garland ? 82 : 39}
      h={garland ? 46 : 39}
      tint={name === "Ribbon" ? colour : undefined}
    />
  );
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
    ? "Choose a tint and tap + to fit a piece."
    : toy
      ? "Choose a badge, then tap + to pin it on."
      : tree
        ? "Tap the top for a star. Pick trimmings and fill three branches."
        : house
          ? "Add two treats or icing to the roof or garden."
          : "Pick a gift, then tap two spots. Explore outside for more gifts!";
  function place(i) {
    fx(id);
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
          {tree && <Sprite tile={0} x={160} y={126} w={255} h={217} />}
          {sock && (
            <Sprite
              tile={1 + designs.stocking.indexOf(design)}
              x={160}
              y={121}
              w={217}
              h={227}
              tint={colour}
            />
          )}
          {assembly &&
            points.map(
              ([x, y], i) =>
                !pieces[i] && (
                  <g
                    key={i}
                    opacity=".28"
                    transform={`translate(${x * 3.2} ${y * 2.4})`}
                  >
                    <Piece design={design} i={i} name={colour} />
                  </g>
                ),
            )}
          {(toy && design !== "Train"
            ? [2, 3, 1, 4, 5, 0]
            : points.map((_, i) => i)
          ).map((i) => {
            const [x, y] = points[i];
            return (
              pieces[i] && (
                <g
                  key={i + pieces[i]}
                  transform={`translate(${x * 3.2} ${y * 2.4})`}
                >
                  <g className={done ? "wm-glow" : "wm-drop"}>
                    <Piece
                      design={design}
                      i={i}
                      name={pieces[i]}
                      colour={colour}
                    />
                  </g>
                </g>
              )
            );
          })}
          {pieces.trim && (
            <Sprite
              tile={icons[pieces.trim]}
              x={design === "Train" ? 195 : 160}
              y={134}
              w={39}
              tint={colour}
            />
          )}
          {toy && done && (
            <g className="wm-drop">
              <Sprite
                tile={22}
                x={design === "Train" ? 163 : 250}
                y={design === "Train" ? 87 : 179}
                w={design === "Train" ? 62 : 82}
              />
            </g>
          )}
          {tree && done && (
            <g className="wm-glow">
              <Sprite tile={9} x={160} y={104} w={125} h={74} />
              <Sprite tile={9} x={160} y={156} w={190} h={94} />
            </g>
          )}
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
              {(!tree || active === "Ribbon") &&
                Object.entries(paint).map(([c, v]) => (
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
                    <svg
                      width="21"
                      height="21"
                      viewBox="-20 -20 40 40"
                      aria-hidden="true"
                    >
                      <Sprite tile={icons[t]} w={40} />
                    </svg>{" "}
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
                fx("bell");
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

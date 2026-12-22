import { plazaItems } from "../plaza";
import { plazaOrigin, laneOrigin, worldHeight } from "../village";
import { drawCast } from "../cast";

// Insets follow the irregular transparent gutters in the painted atlas.
export const winterSprites = {
  workshop: [1, 0, 413, 406],
  centre: [426, 0, 391, 406],
  food: [833, 0, 419, 406],
  crafts: [2, 423, 406, 394],
  arch: [415, 414, 420, 409],
  stage: [844, 410, 407, 412],
  passport: [2, 824, 409, 423],
  garden: [420, 843, 405, 402],
  lamp: [860, 831, 371, 416],
};
const art = {};
const pending = new Set();
// Decode outside the walking loop. Retry transient failures without holding up
// the player or replacing an active pack with a late response.
async function preload(id, file) {
  if (art[id] || pending.has(id)) return;
  pending.add(id);
  try {
    for (const delay of [0, 450, 1800]) {
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
      const img = new Image();
      img.src = "/world/" + file;
      try {
        await img.decode();
        art[id] = img;
        return;
      } catch {
        /* new image on retry */
      }
    }
    console.warn("Could not decode seasonal art", file);
  } finally {
    pending.delete(id);
  }
}
const load = () => {
  for (const [id, file] of Object.entries({
    atlas: "winter/village.webp",
    props: "winter/crafts.webp",
    board: "board.png",
    clues: "winter/clues.webp",
    santa: "winter/santa.webp",
  })) {
    preload(id, file);
  }
};
const pads = [
  [384, 251, 139, 76],
  [136, 179, 124, 64],
  [626, 179, 124, 64],
  [93, 428, 65, 43],
  [665, 428, 75, 41],
  [522, 404, 67, 34],
  [385, 552, 129, 50],
  [387, 40, 105, 42],
];
const scenery = [
  ["arch", 70, 333, 134],
  ["lamp", 700, 330, 92],
  ["lamp", 267, 154, 73],
  ["lamp", 500, 154, 73],
  ["lamp", 296, 307, 47],
  ["lamp", 472, 307, 47],
  ["lamp", 81, 551, 108],
  ["lamp", 674, 554, 100],
  ["lamp", 266, 570, 74],
  ["lamp", 510, 570, 74],
  ["lamp", 60, 51, 93],
  ["lamp", 709, 45, 104],
  ["lamp", 212, 27, 70],
  ["lamp", 570, 28, 78],
].map(([prop, x, y, size], i) => ({
  prop,
  x: x + plazaOrigin,
  y,
  size,
  flip: i % 2 === 1,
}));
function halo(c, x, y, rx, ry, tint) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  glow.addColorStop(0, tint);
  glow.addColorStop(1, tint.slice(0, 7) + "00");
  c.fillStyle = glow;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
// Paint the snowy blue-hour floor, masonry and reflected light once per scene.
function ground(c) {
  c.save();
  c.translate(plazaOrigin, 0);
  c.beginPath();
  c.rect(0, 0, laneOrigin, worldHeight);
  c.clip();
  const grad = c.createLinearGradient(0, 0, 768, 0);
  for (const [p, tint] of [
    [0, "#414978"],
    [0.06, "#424b8c"],
    [0.14, "#5466aa"],
    [0.5, "#899fdb"],
    [0.86, "#5466aa"],
    [0.94, "#424b8c"],
    [1, "#414978"],
  ])
    grad.addColorStop(p, tint);
  c.fillStyle = grad;
  c.fillRect(0, 0, 768, 624);
  let seed = 577;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < 9000; i++) {
    const x = Math.floor(rand() * 768),
      y = Math.floor(rand() * 624);
    c.fillStyle = i % 2 ? "#defaff4a" : "#47478624";
    c.fillRect(x, y, rand() * 5 + 1, 2);
  }
  const road = new Path2D(
    "M-2 330 H681 M384 -1 V626 M136 171 Q143 254 384 315 Q633 257 630 171 M385 330 Q287 425 99 435 M385 330 Q495 418 667 435 M384 343 Q401 493 204 538 M384 343 Q373 493 570 538",
  );
  const stone = document.createElement("canvas");
  stone.width = 96;
  stone.height = 48;
  const tile = stone.getContext("2d");
  tile.fillStyle = "#5a639c";
  tile.fillRect(0, 0, 96, 48);
  for (let i = 0; i < 6; i++)
    for (let j = -1; j < 7; j++) {
      const x = j * 16 + (i % 2) * 8,
        y = i * 8;
      tile.fillStyle = ["#8891c8", "#777fb4", "#8383b1", "#8184bc"][
        Math.floor(rand() * 4)
      ];
      tile.fillRect(x, y, 15, 7);
      tile.fillStyle = "#b8c3eb";
      tile.fillRect(x + 1, y, 12, 1);
      tile.fillStyle = "#bec2ef60";
      tile.fillRect(x + 4, y + 3, 3, 1);
    }
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const [w, color] of [
    [88, "#b7d7ff"],
    [83, "#f3f9ff"],
    [74, "#5d699b"],
    [72, "#a6b3de"],
    [63, c.createPattern(stone, "repeat")],
  ]) {
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke(road);
  }
  for (const [x, y, rx, ry] of pads) {
    halo(c, x, y, rx * 1.45, ry * 1.4, "#3c377ace");
    halo(c, x, y + 8, rx * 1.18, ry * 1.11, "#f2f8ffcb");
    halo(c, x, y + 10, rx * 0.91, ry * 0.67, "#f4f7fff4");
    halo(c, x, y + 18, rx * 1.3, ry * 1.5, "#ffbd75dc");
    halo(c, x, y - 10, rx, ry * 0.7, "#4d3b87d9");
  }
  for (const { x, y, size, prop } of scenery) {
    halo(c, x - plazaOrigin, y, size * 0.86, size * 0.35, "#434084bc");
    halo(
      c,
      x - plazaOrigin,
      y + 6,
      size * 0.7,
      size * 0.45,
      prop === "arch" ? "#ffc571eb" : "#ffbf79cb",
    );
  }
  for (let i = 0; i < 34; i++) {
    const a = (i * Math.PI) / 17;
    halo(
      c,
      384 + Math.cos(a) * 106,
      253 + Math.sin(a) * 56,
      15,
      11,
      "#ffe47794",
    );
    c.fillStyle = "#fffdab";
    c.fillRect(382 + Math.cos(a) * 106, 251 + Math.sin(a) * 56, 4, 4);
  }
  c.restore();
}
const sizes = {
  workshop: 193,
  centre: 208,
  food: 191,
  crafts: 135,
  stage: 166,
  passport: 107,
  trail: 93,
  garden: 96,
  board: 69,
};
const lamps = {
  centre: [
    [0.5, 0.12],
    [0.38, 0.39],
    [0.56, 0.48],
    [0.7, 0.57],
    [0.3, 0.67],
    [0.52, 0.73],
  ],
  food: [
    [0.36, 0.75],
    [0.69, 0.71],
    [0.21, 0.68],
  ],
  workshop: [
    [0.48, 0.48],
    [0.22, 0.76],
    [0.76, 0.76],
  ],
  stage: [
    [0.12, 0.54],
    [0.88, 0.54],
    [0.5, 0.3],
  ],
  passport: [
    [0.21, 0.75],
    [0.52, 0.24],
    [0.79, 0.75],
  ],
  crafts: [
    [0.09, 0.54],
    [0.91, 0.54],
    [0.71, 0.73],
  ],
  lamp: [[0.44, 0.28]],
  arch: [
    [0.52, 0.16],
    [0.15, 0.56],
    [0.86, 0.56],
  ],
};
function sparkle(c, x, y, t, index) {
  const k = Math.sin(t * 2.6 + index * 5);
  if (k < 0) return;
  halo(c, x, y, 12, 12, "#ffcf6b84");
  c.fillStyle = "#fff5ce";
  const r = 1 + Math.round(k ** 5 * 4);
  c.fillRect(x - r, y, r * 2 + 1, 1);
  c.fillRect(x, y - r, 1, r * 2 + 1);
}
function ornament(c, i, x, y, w) {
  if (!art.props) return;
  const s = art.props.width / 6;
  c.drawImage(
    art.props,
    (i % 6) * s,
    Math.floor(i / 6) * s,
    s,
    s,
    x - w / 2,
    y - w / 2,
    w,
    w,
  );
}
const baubles = {
  Ruby: 7,
  Blue: 8,
  Lights: 9,
  Ribbon: 10,
  Tinsel: 11,
  Cane: 12,
  Bell: 13,
};
const slots = [
  [0.5, 0.12],
  [0.41, 0.38],
  [0.57, 0.38],
  [0.32, 0.52],
  [0.5, 0.52],
  [0.67, 0.52],
  [0.23, 0.7],
  [0.42, 0.7],
  [0.59, 0.7],
  [0.76, 0.7],
];
function draw(c, o, t, season, ave) {
  const id = o.station || o.prop;
  const key = id === "trail" ? "lamp" : id === "grotto" ? "passport" : id;
  const size = o.size || sizes[key] || 36;
  const { x, y } = o;
  const gift = id.startsWith("gift-");
  const box = winterSprites[key];
  const h = box ? Math.round((size * box[3]) / box[2]) : size;
  c.save();
  c.translate(x, y + 6);
  if (ave.y < y && ave.y > y - h && Math.abs(ave.x - x) < size / 2 + 9)
    c.globalAlpha = 0.38;
  if (o.flip) c.scale(-1, 1);
  c.translate(-Math.round(size / 2), -h);
  if (o.clue != null) {
    const lift = Math.round(Math.sin(t * 2 + x) * 2);
    const image = art.clues;
    if (image) {
      const w = image.width / 2,
        h = image.height / 2;
      halo(c, 18, 18, 30, 30, "#ffef98f2");
      c.drawImage(
        image,
        (o.clue % 2) * w,
        Math.floor(o.clue / 2) * h,
        w,
        h,
        -3,
        -2 + lift,
        42,
        35,
      );
      sparkle(c, 31, 5, t, x);
    }
  } else if (gift) {
    const lift = Math.round(Math.sin(t * 2 + x) * 2);
    halo(c, 18, 22, 37, 31, "#ffe177c4");
    ornament(c, 22, 18, 15 + lift, 36);
    sparkle(c, 30, 2, t, x);
  } else if (id === "board") {
    if (art.board) c.drawImage(art.board, 0, 0, size, h);
    ornament(c, 6, 34, 40, 21);
  } else if (box && art.atlas) {
    c.imageSmoothingEnabled = true;
    c.drawImage(art.atlas, ...box, 0, 0, size, h);
    c.imageSmoothingEnabled = false;
    for (const [i, [a, b]] of (lamps[key] || []).entries()) {
      const px = Math.round(a * size),
        py = Math.round(b * h);
      halo(c, px, py, size * 0.17, h * 0.17, "#ffbd467c");
      sparkle(c, px, py, t, i + x);
    }
    if (id === "grotto") {
      if (season.unlocked) {
        halo(c, size / 2, h - 21, 49, 49, "#ffdf61ed");
        for (let i = 0; i < 9; i++)
          sparkle(
            c,
            Math.round(size / 2 + Math.sin(i * 2.7) * 17),
            Math.round(h - 14 - i * 4),
            t,
            i,
          );
      } else {
        const shades = {
          b: "#452642",
          g: "#ffbb34",
          s: "#c67c23",
          w: "#fff7c7",
        };
        [
          "...bbbbb...",
          "..bwwgggb..",
          ".bwgbbbgsb.",
          ".bgb...bgb.",
          ".bgb...bgb.",
          "bbbbbbbbbbb",
          "bwwwwggggsb",
          "bwggbbbggsb",
          "bgggbbbggsb",
          "bggggbgggsb",
          "bgggbbbggsb",
          "bsssssssssb",
          ".bbbbbbbbb.",
        ].forEach((line, j) => {
          for (let i = 0; i < line.length; i++) {
            const tint = shades[line[i]];
            if (!tint) continue;
            c.fillStyle = tint;
            c.fillRect(Math.floor(size / 2) - 11 + i * 2, h - 34 + j * 2, 2, 2);
          }
        });
      }
    }
    if (key === "centre") {
      for (const [i, [a, b]] of slots.entries()) {
        const piece = season?.tree?.pieces?.[i];
        if (piece)
          ornament(
            c,
            baubles[piece] ?? 6,
            Math.round(size * a),
            Math.round(h * b),
            i ? 16 : 26,
          );
      }
    }
    if (key === "workshop" || key === "food") {
      for (let i = 0; i < 5; i++) {
        const f = (t * 0.28 + i * 0.2) % 1;
        halo(
          c,
          (key === "food" ? 0.85 : 0.78) * size +
            f * 20 +
            5 * Math.sin(t + f * 4),
          0.09 * h - f * 48,
          7 + f * 11,
          8 + f * 10,
          "#e8e4ff" +
            Math.floor(96 * (1 - f))
              .toString(16)
              .padStart(2, "0"),
        );
      }
    }
    if (id === "stage" && season?.found && art.santa) {
      const sw = art.santa.width / 3,
        sh = art.santa.height / 2;
      c.drawImage(
        art.santa,
        sw * (t % 4 > 3 ? 1 : 0),
        0,
        sw,
        sh,
        40,
        49,
        86,
        86,
      );
    }
  }
  c.restore();
  if (o.actor) {
    const dir = ["food", "crafts", "centre"].includes(id) ? -1 : 1;
    drawCast(
      c,
      {
        id: o.actor,
        x: x + dir * (o.w + 5),
        y: y + 4,
        working: true,
        phase: x % 5,
      },
      t,
    );
  }
}
function flakes(c, dx, dy, t) {
  for (let i = 0; i < 153; i++) {
    const x =
      dx +
      plazaOrigin +
      Math.round(16 + ((i * 113) % 736) + Math.sin(t * 0.8 + i) * 14);
    const y = dy + Math.floor((i * 81 + t * (13 + (i % 7) * 4)) % worldHeight);
    c.fillStyle = i % 3 ? "#effaffc9" : "#effaff79";
    c.fillRect(x, y, 1 + (i % 3), 1 + (i % 3));
    if (i % 23 === 0) {
      c.fillRect(x - 2, y + 1, 7, 1);
      c.fillRect(x + 1, y - 2, 1, 7);
    }
  }
}
// A miniature knit pattern that fits Ave’s original 48px poses.
const knit = [
  "..bb............bb..",
  ".brrrbbbbbbbbbbrrrb.",
  ".brgggrrrrrrrrgggrb.",
  "..brrrrggggggrrrbb..",
  "...bbbbrrrrrrbbrrb..",
  ".......bbbbbb..bggb.",
  "...............brrb.",
  "................brrb",
  "................bggb",
  "................brrb",
  "................b.b.",
];
function outfit(c, x, y, row) {
  c.save();
  c.translate(x, y - 3);
  if (row === 2) c.scale(-1, 1);
  for (const [index, tint] of Object.entries({
    b: "#71203d",
    r: "#d52a44",
    g: "#ffd589",
  })) {
    c.fillStyle = tint;
    for (let j = 0; j < knit.length; j++)
      for (let i = 0; i < knit[j].length; i++)
        if (knit[j][i] === index) c.fillRect(i - 10, j, 1, 1);
  }
  c.restore();
}

const stations = [
  ...[
    [285, 380, "Bell"],
    [204, 229, "Mitten"],
    [461, 395, "Boots"],
  ].map(([x, y, label], clue) => ({
    x,
    y,
    label,
    clue,
    station: "clue-" + clue,
    to: "station:clue-" + clue,
    district: "/plaza",
    w: 0,
    h: 0,
    rise: 36,
  })),
  ...plazaItems.map((s) =>
    s.station === "passport"
      ? {
          ...s,
          station: "grotto",
          to: "station:grotto",
          label: "Santa’s Grotto",
          pinOffset: 16,
        }
      : s,
  ),
];
function boundary(c, x, y, sprites) {
  if (!art.atlas || !art.props) return false;
  c.drawImage(sprites.hedge, x - 32, y - 23, 64, 32);
  const size = 39 + Math.round(6 * Math.sin((x + y) * 0.25));
  // Use a whole fir silhouette, then a snow-laden lower branch and lights.
  c.drawImage(art.props, 0, 0, 160, 160, x - 20, y - size + 6, 40, size);
  c.drawImage(art.atlas, 1100, 1140, 116, 78, x - 22, y - 18, 44, 29);
  if ((x + y) % 3 === 0) halo(c, x, y - 12, 15, 12, "#ffcf6484");
  return true;
}
export const winterScene = {
  ground,
  draw,
  weather: flakes,
  scenery,
  load,
  outfit,
  stations,
  hidden: (s, theme) => s.clue != null && theme?.clues?.includes(s.clue),
  gate: draw,
  boundary,
  mapArt: "url(/world/winter/village.webp) center / 300% 300% no-repeat",
  edgeColour: "#28376e",
  forestFilter: "hue-rotate(85deg) saturate(0.58) brightness(0.68)",
  veil: "#485ca56b",
};

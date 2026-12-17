// All rooms share the shop's projected 2:1 diamond. Wall mounts, freestanding
// furniture and working surfaces are separate from the walkable ground.
import { ellipse } from "./scenery";
export const themes = {
  bakery: [
    "#52263f",
    "#9b4255",
    "#ff9a86",
    "#ffe1ae",
    "#f9be85",
    "#fff3d4",
    "#d95268",
  ],
  lab: [
    "#191d42",
    "#3c4178",
    "#60cddd",
    "#96f7e6",
    "#566698",
    "#7589b9",
    "#344372",
  ],
  cafe: [
    "#253247",
    "#33696c",
    "#74cbb0",
    "#ffe6ad",
    "#d89162",
    "#efab78",
    "#378680",
  ],
  studio: [
    "#462841",
    "#7b3d52",
    "#d68676",
    "#ffdfa9",
    "#e9ac71",
    "#ffce86",
    "#93465e",
  ],
  post: [
    "#193651",
    "#37668a",
    "#e26e68",
    "#ffe6ae",
    "#efb085",
    "#ffce96",
    "#2d7093",
  ],
};
const gold = "#ffdc85";
function path(c, points, col) {
  c.fillStyle = col;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
  c.fill();
}
function box(c, x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
export function foundation(id) {
  const [deep, trim, accent, pale, a, b, rug] = themes[id];
  const lab = id === "lab",
    cafe = id === "cafe";
  const tile = document.createElement("canvas");
  tile.width = 1500;
  tile.height = 1100;
  const c = tile.getContext("2d");
  c.translate(350, 300);
  box(c, -350, -300, 1500, 1100, deep);
  for (let y = -300; y < 810; y += 24)
    for (let x = -360; x < 1160; x += 48) {
      let u = x + (y % 48 ? 24 : 0);
      path(
        c,
        [
          [u - 22, y],
          [u, y - 11],
          [u + 22, y],
          [u, y + 11],
        ],
        trim + "65",
      );
      box(c, u - 1, y - 1, 2, 2, accent + "99");
    }
  // Raised rim, parquet, tile inlays and rugs.
  for (const [y, col] of [
    [278, "#311932"],
    [275, trim],
    [268, accent],
    [265, deep],
  ]) {
    path(
      c,
      [
        [44, y],
        [400, y - 178],
        [756, y],
        [400, y + 178],
      ],
      col,
    );
  }
  c.save();
  c.translate(400, 265);
  c.transform(1, 0.5, -1, 0.5, 0, 0);
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 16; j++) {
      const x = i * 22 - 176,
        y = j * 22 - 176;
      box(c, x, y, 22, 22, (i + j) % 2 ? a : b);
      box(c, x, y, 22, 1, "#fff9dd77");
      box(c, x, y, 1, 22, "#fff9dd77");
      if (lab || id === "bakery") {
        box(c, x + 1, y + 1, 20, 20, "#ffffff11");
        box(c, x - 2, y - 2, 4, 4, trim);
        box(c, x - 1, y - 1, 2, 2, pale);
      } else {
        for (let k = 5; k < 22; k += 6) box(c, x, y + k, 22, 1, "#78372822");
        box(c, x + 4, y + 7, 12, 1, "#ffe4aa77");
      }
    }
  if (id === "post" || id === "studio") {
    for (const [d, col] of [
      [89, deep],
      [86, gold],
      [83, rug],
      [76, pale],
      [74, rug],
    ])
      box(c, -d + 20, -d + 20, d * 2, d * 2, col);
  }
  c.restore();
  if (id !== "post" && id !== "studio") {
    const radius = lab ? 156 : cafe ? 123 : 147;
    for (const [d, col] of [
      [0, trim],
      [3, gold],
      [6, rug],
      [15, pale],
      [17, rug],
      [32, accent + "50"],
    ])
      ellipse(c, 400, 299, radius - d, (radius - d) / 2, col);
    for (let i = 0; i < 36; i++) {
      const angle = (i * Math.PI) / 18,
        x = 400 + Math.cos(angle) * (radius - 11),
        y = 299 + Math.sin(angle) * (radius - 11) * 0.5;
      ellipse(c, x, y, 3, 1.8, pale);
    }
    if (lab)
      for (let i = 0; i < 3; i++) {
        c.save();
        c.translate(400, 299);
        c.scale(1, 0.5);
        c.rotate((i * Math.PI) / 3);
        c.strokeStyle = accent + "99";
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(0, 0, 89, 31, 0, 0, Math.PI * 2);
        c.stroke();
        ellipse(c, 89, 0, 6, 6, pale);
        c.restore();
      }
    if (cafe)
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        ellipse(c, 400 + Math.cos(a) * 88, 299 + Math.sin(a) * 44, 6, 3, pale);
      }
  }
  for (const side of [-1, 1]) {
    c.save();
    c.transform(side, 0.5, 0, 1, 400, 90);
    box(c, 0, -135, 352, 137, trim);
    box(c, 0, -124, 352, 118, lab ? "#35436a" : pale);
    for (let x = 0; x < 352; x += 11) {
      box(c, x, -125, 5, 105, lab ? "#435383" : accent + "52");
      for (let y = -105; y < -29; y += 24) {
        const h = y + (x % 22 ? 0 : 9);
        box(c, x + 2, h, 3, 5, accent + "9a");
        box(c, x + 1, h + 1, 5, 2, accent + "9a");
      }
      box(c, x, -32, 10, 29, trim);
      box(c, x + 1, -30, 2, 27, accent);
    }
    for (const [y, h, col] of [
      [-139, 6, deep],
      [-134, 7, accent],
      [-132, 2, pale],
      [-126, 4, trim],
      [-37, 5, trim],
      [-36, 2, gold],
      [-8, 8, deep],
      [-8, 3, accent],
    ])
      box(c, 0, y, 352, h, col);
    for (let x = 0; x <= 352; x += 88) {
      box(c, x - 6, -143, 13, 145, deep);
      box(c, x - 4, -142, 9, 141, trim);
      box(c, x - 3, -142, 2, 141, accent);
      for (const y of [-144, -132, -37, -12]) {
        box(c, x - 8, y, 17, 7, trim);
        box(c, x - 7, y, 15, 3, gold);
      }
      if (x < 352)
        for (let n = 0; n < 11; n++) {
          const f = x + n * 8 + 4,
            g = -123 + Math.round(Math.sin((n * Math.PI) / 10) * 16);
          box(c, f, g, 8, 2, deep);
          if (n % 2) {
            ellipse(c, f + 4, g + 3, 3, 4, gold);
            ellipse(c, f + 4, g + 3, 2, 3, "#fffbe2");
          }
        }
    }
    c.restore();
  }
  return tile;
}

// Individual pieces are anchored by the bottom centre of the art. The next
// two values are the horizontal and vertical radii of its footprint.
export function plan(id) {
  const wall = (left, right) =>
    [
      ...left.map((n, i) => [n, 344 - i * 92, 151 + i * 46]),
      ...right.map((n, i) => [n, 456 + i * 92, 151 + i * 46]),
    ].map(([n, x, y]) => [
      n,
      x,
      y,
      44,
      21,
      n === "sunrise" || n === "sunset" ? 91 : 111,
    ]);
  const fittings = {
    bakery: [
      ...wall(["oven", "sunrise", "left"], ["bread", "sunset", "pastry"]),
      ["mixer", 219, 257, 30, 16, 72],
      ["cakecase", 312, 256, 55, 19, 117],
      ["chair", 586, 302, 36, 17, 79],
      ["tea", 545, 331, 23, 12, 52],
    ],
    lab: [
      ...wall(["reactor", "sunrise", "scope"], ["monitor", "sunset", "right"]),
      ["flasks", 209, 258, 33, 15, 78],
      ["console", 312, 253, 54, 20, 117],
      ["scope", 602, 289, 33, 17, 86],
      ["flasks", 478, 358, 36, 16, 82],
    ],
    cafe: [
      ...wall(["brewer", "sunrise", "left"], ["teas", "sunset", "teas"]),
      ["table", 205, 269, 33, 17, 78],
      ["teacounter", 308, 250, 52, 19, 114],
      ["booth", 591, 289, 46, 21, 108],
      ["table", 513, 326, 31, 17, 74],
      ["table", 317, 359, 33, 15, 74],
    ],
    studio: [
      ...wall(["left", "sunrise", "left"], ["right", "sunset", "right"]),
      ["chair", 219, 256, 36, 17, 80],
      ["tea", 263, 288, 24, 13, 48],
      ["desk", 315, 255, 48, 17, 94],
      ["easel", 589, 285, 36, 20, 79],
      ["display", 508, 349, 32, 16, 69],
    ],
    post: [
      ...wall(["mail", "sunrise", "mail"], ["parcels", "sunset", "parcels"]),
      ["post", 199, 273, 29, 16, 69],
      ["stamp", 311, 253, 52, 20, 118],
      ["till", 590, 294, 47, 20, 100],
      ["bench", 299, 343, 42, 16, 100],
    ],
  }[id];
  return [
    ...fittings,
    ["plant", 129, 277, 24, 12, 68],
    ["plant", 671, 277, 24, 12, 68],
    ["plant", 245, 356, 22, 13, 58],
    ["plant", 556, 358, 22, 13, 58],
    ["light", 400, 82, 0, 0, 68],
    [
      "work",
      id === "lab" ? 460 : id === "cafe" ? 490 : 479,
      id === "lab" ? 243 : id === "cafe" ? 247 : 258,
      46,
      22,
      105,
    ],
  ].map(([name, x, y, rx, ry, w]) => ({ name, x, y, rx, ry, w }));
}
export function bench(c, id, x, y) {
  const [deep, trim, accent, pale] = themes[id];
  c.save();
  c.translate(x, y);
  const diamond = (y, w, col) =>
    path(
      c,
      [
        [-w, y],
        [0, y - w / 2],
        [w, y],
        [0, y + w / 2],
      ],
      col,
    );
  for (let h = 0; h <= 31; h++) {
    const col = h === 0 || h === 30 ? deep : h === 4 || h === 24 ? gold : trim;
    diamond(-24 - h, 52, col);
    path(
      c,
      [
        [0, -h + 2],
        [52, -26 - h],
        [52, -23 - h],
        [0, 3 - h],
      ],
      "#23153155",
    );
  }
  for (const s of [-1, 1]) {
    c.save();
    c.transform(s, -0.5, 0, 1, 0, 0);
    for (let u = 3; u < 50; u += 16) {
      box(c, u, -23, 14, 18, deep);
      box(c, u + 1, -22, 12, 16, trim);
      box(c, u + 3, -21, 8, 11, accent);
      box(c, u + 6, -18, 3, 3, gold);
    }
    c.restore();
  }
  for (const [h, w, col] of [
    [55, 55, deep],
    [57, 55, accent],
    [60, 55, deep],
    [61, 53, pale],
    [62, 47, trim],
    [62, 45, accent],
  ])
    diamond(-h, w, col);
  ellipse(c, 0, -62, 26, 12, deep);
  ellipse(c, 0, -64, 25, 11, pale);
  c.restore();
}

import { plazaOrigin, worldHeight, laneOrigin } from "./village";
import { drawCast } from "./cast";

export const plazaItems = [
  ["centre", 384, 264, 61, 31, 175, "Tree", "zara"],
  ["workshop", 136, 184, 77, 42, 146, "Workshop", "adam"],
  ["food", 626, 184, 77, 42, 146, "Bakery", "lola"],
  ["board", 250, 394, 32, 13, 68, "Events"],
  ["trail", 93, 428, 48, 20, 98, "Trail", "taco"],
  ["crafts", 665, 428, 55, 23, 96, "Crafts", "bobby"],
  ["garden", 522, 404, 44, 20, 84, "Garden", "boba"],
  ["stage", 385, 552, 81, 31, 126, "Stage", "pancake"],
  ["passport", 387, 40, 69, 32, 128, "Discovery Hall"],
  ...[
    [225, 281],
    [557, 292],
    [211, 537],
  ].map(([x, y], i) => ["gift-" + i, x, y, 17, 8, 34, "Gift " + (i + 1)]),
].map(([station, x, y, w, h, rise, label, actor]) => ({
  station,
  x: x + plazaOrigin,
  y,
  w,
  h,
  rise,
  label,
  actor,
  to: "station:" + station,
  district: "/plaza",
}));

export function plazaGround(c, ground) {
  c.save();
  c.translate(plazaOrigin, 0);
  const grad = c.createLinearGradient(0, 0, laneOrigin, 0);
  for (const k of [0, 0.09, 0.91, 1])
    grad.addColorStop(k, k === 0 || k === 1 ? "#99cf74" : ground || "#9bdd88");
  c.fillStyle = grad;
  c.fillRect(0, 0, laneOrigin, worldHeight);
  for (let n = 1; n < 1300; n++) {
    const x = (n * 113) % 763,
      y = (n * n * 13 + n * 3) % 622;
    c.fillStyle = n % 3 === 0 ? "#ffffff96" : "#54839332";
    c.fillRect(x, y, 4, 2);
    c.fillRect(x + 3, y - 2, 2, 2);
  }
  const path = new Path2D(
    "M0 330 H768 M384 0 V624 M136 195 Q384 310 626 195 M96 450 Q350 354 671 451 M140 195 V453 M636 198 V459",
  );
  for (const [width, col] of [
    [86, "#8eb4c1"],
    [80, "#fff5d8"],
    [73, "#bf8463"],
    [68, "#f6c691"],
  ]) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.stroke(path);
  }
  for (let y = 0; y < 624; y += 8)
    for (let x = y % 16 ? 8 : 0; x < 754; x += 16) {
      if (!c.isPointInStroke(path, x + plazaOrigin + 7, y + 3)) continue;
      c.fillStyle = (x + y) % 5 ? "#ffdfaf" : "#ffdaa0";
      c.fillRect(x, y, 15, 7);
      c.fillStyle = "#fff3cd";
      c.fillRect(x + 1, y, 13, 1);
    }
  c.restore();
}
const ink = "#562b46",
  red = "#bf3552",
  green = "#23806d",
  gold = "#ffbf46",
  snow = "#fffaf2",
  plum = "#78446c";
export function drawPlaza(c, o, t, season, ave) {
  const { x, y, station: id, w, rise, actor } = o;
  const cap = gold;
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const block = (x, y, w, h, color) => {
    rect(x - 1, y - 1, w + 2, h + 2, ink);
    rect(x, y, w, h, color);
  };
  const oval = (x, y, w, h, color) => {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  };
  const light = (a, b, i) => {
    const glow = Math.sin(i * 4 + t * 3) > 0;
    if (glow) oval(a, b, 4, 4, "#ffed8344");
    rect(a - 1, b - 1, 3, 3, glow ? snow : [gold, "#fa5892", "#60e3e3"][i % 3]);
  };
  const parcel = (a, b, color) => {
    block(a - 6, b - 10, 13, 10, color);
    block(a - 7, b - 12, 15, 3, color);
    rect(a - 1, b - 12, 3, 12, gold);
    rect(a - 4, b - 15, 4, 3, gold);
    rect(a + 1, b - 15, 4, 3, gold);
  };
  c.save();
  c.translate(x, y);
  c.scale(2, 2);
  if (ave.y < y && ave.y > y - rise && Math.abs(ave.x - x) < w + 12)
    c.globalAlpha = 0.45;
  oval(1, -2, w * 0.54, o.h * 0.45, "#50456650");
  if (id === "centre") {
    oval(0, -5, 37, 12, ink);
    oval(0, -7, 36, 11, "#ac5e53");
    oval(0, -10, 36, 10, cap);
    block(-5, -30, 10, 22, "#b26b41");
    for (const [a, b] of [
      [-15, -36],
      [14, -36],
      [0, -53],
    ]) {
      oval(a, b, 21, 20, ink);
      oval(a, b, 20, 19, green);
      oval(a, b - 5, 18, 14, "#76bf63");
      for (let i = -1; i <= 1; i++) {
        oval(a + i * 11, b - 6 + 4 * Math.sin(i + 1), 3, 3, cap);
      }
    }
  } else if (id.startsWith("gift")) {
    block(-6, -7, 12, 7, "#ab603d");
    oval(0, -9, 7, 5, green);
  } else if (id === "board") {
    for (const a of [-12, 10]) block(a, -24, 3, 23, "#ae6246");
    block(-17, -30, 34, 22, "#ffdf98");
    block(-19, -34, 38, 4, green);
    rect(-18, -35, 36, 2, cap);
    for (let j = 0; j < 3; j++) {
      rect(j * 10 - 14, -27, 8, 13, snow);
      rect(j * 10 - 13, -25, 6, 4, [green, red, plum][j]);
      rect(j * 10 - 13, -19, 5, 1, ink);
    }
  } else if (id === "garden" || id === "trail") {
    for (let i = -1; i <= 1; i += 2) {
      block(17 * i - 2, -19, 4, 17, "#8a5743");
      for (let j = 0; j < 3; j++) {
        oval(17 * i, -14 - j * 7, 9 - j * 2, 8, green);
        oval(17 * i, -18 - j * 7, 8 - j * 2, 4, cap);
      }
    }
    oval(0, -9, 14, 8, "#55c9df");
    oval(0, -18, 5, 13, "#9ff5fa");
  } else {
    const r = Math.round(w / 2),
      h = Math.round(rise / 2) - 6;
    const roof =
      id === "food"
        ? "#b35a36"
        : id === "passport"
          ? plum
          : id === "crafts"
            ? green
            : red;
    const open = id === "stage" || id === "crafts";
    block(-r + 3, -h + 15, 2 * r - 6, h - 16, open ? "#73364b" : "#d3834d");
    for (let j = -h + 18; j < -2; j += 5)
      rect(-r + 4, j, 2 * r - 8, 1, open ? "#913454" : "#ad5940");
    for (const side of [-1, 1]) {
      block(side * (r - 5) - 2, -h + 11, 4, h - 13, "#98513a");
      for (let j = -h + 14; j < -6; j += 6)
        rect(side * (r - 5) - 2, j, 4, 2, cap);
      const a = side * (r - 15);
      if (!open) {
        block(a - 6, -30, 13, 18, gold);
        rect(a - 5, -29, 11, 13, "#fff09d");
        rect(a, -30, 1, 18, ink);
        rect(a - 6, -22, 13, 1, ink);
        block(a - 8, -12, 17, 3, cap);
      }
    }
    if (!open) {
      block(-8, -27, 16, 26, green);
      block(-5, -24, 10, 9, gold);
      rect(4, -10, 2, 2, gold);
    }
    block(-r, -5, 2 * r, 5, "#f2ac64");
    if (!open) {
      block(r - 19, -h - 5, 9, 16, "#9f5245");
      block(r - 21, -h - 7, 13, 4, cap);
      for (let i = 0; i < 4; i++) {
        const k = (t * 8 + i * 6) % 24;
        oval(
          r - 15 + 3 * Math.sin(k / 5),
          -h - 9 - k,
          2 + k / 5,
          3 + k / 6,
          "#ffffff87",
        );
      }
    }
    for (let i = 0; i < 18; i++) {
      const width = r + 3 - i;
      rect(
        -width,
        -h + 17 - i,
        width * 2,
        2,
        i < 2 ? ink : i < 5 || i > 14 ? cap : roof,
      );
      if (i % 4 === 0)
        for (let a = -width + 2; a < width - 3; a += 6)
          rect(a, -h + 17 - i, 4, 1, "#ffffff55");
    }
    for (let a = -r; a <= r; a += 3) {
      const b = -h + 20 + Math.round(2 * Math.cos(a * 0.24));
      rect(a - 2, b - 2, 4, 3, green);
      if ((a + r) % 6 === 0) light(a, b, a + r);
    }
    if (id === "stage") {
      for (const a of [-23, 23]) block(a - 7, -h + 19, 14, h - 24, red);
      block(-15, -10, 30, 4, "#f0a162");
    } else if (id === "crafts") {
      for (const a of [-13, 0, 13]) {
        block(a - 3, -21, 6, 12, red);
        rect(a - 3, -13, 10, 5, red);
        rect(a - 4, -22, 8, 4, cap);
      }
    } else if (id === "workshop") parcel(-15, -4, green);
    else if (id === "food")
      for (let i = -2; i <= 2; i++)
        oval(i * 8, -h + 9, 3, 3, i % 2 ? red : gold);
  }
  c.restore();
  if (actor) {
    const left = id === "food" || id === "crafts" || id === "centre";
    const ax = x + (left ? -1 : 1) * (w - 3),
      ay = y + 3;
    drawCast(c, { id: actor, x: ax, y: ay, working: true, phase: x % 5 }, t);
  }
}

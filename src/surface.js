import { brookX } from "./village.js";

// Keep foot positions in ground space, and apply the same vertical profile to
// every deck column, actor anchor, contact shadow and navigation marker.
export function raisedWalk({
  x,
  y,
  span,
  halfWidth,
  padding,
  profile,
  groundOpen,
}) {
  const radius = span / 2;
  function rise(u) {
    return Math.abs(u) >= radius ? 0 : profile(u / radius);
  }
  function open(px, py) {
    const across = Math.abs(py - y);
    if (Math.abs(px - x) < radius && across <= halfWidth + padding) {
      return across <= halfWidth - padding;
    }
    return groundOpen(px, py);
  }
  function height(px, py) {
    return Math.abs(py - y) <= halfWidth ? rise(px - x) : 0;
  }
  function groundY(px, screenY) {
    const h = rise(px - x);
    if (Math.abs(screenY + h - y) > halfWidth) return screenY;
    return (
      y +
      Math.max(
        padding - halfWidth,
        Math.min(halfWidth - padding, screenY + h - y),
      )
    );
  }
  return {
    x,
    y,
    radius,
    halfWidth,
    rise,
    open,
    height,
    groundY,
    frontY: y + halfWidth + padding,
  };
}

const deck = raisedWalk({
  x: 673,
  y: 330,
  span: 168,
  halfWidth: 24,
  padding: 13,
  profile: (u) => 16 * (1 - u * u) ** 2,
  groundOpen: (x, y) => Math.abs(x - brookX(y)) >= 50,
});

// Two cached, hand-pixelled layers. For each column the same rise function
// shapes the pavers, arch stones, posts and the gaps under the handrails.
function makeLayer(front) {
  const image = document.createElement("canvas");
  image.width = 204;
  image.height = 150;
  const ctx = image.getContext("2d");
  ctx.translate(102, 92);
  const ink = "#5a324c",
    plum = "#98526a",
    shade = "#bc6f64",
    salmon = "#f49574",
    peach = "#ffc38a",
    light = "#fff3ad",
    white = "#fffadb";
  const level = (u) => -Math.round(deck.rise(u));
  const side = front ? deck.halfWidth : -deck.halfWidth;
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function pill(x, y, w, h, col) {
    box(x + 1, y, w - 2, h, col);
    box(x, y + 1, w, h - 2, col);
  }
  function stonePost(u) {
    const bottom = level(u) + side + 3;
    const top = bottom - 29;
    pill(u - 6, top + 6, 13, 24, ink);
    box(u - 5, top + 7, 11, 22, plum);
    box(u - 4, top + 8, 8, 19, shade);
    box(u - 4, top + 10, 6, 15, salmon);
    box(u - 3, top + 11, 2, 14, peach);
    for (const y of [top + 4, bottom - 5]) {
      pill(u - 8, y, 17, 7, ink);
      box(u - 7, y + 1, 14, 5, plum);
      box(u - 7, y + 1, 11, 4, salmon);
      box(u - 6, y + 1, 11, 2, light);
      box(u + 4, y + 2, 3, 2, peach);
    }
    pill(u - 6, top + 1, 13, 5, shade);
    pill(u - 5, top - 6, 11, 11, ink);
    pill(u - 4, top - 5, 9, 9, shade);
    pill(u - 4, top - 5, 8, 7, peach);
    pill(u - 3, top - 5, 6, 6, light);
    box(u - 2, top - 4, 3, 2, white);
    box(u + 2, top + 1, 2, 1, salmon);
  }
  function flowers(x, y, dir) {
    for (let k = 0; k < 13; k++) {
      const u = x + dir * k,
        v = y + Math.round(Math.sin(k * 0.48) * 3) + Math.floor(k * 0.5);
      pill(u - 3, v - 2, 7, 7, "#35564b");
      pill(u - 3, v - 2, 6, 5, k % 2 ? "#508354" : "#668d42");
      box(u - 2, v - 2, 3, 2, k % 2 ? "#a3ce54" : "#82af3f");
    }
    for (const [u, v] of [
      [1, -2],
      [6, 3],
      [11, 1],
      [4, 7],
    ]) {
      const px = x + u * dir,
        py = y + v;
      pill(px - 3, py - 3, 7, 7, "#ad315b");
      pill(px - 2, py - 3, 5, 6, "#ed4c79");
      box(px - 2, py - 2, 3, 2, "#ffb0b4");
      box(px, py, 2, 2, light);
    }
  }
  const edge = deck.radius;
  if (!front) {
    for (let y = 24; y < 58; y++) {
      const half = Math.round(36 * Math.sqrt(1 - ((y - 24) / 35) ** 2));
      box(-half + 2, y, half * 2, 1, y < 43 ? "#4a355c77" : "#44536844");
    }
  }
  for (let u = -edge; u < edge; u++) {
    const y = level(u);
    if (!front) {
      box(u, y - 24, 1, 49, ink);
      for (let j = 0; j < 6; j++) {
        const v = y + j * 8 - 24,
          p = u + edge + 7 * (j % 2),
          tile = Math.floor(p / 14);
        box(u, v, 1, 8, shade);
        if (p % 14 === 0) continue;
        box(
          u,
          v + 1,
          1,
          7,
          ["#ffd996", "#ffcb86", "#ffc383", "#ffda9b"][(tile + 3 * j) % 4],
        );
        box(u, v + 1, 1, 1, light);
        if ((p * 13 + 7 * j) % 43 === 0) box(u, v + 5, 1, 1, salmon);
      }
      box(u, y - 24, 1, 6, "#7c335333");
      box(u, y + 19, 1, 5, "#7c33532b");
    } else {
      // Keystones over a real opening. Water shows through below the arch.
      const depth = Math.min(1, Math.abs(u) / 55);
      const base = 28 + Math.round(20 * (1 - Math.sqrt(1 - depth ** 2)));
      const top = y + 24;
      box(u, top, 1, base - top, ink);
      box(u, top + 1, 1, base - top - 3, plum);
      box(u, top + 1, 1, base - top - 6, shade);
      box(u, base - 10, 1, 8, ink);
      if ((u + edge) % 12 !== 0) {
        box(u, base - 9, 1, 7, salmon);
        box(u, base - 9, 1, 2, peach);
        box(u, base - 4, 1, 2, shade);
      }
      box(u, top + 1, 1, 4, salmon);
      box(u, top + 1, 1, 1, light);
    }
    const foot = y + side;
    if (u % 8 === 0 && Math.abs(u) < 77) {
      pill(u - 2, foot - 15, 5, 16, ink);
      box(u - 1, foot - 14, 3, 13, shade);
      box(u - 1, foot - 14, 1, 13, peach);
      pill(u - 3, foot - 9, 7, 4, plum);
      box(u - 2, foot - 9, 4, 2, peach);
    }
  }
  for (let u = -edge; u < edge; u++) {
    const y = level(u) + side;
    const rail = front ? y + 5 : y;
    box(u, rail - 23, 1, 8, ink);
    box(u, rail - 22, 1, 6, plum);
    box(u, rail - 22, 1, 4, salmon);
    box(u, rail - 22, 1, 2, (u + edge) % 14 === 0 ? peach : light);
    box(u, y - 1, 1, 4, ink);
    box(u, y, 1, 2, salmon);
  }
  for (const u of [-78, -39, 0, 39, 78]) if (!front || u !== 0) stonePost(u);
  for (const dir of [-1, 1]) {
    flowers(60 * dir, level(60) + side - (front ? 15 : 20), dir);
    if (front) {
      flowers(26 * dir, level(26) + side - 16, dir);
      flowers(76 * dir, side + 11, dir);
    }
  }
  return image;
}
let rear, rail;
export const bridge = {
  ...deck,
  back(c) {
    rear ??= makeLayer(false);
    c.drawImage(rear, deck.x - 102, deck.y - 92);
  },
  front(c) {
    rail ??= makeLayer(true);
    c.drawImage(rail, deck.x - 102, deck.y - 92);
  },
};

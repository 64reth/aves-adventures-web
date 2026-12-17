// Handmade integer sprite poses for the three food friends. Coordinates are
// local to a 48 × 52 cell. Positive X faces right, mirrored toward the visitor.
const ink = "#421c2a",
  toast = "#ae5023",
  caramel = "#e28b2b",
  gold = "#ffc23e",
  cream = "#ffe699",
  white = "#fffceb";
function pixelTools(c) {
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function disk(x, y, w, h, color) {
    for (let j = -h; j <= h; j++) {
      const r = Math.floor((w + 0.38) * Math.sqrt(1 - (j / (h + 0.35)) ** 2));
      rect(x - r, y + j, 2 * r + 1, 1, color);
    }
  }
  function ball(x, y, w, h, color) {
    disk(x, y, w, h, ink);
    disk(x, y, w - 1, h - 1, color);
  }
  return { rect, disk, ball };
}

function paint(id, pose) {
  const cell = document.createElement("canvas");
  cell.width = 48;
  cell.height = 52;
  const c = cell.getContext("2d");
  c.translate(24, 0);
  const { ball, disk, rect } = pixelTools(c);
  const angry = id === "pancake",
    drink = id === "boba",
    taco = id === "taco";
  const lift = pose === 2,
    step = pose === 1 ? 1 : pose === 3 ? -1 : 0;
  for (const s of [-1, 1]) {
    const x = s * (drink ? 5 : 7) + step * s * 2,
      y = 48 - (step * s > 0 ? 2 : 0);
    rect(x - 1, y - 8, 3, 9, ink);
    ball(x + 1, y, 4, 2, angry ? caramel : white);
    rect(x, y - 1, 2, 1, angry ? gold : taco ? "#7aba56" : cream);
  }
  if (drink) {
    for (let y = 16; y <= 44; y++) {
      const r = 14 - Math.floor((y - 16) / 6);
      rect(-r, y, r * 2 + 1, 1, ink);
      if (y > 16 && y < 44) rect(-r + 1, y, r * 2 - 1, 1, caramel);
      if (y < 40) rect(-r + 2, y, r * 2 - 5, 1, cream);
      if (y < 36) rect(-r + 2, y, 1, 1, white);
    }
    ball(0, 15, 13, 10, "#89b9c2");
    disk(0, 15, 12, 8, "#e1f9ef");
    disk(0, 16, 11, 6, gold);
    for (let i = -10; i < 12; i += 4) ball(i, 13 + (i % 3), 2, 2, toast);
    for (let y = 1; y < 15; y++) {
      const x = 7 - Math.floor(y / 3);
      rect(x - 2, y, 6, 1, ink);
      if (y > 1) rect(x - 1, y, 4, 1, "#ff7f9e");
      rect(x, y, 1, 1, "#ffc0bb");
    }
    ball(0, 17, 15, 3, "#9dbbc9");
    rect(-13, 16, 27, 1, white);
    for (let i = -8; i < 10; i += 4) {
      const y = 39 + (i % 3);
      ball(i, y, 2, 2, toast);
      rect(i - 1, y - 1, 1, 1, cream);
    }
  } else if (angry) {
    ball(-1, 31, 17, 14, caramel);
    disk(-1, 32, 15, 11, cream);
    ball(0, 28, 17, 14, toast);
    disk(0, 28, 16, 12, gold);
    disk(1, 28, 15, 10, cream);
    for (const [x, y] of [
      [-13, 28],
      [-8, 20],
      [0, 18],
      [-5, 37],
      [10, 35],
      [13, 24],
      [-11, 33],
    ]) {
      disk(x, y, 1, 1, toast);
      rect(x, y - 1, 1, 1, caramel);
    }
    disk(-4, 15, 8, 2, caramel);
    rect(-11, 15, 2, 5, caramel);
    rect(-8, 14, 5, 1, cream);
  } else {
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * i) / 15;
      const x = Math.round(-15 * Math.cos(a)),
        y = 35 - Math.round(18 * Math.sin(a));
      ball(x, y - 2, 4, 4, toast);
      ball(x, y + 1, 4, 4, i % 2 ? "#70ad33" : "#41884b");
      rect(x, y, 2, 1, "#e6f352");
    }
    for (let y = 0; y < 26; y++) {
      const r =
        y > 16 ? 16 : Math.round(16 * Math.sqrt(1 - ((16 - y) / 16) ** 2));
      rect(-r, y + 18, r * 2 + 1, 1, ink);
      if (r > 0 && y < 25) rect(-r + 1, y + 18, 2 * r - 1, 1, caramel);
      if (r > 2 && y < 22) rect(-r + 2, y + 18, 2 * r - 4, 1, gold);
    }
    for (const [x, y] of [
      [-12, 32],
      [-8, 24],
      [-9, 38],
      [4, 22],
      [10, 37],
      [-3, 40],
    ])
      rect(x, y, 2, 2, caramel);
    rect(-4, 20, 8, 1, cream);
  }
  const y = drink ? 27 : angry ? 26 : 30;
  for (const s of [-1, 1]) {
    const x = 2 + s * (drink ? 5 : 6);
    if (lift && s > 0 && !angry) {
      rect(x - 2, y, 5, 1, ink);
      rect(x - 1, y - 1, 3, 1, ink);
    } else {
      if (angry) disk(x, y, 4, 4, white);
      disk(x + 1, y, 3, 3, ink);
      rect(x, y - 2, 2, 2, white);
      rect(x + 1, y + 1, 2, 1, angry ? "#77c6e6" : caramel);
      if (angry)
        for (let j = 0; j < 4; j++) rect(x + j * s, y - 3 - j, 2, 2, ink);
    }
    if (!angry) rect(x - 1, y + 4, 4, 2, "#f87a62");
    const hx = s * (drink ? 14 : 18),
      hy = y + (lift && s === 1 ? -6 : step * s + 3);
    rect(hx - 1, hy, 2, 4, ink);
    ball(hx, hy, 3, 3, angry ? gold : white);
    rect(hx - 1, hy - 2, 2, 1, angry ? cream : "#ffe5a0");
  }
  disk(2, y + 5, 3, angry ? 3 : 2, ink);
  rect(1, y + 5, 3, 2, "#f06679");
  rect(0, y + 4, 4, 1, white);
  return cell;
}
const frames = new Map();
export function drawFriend(c, actor, t, talking) {
  const { id, x, y, near, moving, facing } = actor;
  if (!frames.has(id))
    frames.set(
      id,
      [0, 1, 2, 3].map((i) => paint(id, i)),
    );
  const clock = t + (id === "boba" ? 0 : id === "taco" ? 2 : 1);
  const wave = clock % 4 > 3.5 || talking;
  const pose = wave ? 2 : moving ? Math.floor(clock * 8) % 4 : 0;
  const bounce =
    id === "pancake" && wave ? 4 : 1 + Math.round(Math.sin(clock * 3));
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(facing, 1);
  const { disk, rect } = pixelTools(c);
  disk(1, 0, 15, 4, "#68324644");
  c.drawImage(frames.get(id)[pose], -24, -51 - bounce);
  if (near) {
    const base = -58 - bounce;
    rect(-2, base + 4, 4, 4, ink);
    disk(0, base, 10, 6, ink);
    disk(0, base, 9, 5, white);
    rect(-1, base + 4, 2, 3, white);
    for (const x of [-4, 0, 4]) rect(x - 1, base - 1, 2, 2, ink);
  }
  c.restore();
}

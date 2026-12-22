import { featuredBook } from "./catalog.js";

export const laneStops = [
  {
    name: "bakery",
    x: 135,
    y: 248,
    label: "Lola’s Bakery",
    to: "/bakery",
  },
  {
    name: "lab",
    x: 315,
    y: 193,
    label: "Adam’s Lab",
    to: "/lab",
  },
  {
    name: "cafe",
    x: 502,
    y: 201,
    label: "Boba’s Café",
    to: "/cafe",
  },
  { name: "studio", x: 675, y: 256, label: "Author’s Studio", to: "/author" },
  { name: "post-office", x: 555, y: 510, label: "Post Office", to: "/links" },
  { x: 58, y: 379, label: "Adventure Square", to: "/" },
  { x: 456, y: 399, label: "Season’s Plaza", to: "/plaza" },
];
export const squareStops = [
  { x: 463, y: 232, to: "/shop", label: "Enter bookshop" },
  {
    x: 543,
    y: 291,
    to: featuredBook.path,
    label: "Latest release",
    book: featuredBook,
  },
  { x: 200, y: 205, to: "/arcade", label: "Enter arcade" },
  { x: 786, y: 244, to: "/lane", label: "Village lane" },
];
// Keep the walking and camera coordinates continuous. Only lookups wrap.
export const laneOrigin = 768;
// The courtyard uses its own finite coordinate system.
export const plazaOrigin = 0;
export const worldWidth = 2 * laneOrigin;
export const worldHeight = 624;
export const wrap = (n, size) => n - Math.floor(n / size) * size;
export const nearest = (value, reference, size) =>
  value + size * Math.round((reference - value) / size);
export const nearPoint = (p, reference) => ({
  x: nearest(p.x, reference.x, worldWidth),
  y: nearest(p.y, reference.y, worldHeight),
});
export const brookX = (y) =>
  662 + 24 * Math.sin(((y - 330) * 4 * Math.PI) / worldHeight + 330 / 48);
export function paths(c, lane, rand) {
  const curves = lane
    ? [
        "M-100 330 H48 C125 330 160 281 307 305 S570 300 663 324 Q691 330 720 330 H900",
        "M300 192 Q282 245 344 306 M400 -100 V115 Q407 172 400 300 Q390 418 400 517 V740",
        "M500 185 Q460 277 488 313",
        "M400 460 Q435 560 555 553",
      ]
    : [
        "M-98 330 H40 C124 330 150 241 258 282 S449 427 561 358 Q623 330 673 330 H980",
        "M462 202 Q500 247 398 297 T390 419 Q386 516 285 568 V740 M285 -100 V204 Q285 275 352 330",
        "M274 341 Q333 376 381 358",
      ];
  const road = new Path2D();
  curves.forEach((d) => road.addPath(new Path2D(d)));
  c.lineJoin = "round";
  for (const [w, col] of [
    [90, "#60915d"],
    [85, "#a87e63"],
    [80, "#ffe7ad"],
    [68, "#d99668"],
    [65, "#efb776"],
  ]) {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke(road);
  }
  const tile = document.createElement("canvas");
  tile.width = 96;
  tile.height = 48;
  const q = tile.getContext("2d");
  for (let j = 0; j < 7; j++)
    for (let i = -1; i < 6; i++) {
      const x = i * 16 + (j % 2) * 8,
        y = j * 8;
      q.fillStyle = ["#ffe6b7", "#ffdfaa", "#ffdb9e", "#ffddac"][
        Math.floor(rand() * 4)
      ];
      q.beginPath();
      q.roundRect(x, y, 15.5, 7.5, 2);
      q.fill();
      q.fillStyle = "#fff4c4";
      q.fillRect(x + 2, y, 11, 1);
    }
  c.strokeStyle = c.createPattern(tile, "repeat");
  c.stroke(road);
  if (!lane) {
    for (let y = -150; y < 650; y++) {
      const x = Math.round(brookX(y));
      for (const [r, color] of [
        [45, "#649c64"],
        [39, "#795951"],
        [36, "#42988b"],
        [32, "#6bd9c6"],
        [28, "#46bdbc"],
      ]) {
        c.fillStyle = color;
        c.fillRect(x - r, y, 2 * r, 1);
      }
      if (rand() < 0.24) {
        c.fillStyle = "#b3f9de";
        c.fillRect(x + rand() * 50 - 27, y, rand() * 13 + 2, 1);
      }
    }
  }
}

// The eastern tile begins just beyond the last bridge post. Its origin is a
// multiple of the paving pattern width so the two paths meet on a full tile.
export const outdoorStops = [
  ...squareStops.map((stop) => ({ ...stop, district: "/" })),
  ...laneStops.map((stop) => ({
    ...stop,
    district: "/lane",
    x: stop.x + laneOrigin,
  })),
];
export const isStreet = (path) =>
  path === "/" || path === "/lane" || path === "/plaza";
export function doorstep(path) {
  const s = outdoorStops.find(
    (s) => s.to === path && !s.book && (!isStreet(s.to) || s.to === "/plaza"),
  );
  return s && { district: s.district, x: s.x, y: s.y + 43, row: 0 };
}
export function streetStart(lane, returnFrom) {
  const door = doorstep(returnFrom);
  if (door && door.district === (lane ? "/lane" : "/")) return door;
  return { x: 400 + (lane ? laneOrigin : 0), y: 335, row: 0 };
}

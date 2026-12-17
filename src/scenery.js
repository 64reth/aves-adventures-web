import {
  paths,
  laneStops,
  laneOrigin,
  worldWidth,
  worldHeight,
} from "./village";
// All coordinates are projected ground contacts. The last pair bounds a solid footprint.
export function scenery(shop, lane) {
  const items = [];
  const add = (name, x, y, w, h, scale = 1) =>
    items.push({ name, x, y, w, h, scale });
  if (shop) {
    for (let i = 0; i < 3; i++) {
      add(i === 1 ? "sunrise" : "left", 342 - i * 92, 153 + i * 46, 46, 25);
      add(i === 1 ? "sunset" : "right", 458 + i * 92, 153 + i * 46, 46, 25);
    }

    add("chair", 213, 273, 38, 22);
    add("tea", 186, 309, 24, 12);
    add("hearth", 400, 132, 45, 26);
    add("light", 400, 86, 0, 0, 0.83);
    add("till", 586, 284, 55, 25);
    add("plant", 125, 278, 23, 12);
    add("plant", 674, 274, 23, 12);
    add("plant", 252, 363, 25, 15);
    add("plant", 548, 363, 25, 15);
    add("display", 400, 205, 49, 22, 1.15);
    for (const [x, y] of [
      [293, 272],
      [507, 272],
      [400, 370],
    ])
      add("display", x, y, 34, 16, 0.78);
  } else {
    for (const [n, x, y, s] of [
      ["pine", -73, 130, 1.28],
      ["apple", 72, 93, 1.27],
      ["tree", 223, 63, 1.25],
      ["pine", lane ? 299 : 375, 82, 1.23],
      ["apple", 543, lane ? 115 : 64, lane ? 0.79 : 1.4],
      ["tree", 726, 121, 1.5],
      ["pine", 900, 171, 1.4],
      ["apple", 18, 247, 1.22],
      ["pine", 843, 280, 1.22],
      ["tree", -36, 422, 1.4],
      ["apple", 80, 489, 1.2],
      ["pine", 210, 535, 1.24],
      ["tree", 896, 517, 1.14],
      ["apple", lane ? 694 : 652, 574, 1.08],
      ["tree", lane ? 286 : 188, 615, 1.04],
      ["pine", lane ? 468 : 566, 614, lane ? 0.69 : 1.04],
      ["pine", -106, 574, 1.5],
      ["tree", 956, 535, 1.3],
    ])
      add(n, x, y, 28, 14, s);
    for (const [x, y] of [
      [94, 411],
      [164, 441],
      [lane ? 291 : 215, 465],
      [lane ? 208 : 533, 475],
      [723, 430],
      [775, 255],
      [68, 206],
    ])
      add("hedge", x, y, 45, 14);
    add("bench", 146, 365, 39, 15);
    add("lamp", 96, 370, 14, 9, 0.89);
    add("lamp", 590, 388, 14, 9, 0.86);
    if (lane) {
      for (const stop of laneStops)
        if (stop.name) add(stop.name, stop.x, stop.y + 15, 77, 58);
      add("well", 231, 368, 36, 17);
      add("post", 645, 540, 18, 12, 0.85);
      add("hedge", 325, 443, 37, 12, 0.8);
    } else {
      add("tree", 585, 190, 31, 16, 1.02);
      add("apple", 54, 169, 35, 15);
      add("arcade", 166, 221, 101, 55, 0.95);
      add("lamp", 300, 243, 13, 8, 0.85);
      add("fence", 550, 208, 39, 14);
      add("shop", 418, 256, 116, 54);
      add("fountain", 224, 386, 56, 26, 0.95);
      add("board", 543, 327, 35, 11);

      add("hedge", 732, 284, 37, 14);
    }
  }
  return items.sort((a, b) => a.y - b.y);
}

export function ellipse(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
export function ground(shop, lane) {
  const bg = document.createElement("canvas");
  bg.width = 1200;
  bg.height = 800;
  const c = bg.getContext("2d");
  c.translate(200, 150);
  let seed = 3181;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function rect(x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  function flower(x, y, color) {
    rect(x, y, 1, 4, "#458969");
    rect(x - 2, y - 1, 5, 3, color);
    rect(x - 1, y - 2, 3, 5, color);
    rect(x, y, 1, 1, "#ffb648");
  }
  if (!shop) {
    rect(-200, -150, 1200, 800, "#94cc76");
    for (let i = 0; i < 14000; i++)
      ellipse(
        c,
        rand() * 1200 - 200,
        rand() * 800 - 150,
        rand() * 23 + 1,
        rand() * 8 + 1,
        rand() < 0.5 ? "#457f6826" : "#e9ff802e",
      );
    for (let i = 0; i < 19500; i++) {
      const x = rand() * 1200 - 200,
        y = rand() * 800 - 150;
      rect(x, y, 3, 1, "#51865666");
      rect(x + 1, y - 1, 1, 2, "#d3ed83");
      if (rand() < 0.055) flower(x, y, rand() < 0.5 ? "#fffaca" : "#ffb2bc");
    }
    paths(c, lane, rand);
    for (const [x, y, w, h] of [
      [180, 186, 134, 43],
      [614, 172, 101, 42],
      [110, 427, 100, 35],
      [581, 438, 67, 29],
      [569, lane ? 254 : 289, 35, 16],
      [224, 375, 65, 29],
    ]) {
      ellipse(c, x, y, w, h, "#629d5f");
      for (let j = 0; j < w * 2; j++) {
        const a = rand() * 6.28,
          r = Math.sqrt(rand()),
          u = x + Math.cos(a) * r * w,
          v = y + Math.sin(a) * r * h;
        ellipse(c, u, v, 6, 4, rand() < 0.5 ? "#4a9966" : "#80bd56");
        flower(u, v - 3, ["#fffbdc", "#ff95aa", "#ffd367", "#e6afff"][j % 4]);
      }
    }
  } else {
    rect(-200, -150, 1200, 800, "#432a46");
    for (let x = -200; x < 1000; x += 32)
      for (let y = -160; y < 660; y += 32) {
        c.fillStyle = "#62374d";
        c.beginPath();
        c.moveTo(x, y - 15);
        c.lineTo(x + 15, y);
        c.lineTo(x, y + 15);
        c.lineTo(x - 15, y);
        c.fill();
        rect(x - 1, y - 1, 3, 3, "#a96857");
      }
    for (let i = 0; i < 600; i++)
      ellipse(c, rand() * 1200 - 200, rand() * 800 - 150, 2, 1, "#efa66555");
    c.save();
    c.translate(400, 265);
    c.scale(1, 0.5);
    c.rotate(Math.PI / 4);
    rect(-248, -248, 504, 504, "#7c3b44");
    rect(-247, -247, 494, 494, "#ce805c");
    for (let y = -245; y < 245; y += 14)
      for (let x = -245; x < 245; x += 70) {
        rect(
          x,
          y,
          69,
          13,
          ["#f4b775", "#ffce8c", "#efaa70", "#fac385"][Math.floor(rand() * 4)],
        );
        rect(x + 2, y, 64, 1, "#ffdc99");
        rect(x + 10, y + 6, rand() * 40, 1, "#d28a5555");
      }
    c.restore();
    for (const [w, col] of [
      [178, "#ab5151"],
      [175, "#ffd185"],
      [170, "#d64c68"],
      [156, "#ffcb84"],
      [153, "#e95e7b"],
      [136, "#fc8990"],
    ])
      ellipse(c, 400, 284, w, w * 0.48, col);
    for (let i = 0; i < 44; i++)
      flower(
        400 + 163 * Math.cos((i * Math.PI) / 22),
        284 + 78 * Math.sin((i * Math.PI) / 22),
        "#ffe5ab",
      );
    for (const side of [-1, 1])
      for (let i = 0; i < 351; i++) {
        const x = 400 + side * i,
          y = 90 + Math.floor(i / 2);
        rect(x, y - 116, 1, 120, i % 10 === 0 ? "#d58060" : "#ffcf91");
        for (const [dy, h, col] of [
          [-119, 9, "#8b4148"],
          [-115, 3, "#ef9360"],
          [-35, 37, "#bb604b"],
          [-35, 4, "#ffbd74"],
          [-4, 8, "#92443d"],
        ])
          rect(x, y + dy, 1, h, col);
      }
  }
  if (shop)
    for (const side of [-1, 1])
      for (let j = 0; j <= 350; j += 87) {
        const x = 400 + side * j,
          y = 90 + Math.floor(j / 2);
        rect(x - 6, y - 123, 12, 128, "#693543");
        rect(x - 4, y - 121, 7, 126, "#b05b42");
        rect(x - 3, y - 119, 2, 124, "#f59e5b");
        for (const dy of [-123, -112, -19, -6])
          rect(x - 8, y + dy, 16, 6, "#e99755");
      }
  return bg;
}

// The two road networks share the same paving phase at every join.
// Keep one ground texture. Render neighbouring copies only as they enter view.
export function streets() {
  const bg = document.createElement("canvas");
  bg.width = worldWidth;
  bg.height = worldHeight;
  const c = bg.getContext("2d");
  for (const lane of [false, true]) {
    c.drawImage(
      ground(false, lane),
      200,
      150,
      laneOrigin,
      worldHeight,
      lane ? laneOrigin : 0,
      0,
      laneOrigin,
      worldHeight,
    );
  }
  const items = [
    ...scenery(false, false).filter((o) => o.x >= 0 && o.x < laneOrigin),
    ...scenery(false, true)
      .filter(
        (o) =>
          o.x > 30 &&
          o.x < laneOrigin &&
          !(o.name === "lamp" && o.x === 96) &&
          !(o.name === "bench" && o.x === 146),
      )
      .map((o) => ({ ...o, x: o.x + laneOrigin })),
    { name: "lamp", x: 806, y: 296, w: 12, h: 8, scale: 0.9 },
    { name: "hedge", x: 805, y: 398, w: 41, h: 13, scale: 0.9 },
    { name: "lamp", x: 1520, y: 377, w: 12, h: 8, scale: 0.9 },
    { name: "bench", x: 1489, y: 476, w: 39, h: 15, scale: 1 },
    { name: "lamp", x: 1226, y: 467, w: 12, h: 8, scale: 0.9 },
    { name: "lamp", x: 354, y: 568, w: 12, h: 8, scale: 0.9 },
  ];
  return { bg, items };
}

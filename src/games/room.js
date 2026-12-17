import { movementMs } from "../navigation";
import { ellipse } from "../scenery";
import { frameView, roomScale } from "../space";
import { games } from "./lineup";
import { playSound } from "../utils/audio";

const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
const directions = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  a: [-1, 0],
  d: [1, 0],
  w: [0, -1],
  s: [0, 1],
};

// The two wall axes project to (+2, 1) and (-2, 1). These offsets, foot
// targets and walkable centre never depend on the shape of the viewport.
const layout = games.map((game, i) => {
  const sign = i % 2 === 0 ? -1 : 1,
    bay = Math.floor(i / 2);
  const offset = 64 + 108 * bay;
  return {
    game,
    cx: 400 + sign * offset,
    cy: 138 + offset / 2,
    x: 400 + sign * [34, 142, 222][bay],
    y: [216, 270, 307][bay],
  };
});

// Four parallel wall setbacks form a convex walkable diamond. Direct segments
// between any two valid points stay inside it, including the six game approaches.
function bound(tx, ty) {
  const y = clamp(ty, 191, 420);
  const radius = 2 * Math.min(y - 191, 420 - y);
  return { x: clamp(tx, 400 - radius, 400 + radius), y };
}

export function renderRoom(el, player, exit) {
  const canvas = el.querySelector("canvas"),
    c = canvas.getContext("2d");
  const buttons = [...el.querySelectorAll(".machine")];
  const art = {};
  const load = (key, url) => {
    const i = new Image();
    i.src = url;
    art[key] = i;
  };
  games.forEach((g) => load(g.gameId, g.art));
  for (const n of [
    "ave",
    "ave-idle",
    "plant",
    "sunrise",
    "sunset",
    "light",
    "lamp",
  ])
    load(n, "/world/" + n + ".png");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bg = interior();
  let { x, y, row } = player.current ?? { x: 400, y: 378, row: 3 };
  let view,
    target,
    frame,
    then = 0,
    walking = 0,
    elapsed = 0;
  const held = new Set();
  let cameraX = 400,
    cameraY = 217,
    lastOrigin = "",
    arrivedAt = null;
  // Frame the play space at the scale of the shop. Portrait windows pan
  // along the two rows, with a small look-ahead towards the nearest wall.
  function track(dt) {
    const { w, h, scale } = view;
    const offset = (v, limit) =>
      Math.sign(v) * Math.max(0, Math.abs(v) - limit);
    const dx = offset(x - 400, 42),
      dy = offset(y - 283, 36);
    const goalX =
      400 +
      clamp(dx * 1.24, Math.min(0, w / 2 - 356), Math.max(0, 356 - w / 2));
    const goalY = 217 + clamp(dy * 0.72, -34, 56);
    const rate = reduce || !dt ? 1 : 1 - Math.exp(-dt / 95);
    cameraX += (goalX - cameraX) * rate;
    cameraY += (goalY - cameraY) * rate;
    const ox = (view.ox = Math.round(cameraX - w / 2)),
      oy = (view.oy = Math.round(cameraY - h / 2));
    if (lastOrigin === ox + "," + oy) return;
    lastOrigin = ox + "," + oy;
    canvas.dataset.ox = ox;
    canvas.dataset.oy = oy;
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    // Keep an accessible sign at the edge for each cabinet outside the
    // camera. Its interaction target is still its original floor coordinate.
    const edgeGroups = [[], []];
    layout.forEach(({ cx, cy }, i) => {
      const b = buttons[i],
        mx = ((cx - ox) * W) / w,
        my = ((cy - oy) * H) / h;
      const edge = mx < 39 * scale || mx > W - 39 * scale;
      b.classList.toggle("outside-view", edge);
      if (edge) {
        edgeGroups[mx < W / 2 ? 0 : 1].push(b);
        return;
      }
      b.style.left = mx + "px";
      b.style.top = my + "px";
      b.style.width = Math.max(44, 105 * scale) + "px";
      b.style.height = Math.max(46, 130 * scale) + "px";
    });
    edgeGroups.forEach((group, side) =>
      group.forEach((button, i) => {
        button.dataset.side = side ? "right" : "left";
        button.style.left = (side ? W - 53 : 53) + "px";
        button.style.top =
          Math.min(H * 0.64, H - 57 - group.length * 51) + i * 51 + "px";
        button.style.width = "98px";
        button.style.height = "45px";
      }),
    );
  }
  function resize() {
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return;
    const scale = roomScale(W, H);
    view = frameView(canvas, 400, 217, W / scale, H / scale);
    lastOrigin = "";
    layout.forEach(({ game, cx, cy }, i) => {
      const b = buttons[i];
      b.dataset.cx = cx;
      b.dataset.cy = cy;
      b.style.setProperty("--ink", game.colour);
      b.style.setProperty("--label", clamp(11 * scale, 11, 17) + "px");
    });
    track(0);
  }
  function approach(game) {
    arrivedAt = null;
    held.clear();
    target = layout.find((p) => p.game === game);
    buttons.forEach((b, i) =>
      b.classList.toggle("chosen", layout[i] === target),
    );
  }
  function pointer(e) {
    if (!view) return;
    const { w, h, ox, oy } = view;
    const r = canvas.getBoundingClientRect();
    const worldX = ((e.clientX - r.left) * w) / r.width + ox,
      worldY = ((e.clientY - r.top) * h) / r.height + oy;
    const hit = layout.find(
      (p) =>
        Math.abs(worldX - p.cx) < 53 && worldY > p.cy - 125 && worldY < p.cy,
    );
    if (hit) return approach(hit.game);
    target = bound(
      ((e.clientX - r.left) * w) / r.width + ox,
      ((e.clientY - r.top) * h) / r.height + oy,
    );
    buttons.forEach((b) => b.classList.remove("chosen"));
    canvas.focus({ preventScroll: true });
  }
  function down(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === "A") return;
    if (directions[e.key]) {
      e.preventDefault();
      held.add(e.key);
      target = null;
      buttons.forEach((b) => b.classList.remove("chosen"));
    } else if (e.key === "Enter" && e.target.tagName !== "BUTTON") {
      const slot = layout.find((p) => Math.hypot(x - p.x, y - p.y) < 62);
      if (slot) approach(slot.game);
    }
  }
  const up = (e) => held.delete(e.key),
    blur = () => {
      held.clear();
      target = null;
      buttons.forEach((b) => b.classList.remove("chosen"));
    };
  function draw(now) {
    if (!view) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const dt = then ? movementMs(now - then, !!target) : 0;
    then = now;
    elapsed += dt;
    const time = reduce ? 0 : elapsed * 0.001;
    let dx = 0,
      dy = 0;
    for (const k of held) {
      dx += directions[k][0];
      dy += directions[k][1];
    }
    if (target && !held.size) {
      dx = target.x - x;
      dy = target.y - y;
    }
    const len = Math.hypot(dx, dy);
    let moving = false;
    if (len) {
      const distance = target ? Math.min(len, dt * 0.18) : dt * 0.18;
      const next = bound(x + (dx * distance) / len, y + (dy * distance) / len);
      const mx = next.x - x,
        my = next.y - y;
      const travelled = Math.hypot(mx, my);
      if (travelled > 0.001) {
        moving = true;
        const side = row === 1 || row === 2;
        row =
          Math.abs(mx) > Math.abs(my) * (side ? 0.9 : 1.1)
            ? mx < 0
              ? 1
              : 2
            : my < 0
              ? 3
              : 0;
        x = next.x;
        y = next.y;
        walking += travelled;
      }
    }
    track(dt);
    const { w, h, ox, oy } = view;
    player.current = { x, y, row };
    if (y >= 405 && dy > 0 && Math.abs(x - 400) < 30) {
      exit();
      return;
    }
    canvas.dataset.row = row;
    canvas.dataset.x = Math.round(x);
    canvas.dataset.y = Math.round(y);
    if (target && Math.hypot(x - target.x, y - target.y) < 0.01) {
      const g = target.game;
      if (!g) target = null;
      else {
        row = player.current.row = 3;
        arrivedAt ??= now;
        if (reduce || now - arrivedAt >= 350) {
          target = null;
          playSound("start", 0.15);
          exit(g);
          return;
        }
      }
    }
    c.setTransform(1, 0, 0, 1, -ox, -oy);
    c.clearRect(ox, oy, w, h);
    c.drawImage(bg, 0, -75);
    const stamp = (img, cx, cy, size, height = size * 1.4) => {
      if (!img.naturalWidth) return;
      const ratio = Math.min(size / img.width, height / img.height);
      const dw = Math.round(img.width * ratio),
        dh = Math.round(img.height * ratio);
      c.drawImage(img, Math.round(cx - dw / 2), cy - dh, dw, dh);
    };
    stamp(art.light, 400, 55, 78);
    for (const side of [-1, 1]) {
      const px = 400 + side * 184,
        py = 347;
      stamp(art[side < 0 ? "sunrise" : "sunset"], 400 + side * 204, 144, 80);

      ellipse(c, px, py, 29, 10, "#662f4855");
      if (y >= 347) stamp(art.plant, px, py, 68);
      if (y >= 390) stamp(art.lamp, 400 + side * 103, 390, 49, 91);
      stamp(art.plant, 400 + side * 316, 251, 43);
    }
    for (const [i, p] of layout.entries()) {
      const { game, cx, cy } = p,
        lit = target === p || buttons[i].matches(":hover,:focus-visible");
      // Keep the labels off Ave's face while she walks up to the screen.
      buttons[i].classList.toggle(
        "beside",
        Math.abs(cx - x) < 76 && y - cy < 103 && y > cy,
      );
      ellipse(c, cx + 3, cy - 9, 55, 15, lit ? "#fff6ad" : "#64204655");
      c.save();
      if (lit) {
        c.shadowBlur = 12;
        c.shadowColor = "#ffe36a";
      }
      // All original PNGs show their left-facing control deck. Put
      // the mirrored bank on the left so both joysticks face the aisle.
      if (cx < 400) {
        c.translate(2 * cx, 0);
        c.scale(-1, 1);
      }
      stamp(art[game.gameId], cx, cy, 110, 134);
      c.restore();
      if (lit) {
        ellipse(c, p.x, p.y, 20, 8, "#863353");
        ellipse(c, p.x, p.y, 18, 6, "#fff4a9");
        ellipse(c, p.x, p.y, 14, 4, game.colour);
      }
      if (!reduce) {
        const pulse = Math.sin(time * 2 + i) * 0.5 + 0.5;
        c.globalAlpha = 0.3 + 0.6 * pulse;
        sparkle(c, cx + 36, cy - 90, 3 + Math.round(2 * pulse));
        c.globalAlpha = 1;
      }
    }
    const px = Math.round(x),
      py = Math.round(y);
    ellipse(c, px, py, 19, 6, "#64204660");
    const img = art[moving ? "ave" : "ave-idle"];
    if (img.naturalWidth) {
      const f = moving
        ? Math.floor(walking / 19) % 4
        : time % 4 > 3.85
          ? 3
          : [0, 1, 2, 1][Math.floor(time * 2) % 4];
      c.drawImage(img, f * 48, row * 56, 48, 56, px - 30, py - 68, 60, 70);
    }
    // Lamps and plants along the front rail occlude approaching visitors.
    for (const side of [-1, 1]) {
      if (py < 347) stamp(art.plant, 400 + side * 184, 347, 68);
      if (py < 390) stamp(art.lamp, 400 + side * 103, 390, 49, 91);
    }
    frame = requestAnimationFrame(draw);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  canvas.addEventListener("pointerdown", pointer);
  frame = requestAnimationFrame(draw);
  return {
    leave() {
      held.clear();
      target = { x: 400, y: 412 };
    },
    approach,
    stop() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      canvas.removeEventListener("pointerdown", pointer);
    },
  };
}

function sparkle(c, x, y, r) {
  c.fillStyle = "#fff8c4";
  c.fillRect(x - 1, y - r, 2, r * 2);
  c.fillRect(x - r, y - 1, r * 2, 2);
  c.fillRect(x - 2, y - 2, 4, 4);
}

// Cached room drawing. The rails, wood trim, star runner and tile plane all
// share the same axes. Only the viewport around this scene changes on resize.
function interior() {
  const bg = document.createElement("canvas");
  bg.width = 800;
  bg.height = 580;
  const c = bg.getContext("2d");
  c.translate(0, 75);
  function rect(x, y, w, h, fill) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }
  function diamond(x, y, w, col) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x - w, y);
    c.lineTo(x, y - w / 2);
    c.lineTo(x + w, y);
    c.lineTo(x, y + w / 2);
    c.fill();
  }
  // Raised timber fascia and bevel under the floor.
  for (let i = 0; i <= 350; i++) {
    const f = 440 - Math.floor(i / 2);
    for (const side of [-1, 1]) {
      const x = 400 + i * side;
      rect(x, f, 1, 23, "#321b36");
      rect(x, f, 1, 18, i % 12 < 2 ? "#6e3544" : "#944244");
      rect(x, f, 1, 8, "#bb594a");
      rect(x, f, 1, 3, "#ffbf68");
    }
  }
  diamond(400, 265, 350, "#863e4c");
  diamond(400, 265, 345, "#ffb774");
  diamond(400, 265, 338, "#b45653");
  for (let a = 0; a < 14; a++)
    for (let b = 0; b < 14; b++) {
      const x = 400 + (a - b) * 24,
        y = 109 + (a + b) * 12;
      diamond(x, y, 24, (a + b) % 2 ? "#cb7166" : "#ffcb88");
      diamond(x, y, 22, (a + b) % 2 ? "#de8476" : "#ffe0a1");
    }
  // Rugs are circles in floor space, hence half-height here.
  for (const [w, col] of [
    [156, "#983d52"],
    [152, "#e5a450"],
    [148, "#fff1bf"],
    [145, "#1b686a"],
    [138, "#51bdac"],
    [129, "#187172"],
    [125, "#56bdad"],
    [123, "#349994"],
  ]) {
    ellipse(c, 400, 297, w, w / 2, col);
  }
  for (let i = 0; i < 22; i++) {
    const a = (i * Math.PI) / 11;
    sparkle(
      c,
      Math.round(400 + 134 * Math.cos(a)),
      Math.round(297 + 67 * Math.sin(a)),
      i % 2 ? 3 : 5,
    );
  }
  // Woven medallion. Its short axis follows the floor foreshortening.
  function starweave(px, py, r, fill) {
    c.beginPath();
    for (let n = 0; n < 16; n++) {
      const a = (n * Math.PI) / 8;
      const l = r * (n % 2 ? 0.33 : n % 4 ? 0.71 : 1);
      c.lineTo(px + Math.cos(a) * l, py + (Math.sin(a) * l) / 2);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  for (let n = 0; n < 2; n++) {
    const y = 297 + n * 2;
    ellipse(c, 400, y, 106, 53, n ? "#42a29b" : "#257879");
  }
  ellipse(c, 400, 297, 97, 48, "#37958e");
  starweave(400, 297, 89, "#277a7c");
  starweave(400, 296, 85, "#79c8ac");
  starweave(400, 296, 78, "#4cb1a1");
  for (const side of [-1, 1])
    for (const k of [-1, 1]) {
      for (const [x, y, r] of [
        [65, 31, 8],
        [97, 14, 10],
        [26, 47, 9],
      ]) {
        starweave(400 + side * x, 297 + k * y, r, "#a5d9a4");
      }
    }
  for (const side of [-1, 1])
    for (let i = 0; i <= 350; i++) {
      const x = 400 + side * i,
        y = 90 + Math.floor(i / 2);
      rect(x, y - 148, 1, 150, i % 12 < 2 ? "#573653" : "#724060");
      rect(x, y - 146, 1, 3, "#f89267");
      rect(x, y - 142, 1, 9, "#a7554f");
      rect(x, y - 138, 1, 3, "#d9754b");
      rect(x, y - 131, 1, 2, "#ffc984");
      rect(x, y - 54, 1, 55, i % 12 < 2 ? "#843e45" : "#b86850");
      for (const dy of [-55, -13]) {
        rect(x, y + dy, 1, 13, "#582b43");
        rect(x, y + dy + 2, 1, 5, "#db774d");
        rect(x, y + dy + 2, 1, 2, "#ffca6e");
      }
      if (i % 108 < 9 || i >= 339) {
        rect(x, y - 150, 1, 153, "#47213a");
        rect(x, y - 148, 1, 149, i % 108 < 5 ? "#bd6352" : "#8d4149");
        for (const dy of [-149, -139, -16, -6])
          rect(x, y + dy, 1, 5, "#ffad66");
      }
    }
  for (const side of [-1, 1])
    for (let i = 0; i <= 350; i++) {
      const x = 400 + side * i,
        y =
          -40 +
          Math.floor(i / 2) +
          Math.round(10 * Math.abs(Math.sin((i * Math.PI) / 108)));
      rect(x, y, 1, 3, "#401e38");
      if (i % 22 === 10) {
        rect(x - 1, y + 2, 2, 7, "#5b364f");
        ellipse(c, x, y + 11, 10, 10, "#ffae6559");
        ellipse(c, x, y + 11, 5, 5, i % 44 === 10 ? "#fff3a1" : "#ff8e96");
        ellipse(c, x - 1, y + 9, 2, 2, "#fffcdd");
      }
    }
  // Feather the corners and pool a little honey-coloured light under each lamp.
  c.globalCompositeOperation = "source-atop";
  const pool = (x, y, r, first, last) => {
    const grad = c.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, first);
    grad.addColorStop(1, last);
    rect(x - r, y - r, r * 2, r * 2, grad);
  };
  pool(400, 30, 158, "#ffcf6f88", "#ffac4c00");
  for (const side of [-1, 1]) {
    pool(400 + side * 210, 102, 93, "#ffd38288", "#ffc47800");
    pool(400 + side * 104, 335, 75, "#ffd68888", "#ffd68200");
    for (let i = 0; i < 9; i++) {
      const x = 400 + side * (18 + 39 * i),
        y = 450 - Math.round(Math.abs(x - 400) * 0.5);
      ellipse(c, x, y, 5, 5, "#593049");
      ellipse(c, x, y - 1, 4, 4, "#ee9255");
      ellipse(c, x, y - 1, 2, 2, "#ffeda2");
    }
  }
  return bg;
}

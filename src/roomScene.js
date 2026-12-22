import { colours, light } from "./ingredients";
import { movementMs } from "./navigation";
import { frameView, roomScale } from "./space";
import { advance, clear, distance, facing, route } from "./navigation";

const keys = {
  a: [-1, 0],
  d: [1, 0],
  w: [0, -1],
  s: [0, 1],
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
const circle = (c, x, y, r, fill, ry = r) => {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
  c.fill();
};
function star(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      rad = r * (i % 2 ? 0.52 : 1);
    c.lineTo(x + Math.sin(a) * rad, y - Math.cos(a) * rad);
  }
  c.closePath();
  c.fill();
}
function activity(c, id, base, finish, t, recipe) {
  const r = recipe || {};
  function dust(x, y, width, n, rainbow) {
    for (let i = 0; i < n; i++) {
      c.fillStyle = rainbow
        ? ["#f02c60", "#feea45", "#2adde5", "#9337eb"][i % 4]
        : "#86432e";
      c.fillRect(
        x + Math.sin(i * 6.72) * width,
        y + Math.cos(i * 5.16) * 7,
        rainbow ? 4 : 2,
        2,
      );
    }
  }
  c.clearRect(0, 0, 120, 120);
  if (id === "bakery") {
    const icing =
      colours[r.Icing] ||
      (base === "pink" ? "#ff779c" : base === "lemon" ? "#ffe162" : "#fff9e0");
    circle(c, 60, 87, 49, "#9c505f", 16);
    circle(c, 60, 84, 49, "#fff7e0", 16);
    for (let i = 80; i >= 46; i -= 2) {
      circle(
        c,
        60,
        i,
        38,
        i > 69
          ? "#af5637"
          : i > 65
            ? "#ffe9b8"
            : i > 51
              ? "#c86546"
              : "#ffefcf",
        12,
      );
    }
    for (let i = 0; i < 8; i++)
      circle(
        c,
        29 + i * 9,
        49 + Math.sin(i * 0.46) * 10,
        6,
        icing,
        i % 3 === 1 ? 13 : 7,
      );
    circle(c, 60, 46, 39, icing, 12);
    circle(c, 58, 43, 29, "#ffffff55", 7);
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI) / 4.5;
      circle(c, 60 + 32 * Math.cos(a), 45 + 9 * Math.sin(a), 5, "#fff5dd", 3);
      circle(c, 60 + 32 * Math.cos(a), 43 + 9 * Math.sin(a), 3, "#ff849b", 2);
    }
    if (r.Extras?.includes("Chocolate")) {
      circle(c, 60, 47, 38, "#693222", 10);
      for (let i = 0; i < 8; i++)
        circle(
          c,
          29 + 9 * i,
          50 + 5 * Math.sin(i * 0.45),
          3,
          "#693222",
          5 + 4 * Math.sin(i * 2),
        );
    }
    for (let j = 0; j < 7; j++) {
      const x = 30 + 10 * j,
        y = 68 + 8 * Math.sin(j * 0.53);
      if (r.Pattern?.includes("Dots")) circle(c, x, y, 3, "#ffdd58");
      if (r.Pattern?.includes("Stars")) star(c, x, y, 5, "#ffe854");
      if (r.Pattern?.includes("Swirls")) {
        circle(c, x, y, 5, "#ffe5ed");
        circle(c, x + 1, y - 1, 3, "#e52b6a");
        circle(c, x, y, 1, "#ffd69d");
      }
      if (r.Pattern?.includes("Hearts")) {
        circle(c, x - 2, y - 1, 3, "#ed2c58");
        circle(c, x + 2, y - 1, 3, "#ed2c58");
        circle(c, x, y + 2, 3, "#ed2c58");
      }
    }
    if (r.Extras?.includes("Sprinkles")) dust(58, 45, 32, 26, true);
    if (r.Extras?.includes("Gold dust"))
      for (let i = 0; i < 10; i++)
        star(c, 32 + 6 * i, 49 + 8 * Math.sin(i), 3, "#ffdf28");
    if (finish || r.Fruit)
      for (let i = 0; i < 5; i++) {
        const x = 35 + i * 12,
          y = 42 - Math.sin(i * 0.8) * 10;
        if (finish === "stars") star(c, x, y, 10, "#ffac18");
        else {
          circle(
            c,
            x,
            y,
            7,
            { Blueberries: "#543da9", Kiwi: "#8fd024", Oranges: "#ff8a13" }[
              r.Fruit
            ] || "#ed204e",
          );
          circle(c, x - 2, y - 2, 2, "#ffa8ac");
          circle(c, x + 3, y - 7, 5, "#599447", 2);
        }
      }
  } else if (id === "lab") {
    const color =
      { red: "#ff2739", blue: "#2059ff", cyan: "#26ffff", magenta: "#ff47e6" }[
        base
      ] || "#dcff3f";
    circle(c, 60, 60, 60, "#28164d");
    if (recipe) {
      const hue = colours[light(r.Lights)];
      if (!hue) return;
      c.save();
      c.shadowColor = hue;
      if (r.Effects?.includes("Halo")) c.shadowBlur = 18;
      const radius =
        28 + (r.Effects?.includes("Pulse") ? Math.sin(t * 2) * 6 : 0);
      if (r.Pattern?.includes("Flower")) {
        for (let i = 0; i < 6; i++)
          circle(
            c,
            60 + radius * 0.7 * Math.cos((i * Math.PI) / 3),
            60 + radius * 0.7 * Math.sin((i * Math.PI) / 3),
            radius * 0.46,
            hue,
          );
        circle(c, 60, 60, 10, "#ffb329");
      } else if (r.Pattern?.includes("Moon") || r.Pattern?.includes("Ring")) {
        circle(c, 60, 60, radius, hue);
        circle(
          c,
          r.Pattern.includes("Moon") ? 72 : 60,
          60,
          radius * 0.8,
          "#28164d",
        );
      } else star(c, 60, 60, radius * 1.25, hue);
      c.restore();
      for (let j = 0; j < 12; j++) {
        const angle =
          (j * Math.PI) / 6 + (r.Effects?.includes("Orbit") ? t * 0.9 : 0);
        star(
          c,
          60 + 46 * Math.sin(angle),
          60 + 46 * Math.cos(angle),
          r.Effects?.includes("Twinkle") ? 4 + 2 * Math.sin(t * 3 + j) : 2,
          hue,
        );
      }
      return;
    }
    c.save();
    c.shadowColor = color;
    c.shadowBlur = 14;
    star(c, 60, 62, 36 + 3 * Math.sin(t * 4), color);
    star(c, 60, 62, 26, "#ffffff44");
    c.restore();
    for (let i = 0; i < 7; i++)
      circle(
        c,
        60 + 43 * Math.cos(i * 2 + t),
        60 + 43 * Math.sin(i * 2 + t),
        2,
        color,
      );
  } else {
    c.fillStyle = "#c33062";
    c.save();
    c.rotate(0.21);
    c.fillRect(76, -6, 8, 67);
    c.restore();
    for (let y = 39; y <= 95; y++)
      circle(c, 60, y, 30 - (y - 39) / 8, "#fff7de", 7);
    const fill =
      colours[r.Flavour] ||
      (base === "berry" ? "#ef608c" : base === "peach" ? "#ffad4e" : "#ffdcb6");
    for (let y = 49; y <= 91; y++) circle(c, 60, y, 27 - (y - 39) / 8, fill, 6);
    circle(c, 60, 39, 33, "#bb685e", 8);
    circle(c, 60, 37, 33, "#fff7de", 8);
    circle(c, 60, 37, 26, "#f5bb7e", 5);
    c.fillStyle = "#c33062";
    c.fillRect(72, 23, 8, 16);
    if (!recipe)
      for (let i = 0; i < 5; i++)
        circle(c, 44 + i * 8, 90 + Math.sin(i) * 3, 4, "#5b3541");
    circle(c, 60, 66, 13, "#ae425c");
    star(c, 60, 66, 9, "#ffe38e");
    if (r.Pearls)
      for (let i = 0; i < 9; i++) {
        const x = 45 + (i % 4) * 10,
          y = 90 - Math.floor(i / 4) * 10;
        if (r.Pearls.includes("Jelly")) {
          c.fillStyle = "#ce3b6a";
          c.fillRect(x - 4, y - 4, 8, 8);
        } else
          circle(
            c,
            x,
            y,
            5,
            { Popping: "#fc482f", Lychee: "#fff1d6" }[r.Pearls] || "#492241",
          );
        circle(c, x - 2, y - 2, 1, "white");
      }
    if (r.Toppings?.includes("Cream"))
      for (let n = 0; n < 3; n++)
        circle(c, 60 + n * 2, 36 - n * 6, 24 - n * 8, "#fffbe3", 7);
    if (r.Toppings?.includes("Cocoa dust")) dust(60, 32, 20, 17, false);
    if (r.Toppings?.includes("Stars"))
      for (let i = 0; i < 4; i++)
        star(c, 43 + 12 * i, 30 + 4 * Math.sin(i), 7, "#ffb015");
    if (r.Toppings?.includes("Mint leaf")) {
      circle(c, 48, 23, 6, "#339043", 10);
      circle(c, 39, 29, 9, "#85d637", 4);
    }
    if (finish || r.Toppings?.includes("Bubbles"))
      for (let i = 0; i < 9; i++) {
        const x = 45 + (i % 4) * 10 + Math.sin(i) * 3;
        const y =
          finish === "pearls"
            ? 88 - Math.floor(i / 4) * 10
            : 92 - ((i * 11 + t * 23) % 40);
        circle(c, x, y, 4.7, finish === "pearls" ? "#592e46" : "#fffbdf");
        circle(c, x - 1, y - 1, 1, "white");
      }
  }
}
import { foundation, plan, bench, themes } from "./interiors";
import { loadCast, drawCast } from "./cast";

const shared = new Set([
  "plant",
  "left",
  "right",
  "chair",
  "post",
  "tea",
  "till",
  "display",
  "sunrise",
  "sunset",
  "light",
  "bench",
]);
// Service aisle stops, in projected ground pixels. The first is nearer the
// visitor. Each pause has its own direction and length in seconds.
const shifts = {
  bakery: [
    { x: 274, y: 228, row: 1, hold: 2.3 }, // Whisk by the mixer.
    { x: 352, y: 194, row: 2, hold: 1.5 }, // Turn to Birthday Cake.
  ],
  lab: [
    { x: 264, y: 227, row: 1, hold: 1.7 }, // Sample the flasks.
    { x: 360, y: 187, row: 0, hold: 2.6 }, // Show the vial over the console.
  ],
  studio: [
    { x: 277, y: 220, row: 2, hold: 1.6 }, // Work across the open desk.
    { x: 343, y: 191, row: 0, hold: 2.1 }, // Present the heart.
  ],
  post: [
    { x: 275, y: 227, row: 2, hold: 2.4 }, // Inspect the stamp.
    { x: 348, y: 196, row: 3, hold: 1.2 }, // Check the mail slots.
  ],
  cafe: [
    { x: 274, y: 227, row: 2, hold: 1.8 },
    { x: 348, y: 199, row: 1, hold: 2.1 },
  ],
};

function tendCounter(host, [near, far], seconds, serving, reduced) {
  const span = distance(near, far);
  const travel = span / 29;
  const time = (seconds + travel * 0.46) % (2 * travel + near.hold + far.hold);
  const outward = time < travel + far.hold;
  const stop = outward ? far : near;
  const leg = outward ? time : time - travel - far.hold;
  const fraction = Math.min(1, leg / travel);
  const along = outward ? fraction : 1 - fraction;
  host.x = near.x + (far.x - near.x) * along;
  host.y = near.y + (far.y - near.y) * along;
  host.moving = !serving && !reduced && leg < travel;
  host.walk = ((span * fraction) / 7) * 17; // drawCast advances one pose per 17 units.
  host.row =
    serving || reduced ? 0 : host.moving ? (outward ? 2 : 1) : stop.row;
  host.facing = host.row === 1 ? -1 : 1;
  // Settle before raising the prop and put it down before walking again.
  const held = leg - travel;
  host.working =
    !serving &&
    !reduced &&
    stop.row !== 3 &&
    held > 0.2 &&
    held < stop.hold - 0.2;
  return host.working ? held - 0.2 : seconds;
}

export function roomScene(stage, room, choose, preview) {
  const canvas = stage.querySelector(".room-floor canvas"),
    c = canvas.getContext("2d");
  const talk = stage.querySelector(".room-talk"),
    work = stage.querySelector(".room-work");
  const { id, actor, desk } = room,
    reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const floor = foundation(id),
    props = plan(id),
    art = {};
  for (const o of props) {
    if (art[o.name] || ["work"].includes(o.name)) continue;
    const img = new Image();
    img.src =
      "/world/" + (shared.has(o.name) ? "" : "fittings/") + o.name + ".png";
    art[o.name] = img;
  }
  const ave = { id: "ave", x: 400, y: 378, row: 3, walk: 0 },
    host = { id: actor, x: 300, y: 202, row: 0 };
  const station = props.find((o) => o.name === "work"),
    chat = { x: 311, y: 286 },
    task = { x: station.x, y: station.y + 31 },
    held = new Set();
  let path = [],
    intent,
    frame,
    previous = 0,
    t = 0,
    clock = 0,
    view,
    base,
    recipe,
    finish,
    stopped = false;
  const camera = { x: 400, y: 217 };
  const api = {
    paused: false,
    approach,
    create(next) {
      recipe = next;
      base = "custom";
      finish = null;
    },
    change(node) {
      if (
        [
          "pink",
          "lemon",
          "berry",
          "peach",
          "red",
          "blue",
          "cyan",
          "magenta",
          "mix",
        ].includes(node)
      ) {
        recipe = null;
        base = node;
        finish = null;
      }
      if (["stars", "berries", "pearls", "fizz"].includes(node)) finish = node;
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", reset);
      canvas.removeEventListener("pointerdown", tap);
    },
  };
  const locked = () => api.paused || !!document.querySelector("dialog[open]");
  function fit() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const scale = roomScale(w, h);
    view = frameView(canvas, camera.x, camera.y, w / scale, h / scale);
  }
  const observer = new ResizeObserver(fit);
  observer.observe(canvas);
  fit();
  function open(x, y) {
    if (Math.abs(x - 400) + 2 * Math.abs(y - 265) > 320) return false;
    // Service aisle on the far side of the counter, reserved for its host.
    if (x > 230 && x < 390 && y < 231 - Math.abs(x - 300) * 0.06) return false;
    if (id === "bakery" && Math.hypot(x - 407, 2 * (y - 181)) < 36)
      return false;
    return !props.some(
      (o) =>
        o.rx &&
        ((x - o.x) / (o.rx + 8)) ** 2 +
          ((y - o.y + o.ry * 0.52) / (o.ry + 6)) ** 2 <
          1,
    );
  }
  function approach(node) {
    if (locked()) return;
    held.clear();
    intent = node;
    const goal =
      node === "exit"
        ? { x: 400, y: 410 }
        : node === "cake"
          ? { x: 396, y: 249 }
          : node === "hello"
            ? chat
            : task;
    path = reduced ? [] : route(ave, goal, open);
    if (reduced) Object.assign(ave, goal);
  }
  function tap(e) {
    if (locked()) return;
    canvas.focus({ preventScroll: true });
    const r = canvas.getBoundingClientRect(),
      x = (e.clientX - r.left) / view.scale + view.ox,
      y = (e.clientY - r.top) / view.scale + view.oy;
    if (id === "bakery" && Math.abs(x - 407) < 26 && y > 130 && y < 186)
      return approach("cake");
    if (Math.abs(x - host.x) < 33 && y > host.y - 84 && y < host.y + 7)
      return approach("hello");
    if (Math.abs(x - task.x) < 53 && y > 136 && y < 264) return approach("mix");
    if (Math.abs(x - 310) < 54 && y > 188 && y < 258) return approach("hello");
    held.clear();
    intent = null;
    path = route(ave, { x, y }, open);
  }
  function down(e) {
    if (locked() || e.metaKey || e.altKey || e.ctrlKey) return;
    if (Object.hasOwn(keys, e.key)) {
      held.add(e.key);
      e.preventDefault();
      path = [];
      intent = null;
    } else if (e.key === "Enter" && e.target.tagName !== "BUTTON")
      approach(
        id === "bakery" && distance(ave, { x: 407, y: 181 }) < 65
          ? "cake"
          : distance(ave, chat) < distance(ave, task)
            ? "hello"
            : "mix",
      );
  }
  const up = (e) => held.delete(e.key),
    reset = () => held.clear();
  function position(button, x, y, previousPin) {
    const margin = button.offsetWidth / 2 + 9;
    const left = clamp(
      (x - view.ox) * view.scale,
      margin,
      canvas.clientWidth - margin,
    );
    let top = clamp((y - view.oy) * view.scale, 82, canvas.clientHeight - 99);
    if (
      previousPin &&
      Math.abs(left - previousPin.left) < margin + previousPin.margin
    )
      top = Math.max(top, previousPin.top + 60);
    button.style.left = left + "px";
    button.style.top = top + "px";
    return { left, top, margin };
  }
  function piece(o) {
    const { name, x, y, w, rx, ry } = o;
    if (rx) circle(c, x + 4, y - ry * 0.44, rx + 5, "#39152f38", ry);
    if (name === "work") {
      bench(c, id, x, y);
      if (desk) {
        c.save();
        c.translate(x, y - 68);
        c.transform(1, -0.48, 1, 0.48, 0, 0);
        c.fillStyle = "#502239";
        c.fillRect(-21, -14, 42, 31);
        c.fillStyle = "#fff2ca";
        c.fillRect(-20, -14, 40, 28);
        c.fillStyle = "#bc6f60";
        if (id === "post") {
          c.fillRect(10, -11, 7, 7);
          c.fillRect(-14, 1, 20, 2);
          c.fillRect(-14, 6, 16, 2);
        } else {
          c.fillRect(-1, -14, 2, 28);
          for (let i = -8; i <= 8; i += 5) {
            c.fillRect(-16, i, 13, 1);
            c.fillRect(3, i, 13, 1);
          }
        }
        c.restore();
      } else {
        if (id === "lab") {
          c.save();
          c.globalCompositeOperation = "lighter";
          circle(c, x, y - 80, 37, "#64fff930");
          c.restore();
        }
        c.save();
        c.shadowColor = "#542034aa";
        c.shadowBlur = 3;
        c.shadowOffsetY = 2;
        c.drawImage(preview, x - 28, y - 110, 56, 56);
        c.restore();
      }
      return;
    }

    const img = art[name];
    if (!img.naturalWidth) return;
    const h = Math.round((w * img.height) / img.width);
    c.save();
    if (ave.y < y - 5 && ave.y > y - h && Math.abs(x - ave.x) < w * 0.5 + 9)
      c.globalAlpha = 0.52;
    c.drawImage(img, Math.round(x - w / 2), y - h, w, h);
    c.restore();
    if (["flasks", "console", "oven", "brewer", "light"].includes(name)) {
      const g = c.createRadialGradient(x, y - h * 0.55, 0, x, y - h * 0.55, 42);
      g.addColorStop(0, (id === "lab" ? "#83faff" : "#ffbb59") + "4a");
      g.addColorStop(1, "#fff1ac00");
      c.save();
      c.globalCompositeOperation = "lighter";
      circle(c, x, y - h * 0.55, 42 + Math.sin(t * 3) * 2, g);
      c.restore();
    }
    if (name === "oven" || name === "brewer" || name === "reactor") {
      for (let i = 0; i < 5; i++) {
        const phase = (t * 0.4 + i * 0.21) % 1;
        circle(
          c,
          x + Math.sin(phase * 7) * 6,
          y - h + 6 - 34 * phase,
          1 + phase * 3,
          name === "reactor" ? "#88fafa99" : "#fff6d79a",
        );
      }
    }
  }
  function paint(now) {
    const dt = movementMs(now - previous, path.length > 0) / 1000;
    previous = now;
    const frozen = locked();
    if (!reduced) t += dt;
    const old = { ...ave };
    if (frozen) reset();
    else if (held.size) {
      let dx = 0,
        dy = 0;
      for (const key of held) {
        dx += keys[key][0];
        dy += keys[key][1];
      }
      const speed = (dt * 138) / (Math.hypot(dx, dy) || 1);
      const next = { x: ave.x + dx * speed, y: ave.y + dy * speed };
      if (clear(ave, next, open)) Object.assign(ave, next);
      else if (clear(ave, { x: next.x, y: ave.y }, open)) ave.x = next.x;
      else if (clear(ave, { x: ave.x, y: next.y }, open)) ave.y = next.y;
    } else {
      if (path.length && !advance(ave, path, dt * 138, open))
        path = route(ave, path.at(-1), open);
      if (!path.length && intent) {
        const node = intent;
        intent = null;
        ave.row = 3;
        choose(node === "exit" ? "/lane" : node);
      }
    }
    if (
      !frozen &&
      ave.y >= 405 &&
      old.y < ave.y &&
      Math.abs(ave.x - 400) < 30
    ) {
      choose("/lane");
      return;
    }
    const moved = distance(ave, old);
    ave.moving = moved > 0.001;
    ave.walk += moved;
    if (ave.moving) ave.row = facing(ave.row, ave.x - old.x, ave.y - old.y);
    // Ave has the host's attention until she leaves the service point.
    // Pausing the schedule keeps the return to work at exactly the same feet.
    const serving = distance(ave, chat) < 30;
    if (!frozen && !reduced && !serving) clock += dt;
    const hostTime = tendCounter(host, shifts[id], clock, serving, reduced);
    const { w, h } = view;
    for (const [axis, pos, size, centre] of [
      ["x", ave.x, w, 400],
      ["y", ave.y - 73, h, 217],
    ]) {
      const margin = size * (axis === "x" ? 0.145 : 0.13),
        limit = Math.max(0, ((axis === "x" ? 800 : 520) - size) / 2);
      const goal = clamp(
        clamp(camera[axis], pos - margin, pos + margin),
        centre - limit,
        centre + limit,
      );
      camera[axis] +=
        (goal - camera[axis]) * (reduced ? 1 : 1 - Math.exp(-dt * 12));
    }
    view.ox = Math.round(camera.x - w / 2);
    view.oy = Math.round(camera.y - h / 2);
    // Pan only while creating. Keep the established room scale.
    if (
      document.documentElement.hasAttribute("data-phone") &&
      (stage.querySelector(".story-talk[open] .work-frame") ||
        (w <= h && stage.querySelector(".creative-desk[open]")))
    ) {
      if (w > h) {
        view.ox = Math.round(station.x - w * 0.25);
        view.oy = Math.round(station.y - 82 - h * 0.48);
      } else {
        const ribbon = stage.querySelector(
          ".story-talk[open],.creative-desk[open]",
        );
        const available =
          (ribbon.getBoundingClientRect().top -
            canvas.getBoundingClientRect().top) /
          view.scale;
        view.ox = Math.round(station.x - w * 0.58);
        view.oy = Math.round(station.y - (desk ? 68 : 82) - available * 0.52);
      }
    }
    c.setTransform(1, 0, 0, 1, -view.ox, -view.oy);
    c.drawImage(floor, -350, -300);
    if (!desk) activity(preview.getContext("2d"), id, base, finish, t, recipe);
    if (path.length) {
      let a = ave;
      for (const point of path) {
        const d = distance(a, point);
        for (let i = 12; i < d; i += 13)
          circle(
            c,
            a.x + ((point.x - a.x) * i) / d,
            a.y + ((point.y - a.y) * i) / d,
            2,
            "#fff6c3",
          );
        a = point;
      }
    }
    const list = [...props, ave, host];
    if (id === "bakery") {
      const cake = {
        id: "cake",
        x: 407,
        y: 181,
        row: 0,
        working: !!finish || frozen,
      };
      list.push(cake);
      const medal = stage.querySelector(".cake-medal");
      if (medal && !medal.hidden) {
        const brush = medal.getContext("2d");
        brush.clearRect(0, 0, 120, 120);
        brush.save();
        brush.scale(2, 2);
        drawCast(brush, { ...cake, x: 30, y: 54 }, t);
        brush.restore();
      }
    }
    for (const o of list.sort((a, b) => a.y - b.y)) {
      if (o.id) drawCast(c, o, o === host ? hostTime : t);
      else piece(o);
    }
    for (let i = 0; i < 22; i++) {
      const x = 400 + Math.sin(i * 2.4 + t * 0.14) * 254,
        y = 195 + Math.sin(i * 7.2 + t * 0.5) * 115;
      circle(c, x, y, 1 + Math.sin(t * 2 + i) * 0.6, themes[id][3] + "ba");
    }
    const hostPin = position(talk, 310, 89);
    position(work, station.x, station.y - 140, hostPin);
    Object.assign(canvas.dataset, {
      x: Math.round(ave.x),
      y: Math.round(ave.y),
      ox: view.ox,
      oy: view.oy,
      row: ave.row,
      hostPose: serving
        ? "greet"
        : host.moving
          ? "walk"
          : host.working
            ? "work"
            : "idle",
      hostRow: host.row,
      hostX: Math.round(host.x),
      hostY: Math.round(host.y),
      activity: finish || base || "",
    });
    frame = requestAnimationFrame(paint);
  }
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", reset);
  canvas.addEventListener("pointerdown", tap);
  loadCast(["ave", actor, ...(id === "bakery" ? ["cake"] : [])])
    .catch(() => {
      if (!stopped) {
        stage.querySelector(".room-status").textContent =
          "Some characters could not load. You can still play or reload to try again.";
      }
    })
    .then(() => {
      if (!stopped) frame = requestAnimationFrame(paint);
    });
  return api;
}

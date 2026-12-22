import { plazaItems, plazaGround, drawPlaza } from "./plaza";
import {
  courtyard,
  drawBoundary,
  insideCourt,
  exitGate,
  laneGate,
  gardenGate,
} from "./courtyard";
import Library from "./Library";
import {
  movementMs,
  route,
  advance,
  clear,
  distance as dist,
  facing,
} from "./navigation";
import { bridge } from "./surface";
import { frameView, roomScale } from "./space";
import { drawFriend } from "./friends";
import { createPeople } from "./people";
import {
  laneOrigin,
  outdoorStops,
  streetStart,
  doorstep,
  brookX,
  worldWidth,
  worldHeight,
  wrap,
  nearest,
  nearPoint,
} from "./village";
import { encounters } from "./dialogue";
import React, { useEffect, useRef, useState } from "react";
import { scenery, ground, ellipse, streets } from "./scenery";
import { books, featuredBook } from "./catalog";

const directions = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
};
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const round = Math.round;

export default function World({
  plaza,
  season,
  onStation,
  shop,
  lane,
  notice,
  go,
  cross,
  returnFrom,
}) {
  const live = useRef();
  live.current = { season, onStation };
  const board = useRef();
  useEffect(() => {
    if (notice) board.current.showModal();
  }, [notice]);
  const stage = useRef(),
    canvas = useRef(),
    action = useRef();
  const [ready, markReady] = useState(false);
  const [failed, fail] = useState(false);
  const spots = shop
    ? [
        ...books.map((book, i) => ({
          book,
          x: [400, 293, 507, 400][i],
          y: [162, 245, 245, 343][i],
          to: book.path,
          label: book.title,
        })),
        { x: 400, y: 406, to: "/", label: "Leave bookshop" },
      ]
    : plaza
      ? [...(season?.scene?.stations || plazaItems), exitGate]
      : outdoorStops;
  const friends = encounters.filter(
    (a) => a.scene === (shop ? "shop" : "square"),
  );
  useEffect(() => {
    const el = canvas.current,
      c = el.getContext("2d");
    if (!c) {
      fail(true);
      return;
    }
    const people = createPeople(shop, go);
    if (plaza) people.actors.length = 0;
    const looping = !shop && !plaza;
    let district = plaza ? "/plaza" : lane ? "/lane" : "/";
    const { items, bg } = shop
      ? { items: scenery(true, false), bg: ground(true, false) }
      : plaza
        ? courtyard(spots)
        : streets();
    let scene = season?.scene;
    let groundStyle = season?.ground;
    function paintDistrict() {
      scene?.load?.();
      if (plaza)
        (scene?.ground || plazaGround)(bg.getContext("2d"), groundStyle);
    }
    if (!shop) {
      paintDistrict();
    }
    const ave = shop
        ? { x: 400, y: 395, row: 3 }
        : plaza
          ? returnFrom === "/lane"
            ? { x: 154, y: 336, row: 2 }
            : { x: 384, y: 348, row: 0 }
          : streetStart(lane, returnFrom),
      keys = new Set();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const outside = !shop;
    const localX = (x) => (looping ? wrap(x, worldWidth) : x);
    const localY = (y) => (looping ? wrap(y, worldHeight) : y);
    const closest = (p) => (looping ? nearPoint(p, ave) : p);
    const height = (x, y) =>
      looping ? bridge.height(localX(x), localY(y)) : 0;
    // Only edge-straddling footprints need copies in canonical collision space.
    const solids = items.flatMap((o) => {
      if (!looping) return [o];
      const row = [o];
      if (o.x < o.w) row.push({ ...o, x: o.x + worldWidth });
      if (o.x + o.w > worldWidth) row.push({ ...o, x: o.x - worldWidth });
      if (o.y < o.h * 1.6)
        row.push(...row.map((v) => ({ ...v, y: v.y + worldHeight })));
      if (o.y + o.h * 0.4 > worldHeight)
        row.push(...row.map((v) => ({ ...v, y: v.y - worldHeight })));
      return row;
    });
    const cells = new Map();
    const cellSize = 64,
      columns = Math.ceil(worldWidth / cellSize);
    const cell = (x, y) =>
      Math.floor(y / cellSize) * columns + Math.floor(x / cellSize);
    for (const o of solids) {
      o.building = [
        "shop",
        "arcade",
        "bakery",
        "studio",
        "lab",
        "cafe",
        "post-office",
      ].includes(o.name);
      if (!o.w) continue;
      for (
        let y = Math.max(
          0,
          Math.floor((o.y - (o.building ? 110 : o.h * 1.6)) / cellSize),
        );
        y <= Math.floor((o.y + o.h) / cellSize);
        y++
      ) {
        for (
          let x = Math.max(0, Math.floor((o.x - o.w) / cellSize));
          x <= Math.floor((o.x + o.w) / cellSize);
          x++
        ) {
          const key = y * columns + x;
          if (!cells.has(key)) cells.set(key, []);
          cells.get(key).push(o);
        }
      }
    }
    const empty = [];
    const open = (px, py) => {
      const x = localX(px),
        y = localY(py);
      if (shop && Math.abs(x - 400) + 2 * Math.abs(y - 265) > 318) return false;
      if (
        shop &&
        spots.some(
          (s) =>
            s.book && Math.abs(x - s.x) < 33 && Math.abs(y - s.y - 15) < 18,
        )
      )
        return false;
      if (plaza && !insideCourt(x, y)) return false;
      if (looping && !bridge.open(x, y)) return false;
      if (
        people.actors.some(
          (a) => ((x - a.x) / 26) ** 2 + ((y - a.y) / 15) ** 2 < 1,
        )
      )
        return false;
      return !(cells.get(cell(x, y)) ?? empty).some((o) =>
        o.building
          ? Math.abs(x - o.x) < o.w && y > o.y - 110 && y < o.y
          : ((x - o.x) / o.w) ** 2 + ((y - o.y + o.h * 0.6) / o.h) ** 2 < 1,
      );
    };
    const sprites = {};
    let active = true,
      frame,
      points = [],
      guided = false,
      row = ave.row,
      last = 0,
      elapsed = 0,
      walk = 0,
      cameraX = shop ? 400 : ave.x,
      cameraY = shop ? 258 : ave.y - 118,
      ox,
      oy,
      arrival;
    const load = async (name, url = "/world/" + name + ".png") => {
      const img = new Image();
      img.src = url;
      await img.decode();
      sprites[name] = img;
    };
    const controls = [...stage.current.querySelectorAll(".pin")];
    function resize() {
      const { clientWidth: w, clientHeight: h } = el;
      const zoom = roomScale(w, h);
      const frame = frameView(el, cameraX, cameraY, w / zoom, h / zoom);
      ox = frame.ox;
      oy = frame.oy;
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    const plan = (goal, exact = false) =>
      route(
        ave,
        goal,
        open,
        looping && !exact ? nearPoint : null,
        shop ? Infinity : 20000,
      );
    function headTo(x, y, to, exact = false) {
      if (people.busy()) return;
      keys.clear();
      guided = false;
      // A tap refers to the visible image. A sign or tour uses the nearest copy.
      const goal = exact ? { x, y } : closest({ x, y });
      if (outside && !open(goal.x, goal.y)) {
        // Aim at the nearest accessible edge of a solid, including the brook.
        let best = Infinity;
        const centre = { ...goal };
        for (let radius = 5; radius <= 120; radius += 5) {
          for (let k = 0; k < 24; k++) {
            const angle = (k * Math.PI) / 12;
            const candidate = {
              x: centre.x + radius * Math.cos(angle),
              y: centre.y + radius * Math.sin(angle),
            };
            if (!open(candidate.x, candidate.y)) continue;
            const d = dist(ave, candidate);
            if (d < best) {
              best = d;
              Object.assign(goal, candidate);
            }
          }
          if (Number.isFinite(best)) break;
        }
      }
      points = plan(goal, exact);
      const end = points.at(-1) ?? ave;
      arrival =
        shop || dist(end, looping ? nearPoint(goal, end) : goal) < 1
          ? to
          : null;
    }
    function greet(actor) {
      keys.clear();
      points = [];
      arrival = null;
      row = closest(actor).x > ave.x ? 2 : 1;
      people.talk(actor);
    }
    action.current = (s) => {
      if (s.id) {
        const actor = people.actors.find((a) => a.id === s.id);
        return headTo(
          actor.x + (ave.x >= closest(actor).x ? 37 : -37),
          actor.y + 4,
          actor,
        );
      }
      if (!shop) {
        if (s.exit) return headTo(38, 330, "/lane");
        if (s.station) return headTo(s.x, s.y + 36, s);
        if (s.to === "/lane") return headTo(laneOrigin + 130, 330);
        if (s.to === "/") return headTo(555, 335);
        const door = doorstep(s.to);
        if (door) return headTo(door.x, door.y, s.to);
      }
      headTo(s.x, s.y + (s.to === "/" ? -9 : s.book && shop ? 61 : 43), s.to);
    };
    const available = (item) =>
      !live.current.season?.scene?.hidden?.(item, live.current.season);
    function tap(e) {
      const r = el.getBoundingClientRect();
      const px = ((e.clientX - r.left) * el.width) / r.width + ox,
        py = ((e.clientY - r.top) * el.height) / r.height + oy,
        x = localX(px),
        y = localY(py);
      const actor = people.actors.find(
        (a) => Math.abs(x - a.x) < 24 && y >= a.y - 68 && y <= a.y + 6,
      );
      if (actor) return action.current(actor);
      if (!shop) {
        if (Math.abs(x - (laneOrigin + 645)) < 20 && y > 490 && y < 545)
          return action.current(spots.find((s) => s.to === "/links"));
        if (plaza && x < 96 && y >= 244 && y <= 360)
          return action.current(exitGate);
        if (
          looping &&
          Math.abs(x - laneGate.x) < 55 &&
          y > laneGate.y - 93 &&
          y <= laneGate.y + 12
        )
          return action.current(laneGate);
        const stop = spots.find(
          (a) =>
            available(a) &&
            (a.station
              ? Math.abs(x - a.x) < a.w + 12 && y < a.y + 12 && y > a.y - a.rise
              : a.name &&
                Math.abs(x - a.x) < 80 &&
                y < a.y + 15 &&
                y > a.y - 120),
        );
        if (stop) return action.current(stop);
      }
      if (shop) {
        const shelf = items.find(
          (o) =>
            ["left", "right", "sunrise", "sunset"].includes(o.name) &&
            Math.abs(x - o.x) < 48 &&
            y < o.y &&
            y > o.y - 120,
        );
        if (shelf) return headTo(shelf.x, shelf.y + 32, "/books");
      }
      if (looping && Math.abs(x - 418) < 106 && y > 40 && y < 255)
        return action.current(spots[0]);
      if (looping && Math.abs(x - 166) < 97 && y > 61 && y < 222)
        return action.current(spots[2]);
      headTo(px, looping ? py + bridge.groundY(x, y) - y : py, undefined, true);
    }
    function down(e) {
      if (
        people.busy() ||
        document.querySelector(
          "dialog[open],.atlas[open],.counter-book[open],.trail-book[open]",
        )
      )
        return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (directions[e.key]) {
        e.preventDefault();
        guided = false;
        keys.add(e.key);
        points = [];
        arrival = null;
      }
      if (
        (e.key === "Enter" || e.key === " ") &&
        e.target.tagName !== "BUTTON" &&
        e.target.tagName !== "A"
      ) {
        const nearest = [
          ...spots
            .filter(available)
            .map((s) => (!looping ? s : { ...s, ...doorstep(s.to) })),
          ...people.actors,
        ].sort((a, b) => dist(closest(a), ave) - dist(closest(b), ave))[0];
        const near = dist(closest(nearest), ave) < 76 ? nearest : null;
        if (near) {
          e.preventDefault();
          near.id ? greet(near) : action.current(near);
        }
      }
    }
    const up = (e) => keys.delete(e.key),
      blur = () => keys.clear();
    function followGuide(event) {
      const spot = spots.find((s) => s.to === event.detail);
      if (spot && available(spot)) {
        action.current(spot);
        guided = points.length > 0;
      } else if (event.detail === null && guided) {
        guided = false;
        points = [];
        arrival = null;
      }
    }
    if (outside) window.addEventListener("ave-walk", followGuide);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    el.addEventListener("pointerdown", tap);
    function draw(now) {
      if (!active) return;
      if (
        el.dataset.x &&
        document.querySelector(
          "dialog[open],.atlas[open],.counter-book[open],.trail-book[open]",
        )
      ) {
        last = now;
        frame = requestAnimationFrame(draw);
        return;
      }
      if (!el.dataset.x) markReady(true);
      const dt = movementMs(now - last, points.length > 0);
      last = now;
      elapsed += dt;
      const t = reduced ? 0 : elapsed * 0.001;
      if (!plaza)
        people.tick(dt, looping ? nearPoint(ave, { x: 400, y: 335 }) : ave);
      if (
        outside &&
        (groundStyle !== live.current.season?.ground ||
          scene !== live.current.season?.scene)
      ) {
        scene = live.current.season?.scene;
        groundStyle = live.current.season?.ground;
        paintDistrict();
      }
      const start = { ...ave };
      const speed = dt * 0.138;
      if (points.length) {
        const goal = points.at(-1);
        if (!advance(ave, points, speed, open)) {
          points = plan(goal, true);
          if (outside && dist(points.at(-1) ?? ave, goal) > 1) arrival = null;
        }
      } else if (arrival) {
        if (arrival.station) {
          const id = arrival.station;
          arrival = null;
          live.current.onStation?.(id);
        } else if (arrival.id) greet(arrival);
        else {
          go(arrival);
          return;
        }
      } else if (keys.size) {
        let dx = 0,
          dy = 0;
        for (const key of keys) {
          dx += directions[key][0];
          dy += directions[key][1];
        }
        const rate = speed / (Math.hypot(dx, dy) || 1);
        const x = ave.x + dx * rate,
          y = ave.y + dy * rate;
        if (clear(ave, { x, y }, open)) {
          ave.x = x;
          ave.y = y;
        } else if (dx && clear(ave, { x, y: ave.y }, open)) ave.x = x;
        else if (dy && clear(ave, { x: ave.x, y }, open)) ave.y = y;
      }
      const len = dist(start, ave);
      if (len > 0.001) {
        row = facing(row, ave.x - start.x, ave.y - start.y);
        walk += len;
      }
      if (
        shop &&
        ave.y >= 405 &&
        ave.y > start.y &&
        Math.abs(ave.x - 400) < 30
      ) {
        go("/");
        return;
      }
      if (
        plaza &&
        keys.size &&
        ave.x <= 39 &&
        ave.x < start.x &&
        Math.abs(ave.y - 330) <= 30
      ) {
        go("/lane");
        return;
      }
      if (looping && keys.size && ave.y < start.y) {
        const entry = spots.find((s) => {
          const place = doorstep(s.to);
          const door = place && closest(place);
          return (
            door &&
            Math.abs(ave.x - door.x) < 20 &&
            start.y > door.y - 9 &&
            ave.y <= door.y - 9
          );
        });
        if (entry) {
          go(entry.to);
          return;
        }
      }
      const area = localX(ave.x) >= laneOrigin ? "/lane" : "/";
      if (looping && district !== area) {
        district = area;
        cross(area);
      }
      const w = el.width,
        h = el.height;
      // A soft dead zone keeps idle breathing and tiny course corrections off the camera.

      const follow = (current, focus, band, low, high) => {
        const desired = clamp(current, focus - band, focus + band);
        return clamp(
          current + (desired - current) * (1 - Math.exp(-dt / 55)),
          outside ? -Infinity : low,
          outside ? Infinity : high,
        );
      };
      cameraX = follow(
        cameraX,
        ave.x,
        w * 0.225,
        w / 2 - 200,
        1000 + (shop ? 0 : laneOrigin) - w / 2,
      );
      cameraY = follow(
        cameraY,
        ave.y - (shop ? 62 : Math.min(118, h * 0.18)),
        h * 0.18,
        h / 2 - 150,
        650 - h / 2,
      );
      if (plaza) {
        const marginX = Math.max(115, (w - laneOrigin) / 2);
        cameraX = clamp(cameraX, w / 2 - marginX, laneOrigin + marginX - w / 2);
        cameraY = clamp(cameraY, h / 2 - 192, worldHeight + 120 - h / 2);
      }
      ox = round(cameraX - w / 2);
      oy = round(cameraY - h / 2);
      el.dataset.lift = height(ave.x, ave.y).toFixed(2);
      el.dataset.ox = ox;
      el.dataset.oy = oy;
      el.dataset.x = round(ave.x);
      el.dataset.row = row;
      if (outside) {
        el.dataset.localX = localX(round(ave.x));
        el.dataset.localY = localY(round(ave.y));
      }
      el.dataset.area = shop ? "shop" : district.slice(1) || "square";
      el.dataset.y = round(ave.y);
      c.setTransform(1, 0, 0, 1, -ox, -oy);
      const copies = [];
      if (shop) c.drawImage(bg, -200, -150);
      else if (plaza) {
        drawBoundary(c, bg, sprites, scene);
        copies.push({ dx: 0, dy: 0 });
      } else {
        // Include a generous apron for canopies, shadows, and overhanging roofs.
        const firstX = Math.floor((ox - 185) / worldWidth) * worldWidth;
        const firstY = Math.floor((oy - 60) / worldHeight) * worldHeight;
        for (let dy = firstY; dy <= oy + h + 300; dy += worldHeight) {
          for (let dx = firstX; dx <= ox + w + 185; dx += worldWidth) {
            c.drawImage(bg, dx, dy);
            copies.push({ dx, dy });
          }
        }
      }
      // Keep the canvas actor readable when a projected HTML control crosses its silhouette.
      const cssWidth = el.clientWidth,
        cssHeight = el.clientHeight;
      const playerX = ((ave.x - ox) * cssWidth) / w,
        playerY = ((ave.y - height(ave.x, ave.y) - 34 - oy) * cssHeight) / h;
      for (const [i, b] of controls.entries())
        if (!shop) {
          const item = spots[i];
          const hidden =
            item.district !== district ||
            !available(item) ||
            (item.station?.startsWith("gift-") &&
              !live.current.season?.collectibles);
          if (b.hidden !== hidden) b.hidden = hidden;
        }
      const sizes = controls.map((b) => [b.offsetWidth, b.offsetHeight]);
      controls.forEach((b, i) => {
        if (b.hidden) return;
        const pos = !looping
          ? { ...spots[i] }
          : nearPoint(spots[i], { x: cameraX, y: cameraY });
        if (spots[i].to === "/plaza") pos.y -= 47;
        pos.y += spots[i].pinOffset || 0;
        if (spots[i].clue != null) pos.y -= 14;
        if (spots[i].station?.startsWith("gift-")) pos.y += 23;
        const px = ((pos.x - ox) * el.clientWidth) / w;
        const limit = sizes[i][0] / 2 + 7;
        const edge =
          px < limit ||
          px > el.clientWidth - limit ||
          (outside && (pos.y < oy + 0.13 * h || pos.y > oy + 0.87 * h));
        if (spots[i].station || spots[i].exit || spots[i].to === "/plaza") {
          const screenY = ((pos.y - oy) * cssHeight) / h;
          const clipped = edge || screenY < 80 || screenY > cssHeight - 80;
          b.style.visibility = clipped ? "hidden" : "";
          if (clipped) return;
        }
        const left =
          edge && outside
            ? px < cssWidth / 2
              ? limit
              : cssWidth - limit
            : clamp(px, limit, cssWidth - limit);
        b.style.left = left + "px";
        b.classList.toggle("edge", edge);
        b.dataset.direction = px < cssWidth / 2 ? "west" : "east";
        const top =
          edge && !shop
            ? district === "/lane"
              ? [22, 36, 50, 64, 78, 83][i - 4]
              : [36, 50, 22, 78][i]
            : ((pos.y - oy) * 100) / h;
        b.style.top = top + "%";
        const over =
          Math.abs(playerX - left) < sizes[i][0] / 2 + (18 * cssWidth) / w &&
          Math.abs(playerY - (cssHeight * top) / 100) <
            sizes[i][1] / 2 + (21 * cssHeight) / h;
        b.classList.toggle("passing", over);
      });
      function player() {
        const x = round(ave.x),
          y = round(ave.y - height(ave.x, ave.y));
        ellipse(c, x + 2, y, 20, 6, "#572f4544");
        ellipse(c, x, y, 12, 3, "#56294065");
        const col = len
          ? Math.floor(walk / 17) % 4
          : t % 4 > 3.88
            ? 3
            : [0, 1, 2, 1][Math.floor(t * 2) % 4];
        c.drawImage(
          sprites[len ? "ave" : "ave-idle"],
          48 * col,
          row * 56,
          48,
          56,
          x - 30,
          y - 68,
          60,
          70,
        );
        if (district === "/plaza")
          (scene?.outfit || live.current.season?.outfit)?.(c, x, y - 35, row);
      }
      const drawList = [{ y: ave.y, draw: player }];
      if (shop) drawList.push(...items, ...people.actors);
      el.dataset.guide = guided && points.length ? "taco" : "";
      if (guided && points.length) {
        // Sample the same collision-tested polyline a few steps ahead. This
        // keeps Taco's shadow attached to the bridge even on its angled ramp.
        const taco = {
          id: "taco",
          x: ave.x,
          y: ave.y,
          facing: row === 1 ? -1 : 1,
          moving: true,
        };
        let remaining = 51;
        for (const point of points) {
          const length = dist(taco, point);
          if (length < 0.01) continue;
          const portion = Math.min(remaining / length, 1);
          const dx = point.x - taco.x;
          if (Math.abs(dx) > 1) taco.facing = Math.sign(dx);
          taco.x += dx * portion;
          taco.y += (point.y - taco.y) * portion;
          remaining -= length * portion;
          if (remaining < 0.01) break;
        }
        const foot = taco.y;
        taco.y -= height(taco.x, foot);
        taco.moving = remaining < 0.01;
        drawList.push({
          y: foot,
          draw: () => {
            c.save();
            c.globalAlpha = clamp((dist(taco, ave) - 12) / 20, 0, 1);
            drawFriend(c, taco, t, false);
            c.restore();
          },
        });
      }
      for (const { dx, dy } of copies) {
        if (looping)
          for (let i = 0; i < 38; i++) {
            const sy = wrap(i * 39 + t * 22, worldHeight);
            ellipse(
              c,
              dx + brookX(sy) + 26 * Math.sin(i * 3.41),
              dy + sy,
              5,
              1,
              "#edffff88",
            );
          }
        c.save();
        c.translate(dx, dy);
        if (looping) bridge.back(c, t);
        c.restore();
        // A single ordered list keeps Ave, the rail and neighbours in depth
        // order even when a canopy and its trunk lie on opposite map edges.
        if (looping) {
          const gate = {
            ...laneGate,
            x: laneGate.x + dx,
            y: laneGate.y + dy,
            prop: "arch",
            size: 109,
          };
          drawList.push({
            ...gate,
            draw: () =>
              (scene?.gate || gardenGate)(
                c,
                gate,
                t,
                live.current.season,
                ave,
                sprites,
              ),
          });
        }
        if (plaza)
          for (const o of scene?.scenery || []) {
            const x = o.x + dx,
              y = o.y + dy;
            if (
              x + o.size < ox ||
              x - o.size > ox + w ||
              y < oy - 10 ||
              y > oy + h + o.size * 1.3
            )
              continue;
            drawList.push({ ...o, x, y });
          }
        for (const o of items) {
          const x = o.x + dx,
            y = o.y + dy;
          if (
            x < ox - 185 ||
            x > ox + w + 185 ||
            y < oy - 60 ||
            y > oy + h + 300
          )
            continue;
          drawList.push({ ...o, x, y });
        }
        const translated = (draw) => () => {
          c.save();
          c.translate(dx, dy);
          draw();
          c.restore();
        };
        for (const actor of people.actors)
          drawList.push({
            y: actor.y + dy,
            draw: translated(() => actor.draw(c, t)),
          });
        drawList.push({
          y: bridge.frontY + dy,
          draw: translated(() => looping && bridge.front(c, t)),
        });
      }
      if (points.length) {
        let from = ave;
        for (const point of points) {
          const span = dist(from, point);
          for (let d = 13; d < span; d += 14) {
            const x = from.x + ((point.x - from.x) * d) / span,
              y = from.y + ((point.y - from.y) * d) / span;
            ellipse(c, x, y - height(x, y), 2, 1.6, "#fff7dd");
          }
          from = point;
        }
        const { x, y } = points.at(-1);
        ellipse(c, x, y - height(x, y), 7, 4, "#b44260");
        ellipse(c, x, y - height(x, y), 5, 3, "#ffe8b5");
      }
      for (const o of drawList.sort((a, b) => a.y - b.y)) {
        if (!available(o)) continue;
        if (o.station || o.prop) {
          (scene?.draw || live.current.season?.renderStation || drawPlaza)(
            c,
            o,
            t,
            live.current.season,
            ave,
          );
          continue;
        }
        if (o.draw) {
          o.draw(c, t);
          continue;
        }
        const { x, y, name, scale: s } = o,
          img = sprites[name];
        ellipse(c, x + 4, y - o.h * 0.46, o.w * 1.15, o.h, "#6135493d");
        const sway = ["tree", "apple", "pine"].includes(name)
          ? round(Math.sin(t * 1.6 + localX(x)))
          : 0;
        if (
          ave.y < y &&
          Math.abs(ave.x - x) < (img.width * s) / 2 + 10 &&
          ave.y > y - img.height * s &&
          [
            "shop",
            "arcade",
            "tree",
            "left",
            "right",
            "apple",
            "pine",
            "lab",
            "bakery",
            "studio",
            "cafe",
            "post-office",
          ].includes(name)
        )
          c.globalAlpha = outside ? 0.24 : 0.48;
        c.drawImage(
          img,
          round(x - (img.width * s) / 2) + sway,
          round(y - img.height * s),
          round(img.width * s),
          round(img.height * s),
        );
        c.globalAlpha = 1;
        if (["lamp", "light", "hearth"].includes(name)) {
          const v = y - (name === "lamp" ? 65 : 32);
          const halo = c.createRadialGradient(x, v, 0, x, v, 55);
          halo.addColorStop(0, "#ffd85d77");
          halo.addColorStop(1, "#ffb84300");
          ellipse(c, x, v, 55, 55, halo);
        }
        if (name === "shop") {
          c.imageSmoothingEnabled = true;
          c.drawImage(sprites.feature, x - 46, y - 58, 29, 30);
          c.imageSmoothingEnabled = false;
        }
        if (name === "fountain")
          for (let i = 0; i < 22; i++) {
            const a = i * 7.23,
              p = (i * 0.43 + t * 1.55) % 1;
            ellipse(
              c,
              x + Math.sin(a) * (19 + 12 * p),
              y - 67 + p * p * 29 + Math.cos(a) * 7,
              1,
              2,
              "#ecffffdd",
            );
          }
      }

      if (shop)
        for (let i = 0; i < 32; i++) {
          const angle = i * 1.72 + t * 0.18;
          ellipse(
            c,
            400 + 274 * Math.cos(angle),
            172 + 97 * Math.sin(angle * 3),
            1,
            1,
            "#fff0acbb",
          );
        }
      const weather = scene?.weather || live.current.season?.weather;
      if (weather && plaza)
        for (const { dx, dy } of copies) {
          if (
            dx < ox + w &&
            dx + worldWidth > ox &&
            dy + worldHeight > oy &&
            dy < oy + h
          )
            weather(c, dx, dy, t);
        }
      if (looping)
        for (const { dx, dy } of copies)
          for (let i = 0; i < 68; i++) {
            const x =
              dx + wrap(i * 117 + t * 13 + Math.sin(t + i) * 12, worldWidth);
            const y = dy + wrap(i * 53 + t * 19, worldHeight);
            ellipse(c, x, y, 2, 1.4, "#ffebebcd");
          }
      frame = requestAnimationFrame(draw);
    }
    Promise.all(
      [
        ...new Set([
          ...items.filter((o) => !o.station).map((o) => o.name),
          "ave",
          "ave-idle",
          ...(!shop ? ["pine", "hedge", "fence"] : []),
        ]),
      ]
        .map((n) => load(n))
        .concat(load("feature", featuredBook.cover)),
    )
      .then(() => {
        if (active) frame = requestAnimationFrame(draw);
      })
      .catch(() => active && fail(true));
    return () => {
      people.destroy();
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("pointerdown", tap);
      window.removeEventListener("ave-walk", followGuide);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [plaza ? season?.scene : null]);
  return (
    <section
      className={
        shop
          ? "stage inside"
          : plaza
            ? "stage plaza"
            : lane
              ? "stage lane"
              : "stage square"
      }
      ref={stage}
      aria-label={
        shop
          ? "The Storybook Shop"
          : plaza
            ? "Season’s Plaza"
            : lane
              ? "Village Lane"
              : "Adventure Square"
      }
    >
      {notice && (
        <dialog
          ref={board}
          className="counter-book"
          aria-label="Village Noticeboard"
          onCancel={(e) => {
            e.preventDefault();
            go("/");
          }}
        >
          <button className="fold-book" onClick={() => go("/")}>
            Back to the square ×
          </button>
          <Library path="/notice" go={go} />
        </dialog>
      )}
      <canvas
        ref={canvas}
        tabIndex="0"
        aria-label="Move Ave with arrow keys or tap a path. Press Enter near a display."
      />
      {failed ? (
        <a href="/books">Browse all four books</a>
      ) : (
        spots.map((s) => (
          <button
            disabled={!ready}
            key={s.label}
            data-to={s.to}
            className={
              "pin " +
              (s.clue != null ? "clue " : s.book ? "cover " : "door ") +
              (s.book?.featured ? "latest" : "")
            }
            aria-label={
              s.label +
              (s.book?.featured ? " New! " + (shop ? "" : s.book.title) : "")
            }
            onClick={() => action.current(s)}
          >
            {s.book ? (
              <>
                <img src={s.book.cover} alt="" />
                {s.book.featured && <b>New!</b>}
              </>
            ) : (
              s.label
            )}
          </button>
        ))
      )}
      {!plaza &&
        !lane &&
        friends.map((a) => (
          <button
            disabled={!ready}
            className="meet"
            key={a.id}
            onClick={() => action.current(a)}
          >
            Talk to {a.name}
          </button>
        ))}
      {!shop && !plaza && !lane && (
        <a
          className="news"
          href={featuredBook.path}
          onClick={(e) => {
            e.preventDefault();
            go(featuredBook.path);
          }}
        >
          <img alt="" src={featuredBook.cover} />
          <span>
            Latest release<strong>{featuredBook.title}</strong>
          </span>
        </a>
      )}
      <aside className="guide">
        <strong>
          {shop
            ? "The Storybook Shop"
            : plaza
              ? "Season’s Plaza"
              : lane
                ? "Village Lane"
                : "Adventure Square"}
        </strong>{" "}
        {shop
          ? "Choose a book to peek inside"
          : "Tap a path or use the arrow keys"}
      </aside>
    </section>
  );
}

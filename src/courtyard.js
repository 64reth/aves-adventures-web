import { laneOrigin, outdoorStops, worldHeight } from "./village";

export const laneGate = outdoorStops.find((s) => s.to === "/plaza");
export const exitGate = {
  x: 68,
  y: 336,
  exit: true,
  district: "/plaza",
  to: "/lane",
  label: "Village Lane",
};
export function insideCourt(x, y) {
  return x >= 34 && x <= laneOrigin - 34 && y >= 24 && y <= worldHeight - 29;
}
export function courtyard(stops) {
  const bg = document.createElement("canvas");
  bg.width = laneOrigin;
  bg.height = worldHeight;
  return { bg, items: stops.filter((s) => !s.exit).map((s) => ({ ...s })) };
}
export function gardenGate(c, { x, y }, t, season, ave, sprites) {
  c.drawImage(sprites.pine, x - 61, y - 92, 60, 92);
  c.drawImage(sprites.pine, x + 1, y - 92, 60, 92);
  c.drawImage(sprites.fence, x - 38, y - 27, 76, 27);
}
const apron = 256;
// Cache the whole forest apron once so camera movement never reveals a
// duplicate street or pays to draw hundreds of individual trees per frame.
let cached, previous;
export function drawBoundary(c, bg, sprites, scene) {
  if (!cached || scene !== previous) {
    previous = scene;
    cached = document.createElement("canvas");
    cached.width = laneOrigin + 2 * apron;
    cached.height = worldHeight + 2 * apron;
    const q = cached.getContext("2d");
    q.imageSmoothingEnabled = false;
    q.translate(apron, apron);
    q.fillStyle = scene?.edgeColour || "#608e62";
    q.fillRect(-apron, -apron, cached.width, cached.height);
    if (scene?.forestFilter) q.filter = scene.forestFilter;
    for (let y = -165; y < worldHeight + 350; y += 56)
      for (let x = -apron - 70; x < laneOrigin + apron; x += 62) {
        if (x > 0 && x < laneOrigin - 65 && y > 50 && y < worldHeight) continue;
        const h = 120 + Math.round(28 * Math.sin(x * 0.87 + y * 7));
        q.drawImage(sprites.pine, x, y - h, 108, h);
      }
    q.filter = "none";
    if (scene?.veil) {
      q.fillStyle = scene.veil;
      q.fillRect(-apron, -apron, cached.width, cached.height);
    }
  }
  c.drawImage(cached, -apron, -apron);
  c.drawImage(bg, 0, 0);
  const trim = scene?.boundary;
  function hedge(x, y) {
    if (trim && trim(c, x, y, sprites)) return;
    c.drawImage(sprites.hedge, x - 36, y - 35, 72, 43);
  }
  for (let y = 9; y < worldHeight; y += 32) {
    if (y < 273 || y > 385) hedge(11, y);
    hedge(757, y);
  }
  for (let x = 12; x <= 765; x += 47) {
    hedge(x, 13);
    hedge(x, 630);
  }
  if (!scene?.gate) gardenGate(c, exitGate, 0, null, null, sprites);
}

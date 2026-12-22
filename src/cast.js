import { drawFriend } from "./friends";
const sheets = new Map();
function atlas(name) {
  if (!sheets.has(name)) {
    const image = new Image();
    image.src = "/world/" + name + ".png";
    sheets.set(name, image);
  }
  return sheets.get(name);
}
export const castIds = [
  "ave",
  "adam",
  "lola",
  "zara",
  "bobby",
  "cake",
  "boba",
  "pancake",
  "taco",
];
async function decodeSheet(name) {
  const image = atlas(name);
  try {
    await image.decode();
  } catch {
    // A cancelled WebKit request can leave a broken image in the shared cache.
    // Keep any replacement that another room has already requested.
    if (sheets.get(name) === image) sheets.delete(name);
    await atlas(name).decode();
  }
}
export function loadCast(ids = castIds) {
  return Promise.all(
    ids.flatMap((id) =>
      ["boba", "pancake", "taco"].includes(id)
        ? []
        : (id === "ave" ? ["ave", "ave-idle"] : ["cast-" + id]).map(
            decodeSheet,
          ),
    ),
  );
}
export function drawCast(c, actor, t) {
  const { id, x, y, row = 0, moving, working, phase = 0 } = actor;
  const clock = t + phase;
  if (["boba", "pancake", "taco"].includes(id)) {
    drawFriend(
      c,
      { ...actor, facing: actor.facing || (row === 1 ? -1 : 1) },
      t,
      working && clock % 2.5 < 0.55,
    );
    return;
  }
  const ave = id === "ave";
  const image = atlas(ave ? (moving ? "ave" : "ave-idle") : "cast-" + id);
  if (!image.naturalWidth) return;
  const idle = clock % 4 > 3.86 ? 3 : [0, 1, 2, 1][Math.floor(clock * 2) % 4];
  const col = moving
    ? (ave ? 0 : 4) +
      (Math.floor(actor.walk == null ? clock * 8 : actor.walk / 17) % 4)
    : working && !ave && clock % 3 < 2.2
      ? 8 + (Math.floor(clock * 6) % 4)
      : idle;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.imageSmoothingEnabled = false;
  if (ave) {
    c.fillStyle = "#572f4544";
    c.beginPath();
    c.ellipse(2, 0, 20, 6, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = ave ? "#56294065" : "#56294055";
  c.beginPath();
  c.ellipse(
    ave ? 0 : 1,
    0,
    id === "cake" ? 20 : ave ? 12 : 17,
    ave ? 3 : 5,
    0,
    0,
    Math.PI * 2,
  );
  c.fill();
  if (ave) c.drawImage(image, 48 * col, row * 56, 48, 56, -30, -68, 60, 70);
  else c.drawImage(image, 52 * col, row * 72, 52, 72, -32, -87, 65, 90);
  c.restore();
}

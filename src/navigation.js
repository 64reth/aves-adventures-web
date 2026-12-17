// Automatic routes can safely consume a longer frame because they sweep the
// path and stop at the destination. Limit stale manual input after a pause.
export function movementMs(elapsed, automatic) {
  return Math.max(0, Math.min(automatic ? 100 : 40, elapsed));
}

// Coordinates are projected ground pixels, kept continuous until rendering.
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function clear(a, b, open) {
  const n = Math.max(1, Math.ceil(distance(a, b)));
  for (let i = 1; i <= n; i++) {
    if (!open(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n))
      return false;
  }
  return true;
}

// A* with axial and diagonal travel costs. Snap neither the start nor the goal.
export function route(
  start,
  target,
  open,
  nearestCopy = null,
  maxCells = Infinity,
) {
  // On an outdoor route the nearest image can change when a wall, a shop
  // or the brook forces a detour. Let A* find the first reachable copy.
  const estimate = (p) =>
    distance(p, nearestCopy ? nearestCopy(target, p) : target);

  if (clear(start, target, open)) return [target];
  const stride = 5;
  const origin = { ...start, i: 0, j: 0, g: 0, f: 0 };
  const frontier = [origin],
    cost = new Map([[0, 0]]);
  let best = origin,
    remaining = distance(start, target);
  // The outdoor graph is infinite. Bound exploration for inaccessible taps.
  while (frontier.length && cost.size < maxCells) {
    let index = 0;
    for (let k = 1; k < frontier.length; k++)
      if (frontier[k].f < frontier[index].f) index = k;
    const p = frontier[index];
    frontier[index] = frontier.at(-1);
    frontier.pop();
    if (p.g > cost.get(p.i * 10000 + p.j)) continue;
    const d = estimate(p);
    const goal = nearestCopy ? nearestCopy(target, p) : target;
    if (d < remaining) {
      best = p;
      remaining = d;
    }
    if (d <= stride * 1.5 && clear(p, goal, open)) {
      best = d < 0.01 ? p : { ...goal, parent: p };
      break;
    }
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++) {
        const i = p.i + u,
          j = p.j + v,
          key = i * 10000 + j;
        const g = p.g + stride * (u && v ? Math.SQRT2 : 1);
        if ((!u && !v) || g + 1e-7 >= (cost.get(key) ?? Infinity)) continue;
        const x = start.x + i * stride,
          y = start.y + j * stride;
        if (!open(x, y) || (u && v && (!open(x, p.y) || !open(p.x, y))))
          continue;
        if (!clear(p, { x, y }, open)) continue;
        cost.set(key, g);
        frontier.push({
          i,
          j,
          x,
          y,
          g,
          f: g + estimate({ x, y }),
          parent: p,
        });
      }
  }
  // Keep only bends required by an obstacle, checking the entire swept line.
  const reverse = [],
    corners = [];
  for (let p = best; p.parent; p = p.parent) reverse.push(p);
  let anchor = start;
  for (let k = 0; k < reverse.length; ) {
    if (clear(anchor, reverse[k], open)) {
      anchor = { x: reverse[k].x, y: reverse[k].y };
      corners.push(anchor);
      reverse.length = k;
      k = 0;
    } else k++;
  }
  return corners;
}

// Spend the whole frame's travel budget, even when a segment ends mid-frame.
export function advance(actor, points, budget, open) {
  while (points.length && budget > 0) {
    const next = points[0],
      len = distance(actor, next);
    if (len < 1e-6) {
      points.shift();
      continue;
    }
    const fraction = Math.min(1, budget / len);
    const end = {
      x: actor.x + (next.x - actor.x) * fraction,
      y: actor.y + (next.y - actor.y) * fraction,
    };
    if (!clear(actor, end, open)) return false;
    actor.x = end.x;
    actor.y = end.y;
    if (fraction === 1) points.shift();
    budget = Math.max(0, budget - len);
  }
  return true;
}

// Stay in the current facing near a diagonal. Switch immediately on reversal.
export function facing(row, dx, dy) {
  const horizontal = row === 1 || row === 2;
  if (Math.abs(dx) > (horizontal ? 0.78 : 1.22) * Math.abs(dy))
    return dx > 0 ? 2 : 1;
  return dy > 0 ? 0 : 3;
}

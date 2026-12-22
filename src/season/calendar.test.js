import test from "node:test";
import assert from "node:assert/strict";
import {
  activePacks,
  civilDate,
  untilMidnight,
  readPassport,
  savePassport,
} from "./calendar.js";
const packs = [
  { id: "winter", windows: [["12-01", "12-31"]] },
  { id: "new", priority: 2, windows: [["12-31", "01-02"]] },
  { id: "special", windows: [["2027-03-04"], ["2028-02-10", "2028-02-15"]] },
];
const ids = (...args) => activePacks(packs, ...args).map((p) => p.id);
test("London midnight including summer time", () => {
  assert.equal(civilDate(new Date("2026-07-01T23:01Z")), "2026-07-02");
  assert.equal(civilDate(new Date("2026-12-31T23:59Z")), "2026-12-31");
});
test("annual, concurrent, cross-year and movable dates", () => {
  assert.deepEqual(ids("2026-12-31"), ["new", "winter"]);
  assert.deepEqual(ids("2027-01-01"), ["new"]);
  assert.deepEqual(ids("2027-03-04"), ["special"]);
  assert.deepEqual(ids("2028-02-15"), ["special"]);
  assert.deepEqual(ids("2028-03-04"), []);
  assert.deepEqual(ids("2027-06-01", "winter"), ["winter"]);
  assert.deepEqual(ids("2026-12-25", "neutral"), []);
});
test("passport roundtrip and corruption recovery", () => {
  const map = new Map([["ave-sound", "yes"]]);
  const storage = {
    getItem: (k) => map.get(k),
    setItem: (k, v) => map.set(k, v),
  };
  const events = { winter: { stamp: true } };
  savePassport(storage, events);
  assert.deepEqual(readPassport(storage), events);
  assert.equal(map.get("ave-sound"), "yes");
  assert.deepEqual(readPassport({ getItem: () => "{" }), {});
});

test("schedule once at the next London midnight including clock changes", () => {
  for (const [at, hours] of [
    ["2026-03-29T00:00Z", 23],
    ["2026-10-24T23:00Z", 25],
    ["2026-12-31T23:00Z", 1],
    ["2026-06-01T22:30Z", 0.5],
  ])
    assert.equal(untilMidnight(new Date(at)), hours * 3600000);
});

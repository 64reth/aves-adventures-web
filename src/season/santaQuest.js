// Artwork order in clues.webp is also the stable order for saved clue IDs.
export const clues = [
  {
    name: "Sleigh bell",
    friend: "Taco",
    hint: "I heard a jingle where we read about events. Try the noticeboard beside the tree.",
  },
  {
    name: "Winter mitten",
    friend: "Adam",
    hint: "Santa dropped something warm by my toy workshop. Look on the left side of the plaza.",
  },
  {
    name: "Snow boots",
    friend: "Boba",
    hint: "I followed two boot prints to the snowman in the garden. Can you spot the boots?",
  },
];
const ids = clues.map((_, i) => i);
export function restoreQuest(record = {}) {
  const { step, tracking, ...rest } = record;
  // Carry the original linear hunt forward, including visitors who replayed it.
  const legacy = ids.slice(0, [1, 2, 3].includes(step) ? step : 0);
  const found =
    record.done?.hunt === true
      ? ids
      : Array.isArray(record.clues)
        ? ids.filter((id) => record.clues.includes(id))
        : legacy;
  return {
    ...rest,
    clues: found,
    done: { ...record.done, hunt: found.length === ids.length },
  };
}

export function findClue(record, id) {
  const old = restoreQuest(record);
  return restoreQuest({ ...old, clues: [...old.clues, id] });
}

export function resolveStation(id, record, update) {
  if (id === "grotto")
    return restoreQuest(record).done.hunt ? "grotto" : "hunt";
  const index = ids.find((i) => id === "clue-" + i);
  if (index === undefined) return id;
  if (record.clues?.includes(index)) return "hunt";
  update((old) => findClue(old, index));
  return id;
}

import "./finale.css";
import "./christmas.css";
import { clues, restoreQuest, resolveStation } from "./santaQuest";
import React, { lazy, useState, useEffect, useRef, Suspense } from "react";
import { winterScene } from "./winterScene";
import { useWinterAudio } from "./audio";
const Make = lazy(() => import("./Make"));
const Snow = lazy(() => import("./Snow"));
const Finale = lazy(() => import("./Finale"));

const Grotto = lazy(() => import("./Grotto.jsx"));

function ClueArt({ index }) {
  return <span aria-hidden="true" className={"santa-clue find-" + index} />;
}

function Hunt({ record, close, page, fx }) {
  const [hint, setHint] = useState(false);
  const found = record.clues ?? [];
  const picked = clues.findIndex((_, i) => page === "clue-" + i);
  const next = clues.findIndex((_, i) => !found.includes(i));
  const unlocked = record.done?.hunt;
  const speaker =
    clues[hint && next >= 0 ? next : picked >= 0 ? picked : 0].friend;
  useEffect(() => {
    if (picked >= 0) fx(unlocked ? "bell" : "crystal");
  }, [picked, unlocked, fx]);
  function guide(id) {
    close();
    window.dispatchEvent(
      new CustomEvent("ave-walk", { detail: "station:" + id }),
    );
  }
  return (
    <div className="fest-talk">
      <img
        alt={speaker}
        src={"/world/" + speaker.toLowerCase() + "-close.webp"}
      />
      <h3 role="status">
        {picked >= 0
          ? "Clue discovered! " + clues[picked].name
          : unlocked
            ? "Santa’s Grotto is open!"
            : "Santa’s Grotto is locked"}
      </h3>
      <p aria-live="polite">
        {speaker} says, “
        {hint && next >= 0
          ? clues[next].hint
          : unlocked
            ? "Santa’s busy in his North Pole workshop. Use the magic screen inside the grotto to call him!"
            : picked >= 0
              ? [
                  "A bell from Santa’s sleigh! Can you hear it ringing?",
                  "That’s Santa’s mitten. His hands must be chilly!",
                  "Those snowy boots are just Santa’s size!",
                ][picked]
              : "Santa hid three clues around Season’s Plaza. Tap the glowing objects in any order to open his grotto!"}
        ”
      </p>
      <div className={"santa-track" + (unlocked ? " all-found" : "")}>
        {clues.map((clue, i) => (
          <span
            key={i}
            role="img"
            aria-label={found.includes(i) ? clue.name : "Not found"}
          >
            <ClueArt index={found.includes(i) ? i : 3} />
          </span>
        ))}
      </div>
      <strong aria-live="polite">
        {found.length}/3 clues found ·{" "}
        {
          [
            "Let’s explore!",
            "Two clues remaining.",
            "One more to find!",
            "Santa’s Grotto is unlocked!",
          ][found.length]
        }
      </strong>
      {unlocked ? (
        <>
          <p>Look for the glowing door above the big Christmas tree.</p>
          <button onClick={() => guide("grotto")}>
            Walk to Santa’s Grotto
          </button>
        </>
      ) : (
        <div>
          <button onClick={close}>
            {found.length ? "Keep exploring" : "Start looking"}
          </button>
          <button aria-expanded={hint} onClick={() => setHint(!hint)}>
            Hint
          </button>
          {hint && (
            <button onClick={() => guide("clue-" + next)}>
              Show me the way
            </button>
          )}
        </div>
      )}
    </div>
  );
}
Hunt.handlesDialogue = true;

function Trail({ path, record, open }) {
  if (path !== "/plaza") return null;
  const label = record.done?.hunt
    ? "Grotto open"
    : (record.clues?.length || 0) + "/3 clues";
  return (
    <button
      className="fest-btn clue-count"
      aria-label={"Search for Santa · " + label}
      onClick={() => open("hunt")}
    >
      <ClueArt index={3} />
      {label}
    </button>
  );
}

function GrottoEntrance({
  record,
  path,
  close,
  sound,
  toggleSound,
  fx,
  update,
}) {
  const ref = useRef();
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const allowed =
    path === "/plaza" &&
    record.done?.hunt &&
    record.clues?.length === clues.length;
  useEffect(() => {
    if (!allowed) {
      close();
      return;
    }
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(media.matches);
    media.addEventListener("change", change);
    const node = ref.current;
    window.dispatchEvent(new Event("blur"));
    node.showModal();
    return () => {
      media.removeEventListener("change", change);
      node.close();
    };
  }, [allowed]);
  if (!allowed) return null;
  return (
    <dialog
      ref={ref}
      aria-label="Santa’s Grotto"
      className="santa-room"
      onCancel={close}
    >
      <Suspense
        fallback={
          <button className="fest-btn" onClick={close}>
            Opening… Back to plaza
          </button>
        }
      >
        <Grotto
          onExit={close}
          introduced={record.santaIntro === true}
          onIntro={() => update({ santaIntro: true })}
          delivered={!!record.airMail}
          onDeliver={() => update({ airMail: true })}
          sound={sound}
          toggleSound={toggleSound}
          fx={fx}
          reduced={reduced}
        />
      </Suspense>
    </dialog>
  );
}
const gifts = ["Orange", "Candy cane", "Bell", "Star"];
function Workshop(props) {
  return (
    <Make
      {...props}
      gifts={gifts.filter((_, i) => !i || props.record.gifts?.includes(i))}
    />
  );
}
export default {
  id: "christmas",
  title: "A Little World Christmas",
  quest: "Getting Ready for Christmas",
  windows: [["12-01", "12-31"]],
  priority: 10,
  theme: { scene: winterScene },
  restore: restoreQuest,
  station: resolveStation,
  interiors: { grotto: GrottoEntrance },
  encounters: Object.fromEntries(clues.map((_, i) => ["clue-" + i, Hunt])),
  titles: Object.fromEntries(
    clues.map((_, i) => ["clue-" + i, "Search for Santa"]),
  ),
  rewards: (record) =>
    record?.airMail && (
      <div className="air-mail-stamp">
        <ClueArt index={0} /> North Pole Air Mail
      </div>
    ),
  stations: {
    centre: "tree",
    workshop: "toy",
    food: "house",
    trail: "hunt",
    crafts: "stocking",
    garden: "snow",
  },
  decorate: (record) => ({
    tree: record.done?.tree,
    clues: record.clues || [],
    unlocked: !!record.done?.hunt,
    found: !!record.airMail,
  }),
  giftMessage: "Bobby tucked it away for your stocking!",
  giftActivity: "stocking",
  stamp: "Christmas Explorer",
  badge: <span className="winter-bell" aria-hidden="true" />,
  emblem: <span className="winter-emblem" aria-hidden="true" />,
  giftArt: (gift) => (
    <span
      className="winter-present"
      aria-hidden="true"
      style={{
        backgroundPosition: {
          Bell: "20% 40%",
          "Candy cane": "0 40%",
          Star: "0 20%",
          Orange: "40% 40%",
        }[gift],
      }}
    />
  ),
  audio: useWinterAudio,
  Trail,
  Finale,
  gifts,
  intro:
    "Santa is busy at the North Pole. Find three clues around the plaza to open his grotto! Help our friends in any order, then meet by the tree.",
  activities: [
    [
      "tree",
      "Decorate the tree",
      "Zara",
      "Let’s make the branches sparkle!",
      Workshop,
    ],
    [
      "hunt",
      "Search for Santa",
      "Taco",
      "I’ve spotted a trail of snowy footprints.",
      Hunt,
    ],
    [
      "toy",
      "Build a toy",
      "Adam",
      "My workbench is yours. Who will you surprise?",
      Workshop,
    ],
    [
      "stocking",
      "Fill a stocking",
      "Bobby",
      "Look for three little gifts around the plaza.",
      Workshop,
    ],
    [
      "house",
      "Gingerbread house",
      "Lola",
      "I’ve baked the walls. Let’s build a sweet little home!",
      Workshop,
    ],
    [
      "snow",
      "Catch snowflakes",
      "Boba",
      "Catch a little winter magic with me!",
      Snow,
    ],
  ],
};

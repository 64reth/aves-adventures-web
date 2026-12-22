import "./finale.css";
import "./christmas.css";
import React, { lazy, useState } from "react";
import { winterScene } from "./winterScene";
import { useWinterAudio } from "./audio";
const Make = lazy(() => import("./Make"));
const Snow = lazy(() => import("./Snow"));
const Finale = lazy(() => import("./Finale"));

const clues = [
  [
    "/shop",
    "Taco",
    "A red coat brushed past my shelf. Look for a place where stories sit in rows.",
    "Storybook Shop",
    "A bell between two books",
  ],
  [
    "/lane",
    "Pancake",
    "I heard that bell jingling by a well. Cross the bridge towards the café.",
    "Village Lane",
    "A mitten beside the well",
  ],
  [
    "/plaza",
    "Boba",
    "Those big snowy boots went towards the festival stage. Who’s hiding there?",
    "Season’s Plaza",
    "A pair of snowy boots",
  ],
];
function ClueArt({ index }) {
  return <span aria-hidden="true" className={"santa-clue find-" + index} />;
}
function Hunt({ record, update, travel, close }) {
  const [hint, setHint] = useState(false);
  const n = record.step || 0;
  if (n === clues.length)
    return (
      <div className="fest-talk">
        <div className="snow-secret">
          <span
            className="santa-wave"
            role="img"
            aria-label="Santa waving and laughing"
          />
        </div>
        <h3>Santa</h3>
        <p>
          “You found me, Ave! I was learning the steps for our surprise dance.
          Will you save me a spot by the tree?”
        </p>
        <button onClick={() => update({ step: 0, tracking: false })}>
          Play hide-and-seek again
        </button>
      </div>
    );
  const [target, name, line, place] = clues[n];
  return (
    <div className="fest-talk">
      <img alt="" src={"/world/" + name.toLowerCase() + "-close.webp"} />
      <h3>
        {name} · Clue {n + 1} of 3
      </h3>
      <p>“{line}”</p>
      <div className="santa-track">
        {clues.map((clue, i) =>
          i < n ? (
            <span key={i} aria-label={clue[4]} role="img">
              <ClueArt index={i} />
            </span>
          ) : (
            <ClueArt key={i} index={3} />
          ),
        )}
      </div>
      <p>Follow the snowy tracks. Can you spot what Santa left behind?</p>
      <button
        onClick={() => {
          update({ tracking: true });
          close();
        }}
      >
        Start looking
      </button>
      <button onClick={() => setHint(true)}>Hint</button>
      {hint && (
        <p>
          Try {place}.{" "}
          <button
            onClick={() => {
              update({ tracking: true });
              travel(target);
            }}
          >
            Take me there
          </button>
        </p>
      )}
    </div>
  );
}
Hunt.handlesDialogue = true;
function Trail({ record, path, open, update, complete, fx }) {
  const clue = clues[record.step || 0];
  if (
    !record.tracking ||
    !clue ||
    !["/shop", "/lane", "/plaza", "/"].includes(path)
  )
    return null;
  if (path !== clue[0])
    return (
      <button className="fest-trail" onClick={() => open("hunt")}>
        <ClueArt index={3} /> Clue
      </button>
    );
  return (
    <button
      aria-label={clue[4]}
      className={"fest-find clue" + (record.step || 0)}
      onClick={() => {
        fx?.("bell");
        const step = (record.step || 0) + 1;
        update({ step, tracking: false });
        if (step === clues.length) complete("hunt");
        open("hunt");
      }}
    >
      <ClueArt index={3} />
      <ClueArt index={record.step || 0} />
    </button>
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
    found: !!record.done?.hunt,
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
    "Ave, the lights are out and Santa’s missing! Help our friends in any order, then meet by the tree.",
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

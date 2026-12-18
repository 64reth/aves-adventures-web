import React, { lazy, useState } from "react";
import { flakes, scarf } from "../plaza";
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
    "🔔",
  ],
  [
    "/lane",
    "Pancake",
    "I heard that bell jingling by a well. Cross the bridge towards the café.",
    "Village Lane",
    "A mitten beside the well",
    "🧤",
  ],
  [
    "/plaza",
    "Boba",
    "Those big snowy boots went towards the festival stage. Who’s hiding there?",
    "Season’s Plaza",
    "A pair of snowy boots",
    "🥾",
  ],
];
function Hunt({ record, update, complete, path, travel, close }) {
  const [hint, setHint] = useState(false);
  const n = record.step || 0;
  if (n === clues.length)
    return (
      <div className="fest-talk">
        <svg
          width="126"
          height="114"
          viewBox="0 0 24 22"
          aria-label="Santa waving"
          role="img"
          shapeRendering="crispEdges"
        >
          <path
            fill="#b52e43"
            d="M4 20V15H7V5H9V3H12V1H19V3H21V7H18V5H16V15H20V20Z"
          />
          <path
            fill="white"
            d="M5 6H18V9H5ZM18 6H22V10H18ZM6 11H17V16H15V18H13V19H10V18H8V16H6Z"
          />
          <path fill="#e6a373" d="M7 9H16V12H13V13H10V12H7Z" />
          <path stroke="#45263c" d="M9 9V11M14 9V11M11 14H13" />
          <g className="fest-wave">
            <path fill="#26705a" d="M1 10H4V12H6V15H1Z" />
            <path fill="white" d="M1 15H6V17H1Z" />
          </g>
        </svg>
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
      <p>Follow the footprints. Look for a hidden object.</p>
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
function Trail({ record, path, open, update, complete }) {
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
        👣 Clue
      </button>
    );
  return (
    <button
      aria-label={clue[4]}
      className={"fest-find clue" + (record.step || 0)}
      onClick={() => {
        const step = (record.step || 0) + 1;
        update({ step, tracking: false });
        if (step === clues.length) complete("hunt");
        open("hunt");
      }}
    >
      👣 {clue[5]}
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
  theme: { ground: "#ceebf5", winter: true, weather: flakes, outfit: scarf },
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
  emblem: "✶",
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

import React, { useRef, useState, useEffect } from "react";
import { X } from "lucide-react";
import { Postcard } from "./TrailBook";
const pieces = [
  [
    ["Boba", "boba"],
    ["Pancake", "pancake"],
    ["Taco", "taco"],
  ],
  [
    ["found a singing teacup"],
    ["caught a little star"],
    ["grew a giant strawberry"],
  ],
  [
    ["by the fountain.", "fountain"],
    ["under the bridge.", "bridge"],
    ["in the bookshop.", "shop"],
  ],
];
const motifs = ["apple", "shop", "fountain", "lab", "tea", "bakery"];
export default function StoryDesk({ type, keepsake, done, cancel }) {
  const [picks, setPicks] = useState([0, 0, 0]);
  const [tiles, place] = useState(keepsake.stickers);
  const [stamp, select] = useState(motifs[0]);
  const box = useRef(null);
  useEffect(() => {
    box.current.showModal();
  }, []);
  const words = pieces.map((choices, i) => choices[picks[i]]);
  const story = words.map((w) => w[0]).join(" ");
  const author = type === "story";
  return (
    <dialog
      className="trail-book creative-desk"
      aria-labelledby="desk-heading"
      ref={box}
      onCancel={cancel}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <button className="fold" aria-label="Close activity" onClick={cancel}>
        <X />
      </button>
      <h2 id="desk-heading">{author ? "A tiny story" : "Sticker postcard"}</h2>
      {author ? (
        <>
          <div className="tiny-scene">
            <img src={"/world/" + words[0][1] + "-close.webp"} alt="" />
            <img src={"/world/" + words[2][1] + ".png"} alt="" />
          </div>
          <p aria-live="polite">{story}</p>
          <p>Turn a story wheel to change your tale.</p>
          <div className="story-wheels">
            {["Who?", "What?", "Where?"].map((label, i) => (
              <button
                key={label}
                onClick={() =>
                  setPicks((p) =>
                    p.map((v, j) => (i === j ? (v + 1) % pieces[i].length : v)),
                  )
                }
              >
                {label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p>Pick a sticker, then tap a space to print it.</p>
          <Postcard
            stickers={tiles}
            story={keepsake.story}
            onStamp={(i) =>
              place((prev) => prev.map((v, j) => (i === j ? stamp : v)))
            }
          />
          <div className="stamp-inks">
            {motifs.map((m) => (
              <button
                key={m}
                aria-label={m + " sticker"}
                aria-pressed={stamp === m}
                onClick={() => select(m)}
              >
                <img alt="" src={"/world/" + m + ".png"} />
              </button>
            ))}
            <button aria-pressed={stamp === null} onClick={() => select(null)}>
              Erase
            </button>
          </div>
        </>
      )}
      <button
        className="trail-primary"
        disabled={!author && !tiles.some(Boolean)}
        onClick={() => done(author ? story : tiles)}
      >
        {author ? "Keep my story" : "Keep my card"}
      </button>
    </dialog>
  );
}

import React, { useRef, useState, useEffect } from "react";
import { BookHeart, Check, X } from "lucide-react";
import { stops, trails, achievements } from "./trails";
import { isStreet } from "./village";
import "./trail.css";

// Keep only play choices, in React memory. Refreshing starts a fresh visit.
export function useTrail(path) {
  const [progress, setProgress] = useState(null);
  const [keepsake, save] = useState({
    story: "",
    stickers: Array(6).fill(null),
  });
  const trail = trails[progress?.id],
    step = trail?.steps[progress.index];
  const advance = (event) =>
    setProgress((p) => {
      if (!p) return p;
      const next = trails[p.id].steps[p.index];
      if (next?.path !== path || next.action !== event) return p;
      return { ...p, index: p.index + 1 };
    });
  useEffect(() => {
    advance();
  }, [path, progress?.id]);
  function finish(node, value) {
    if (node === "story" || node === "card")
      save((prev) => ({
        ...prev,
        [node === "story" ? "story" : "stickers"]: value,
      }));
    if (achievements[node]) advance(achievements[node]);
  }
  return { trail, step, progress, setProgress, keepsake, finish };
}

export function Postcard({ story, stickers, onStamp }) {
  return (
    <div className="tiny-card">
      <p>{story || "With love from Little World!"}</p>
      <div className="sticker-sheet">
        {stickers.map((stamp, i) => {
          const art = stamp ? (
            <img src={"/world/" + stamp + ".png"} alt="" />
          ) : (
            "+"
          );
          return onStamp ? (
            <button
              key={i}
              onClick={() => onStamp(i)}
              aria-label={
                "Place sticker " +
                (i + 1) +
                (stamp ? ", currently " + stamp : "")
              }
            >
              {art}
            </button>
          ) : (
            <span key={i}>{stamp ? art : ""}</span>
          );
        })}
      </div>
    </div>
  );
}

export default function TrailBook({ path, journal }) {
  const { trail, step, progress, setProgress, keepsake } = journal;
  const dialog = useRef(null);
  const [invite, setInvite] = useState(() => {
    try {
      return !localStorage.getItem("ave-adventures-opened");
    } catch {
      return true;
    }
  });
  function discovered() {
    setInvite(false);
    try {
      localStorage.setItem("ave-adventures-opened", "yes");
    } catch {
      // Storage is optional in private and embedded browsers.
    }
  }
  useEffect(() => {
    if (trail) discovered();
  }, [trail]);
  useEffect(() => {
    dialog.current?.close();
  }, [path]);
  const outdoor = isStreet(path) && path !== "/plaza";
  const inside = path === step?.path;
  const close = () => dialog.current.close();
  const walk = () => {
    close();
    window.dispatchEvent(new CustomEvent("ave-walk", { detail: step.path }));
  };
  const completed = trail && !step;
  const [place, icon, tip] = stops[step?.path] || [];
  const count = progress?.index;
  const label = trail
    ? completed
      ? "All done!"
      : count + "/" + trail.steps.length
    : "Adventures";
  return (
    <>
      <button
        className="trail-open"
        data-invite={invite && !trail ? "" : undefined}
        aria-label={"Little Adventures" + (trail ? " · " + label : "")}
        aria-haspopup="dialog"
        onClick={() => {
          window.dispatchEvent(new Event("blur"));
          discovered();
          dialog.current.showModal();
        }}
      >
        <BookHeart size={20} />
        {invite && !trail && (
          <span
            className="trail-glint"
            aria-hidden="true"
            onAnimationEnd={() => setInvite(false)}
          />
        )}
        {label}
      </button>
      <span className="trail-sr" role="status">
        {trail &&
          (completed
            ? "Adventure complete!"
            : trail.title + " · " + label + " · " + place)}
      </span>
      <dialog
        className="trail-book"
        aria-labelledby="trail-heading"
        ref={dialog}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <button className="fold" aria-label="Close adventures" onClick={close}>
          <X />
        </button>
        <h2 id="trail-heading">Little Adventures</h2>
        <div className="trail-host">
          <img alt="" src="/world/taco.webp" />
          <p>
            {!trail
              ? "I’m Taco. Pick a trail, or explore on your own!"
              : completed
                ? trail.ending
                : step.hint || tip}
          </p>
        </div>
        {!trail ? (
          <>
            <div className="trail-list">
              {trails.map(({ title, intro, icon }, id) => (
                <button
                  key={title}
                  onClick={() => {
                    setProgress({ id, index: 0 });
                    dialog.current.querySelector(".fold").focus();
                  }}
                >
                  <img alt="" src={"/world/" + icon + ".png"} />
                  <span>
                    <b>{title}</b>
                    {intro}
                  </span>
                </button>
              ))}
            </div>
            <small>Stamps stay here until you refresh.</small>
          </>
        ) : (
          <>
            <h3>{trail.title}</h3>
            <ol className="trail-stamps">
              {trail.steps.map(({ path }, i) => (
                <li key={i} aria-current={count === i ? "step" : undefined}>
                  <img
                    alt={stops[path][0]}
                    src={"/world/" + stops[path][1] + ".png"}
                  />
                  {count > i && <Check aria-label="Completed" size={20} />}
                </li>
              ))}
            </ol>
            {completed ? (
              <>
                <h3>Every stamp collected!</h3>
                {progress.id === 2 && <Postcard {...keepsake} />}
              </>
            ) : (
              <>
                <h3>
                  {count + 1}. {place}
                </h3>
                {!outdoor && !inside && (
                  <p>
                    {path === "/plaza"
                      ? "Leave through the west arch to Village Lane, then open this book to walk with me."
                      : "Step outside first, then open this book to walk with me."}
                  </p>
                )}
                <button
                  className="trail-primary"
                  onClick={outdoor ? walk : close}
                >
                  {outdoor
                    ? "Walk there with Taco"
                    : inside
                      ? "Let’s try it"
                      : "Back to Ave"}
                </button>
              </>
            )}
            <button
              className="trail-stop"
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("ave-walk", { detail: null }),
                );
                setProgress(null);
                dialog.current.querySelector(".fold").focus();
              }}
            >
              {completed ? "Pick another adventure" : "Leave this adventure"}
            </button>
          </>
        )}
      </dialog>
    </>
  );
}

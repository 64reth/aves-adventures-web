import React, { useEffect, useRef, useState } from "react";
import { script } from "./santaScript";
import "./santaCall.css";

const voice = {
  call: "/world/winter/santa-call.mp3",
  thanks: "/world/winter/santa-thanks.mp3",
};

function Santa({ pose, reduced, level }) {
  return (
    <div aria-hidden="true" className={"nick-portrait nick-" + pose}>
      {!reduced && pose !== "cheer" && <span className="nick-blink" />}
      {pose === "wave" && <span className="nick-rest" />}
      {pose !== "cheer" && level > 0 && (
        <span
          className="nick-mouth"
          style={{ transform: "scaleY(" + level / 3 + ")" }}
        />
      )}
    </div>
  );
}
function Greeting({ phase, sound, reduced, onWrite, introduced, onIntro }) {
  const finish = useRef(onIntro);
  finish.current = onIntro;
  const player = useRef(null);
  const [time, setTime] = useState(0);
  const [take, replay] = useState(0);
  const [blocked, setBlocked] = useState(false);
  const { lines, levels } = script[phase];
  const call = phase === "call";
  const intro = call ? 1 : 0;
  const duration = levels.length * 0.06 + intro;
  useEffect(() => {
    const audio = player.current;
    let disposed = false,
      frame,
      elapsed = 0,
      previous = performance.now();
    let silent = !sound;
    function complete() {
      if (disposed) return;
      cancelAnimationFrame(frame);
      if (call && !introduced) finish.current?.();
    }
    function captions() {
      silent = true;
      setBlocked(true);
    }
    audio.addEventListener("ended", complete);
    audio.addEventListener("error", captions);
    setTime(0);
    setBlocked(false);
    audio.currentTime = 0;
    function play() {
      if (!sound || disposed || document.hidden || audio.ended) return;
      audio.play().catch(() => {
        if (disposed || document.hidden) return;
        silent = true;
        setBlocked(true);
      });
    }
    function tick(now) {
      if (disposed) return;
      if (!document.hidden) {
        elapsed = silent
          ? elapsed + (now - previous) / 1000
          : audio.currentTime;
        setTime(Math.floor(elapsed * 20) / 20);
      }
      previous = now;
      if (silent && elapsed >= duration) complete();
      else if (!audio.ended || silent) frame = requestAnimationFrame(tick);
    }
    function visibility() {
      previous = performance.now();
      if (document.hidden) audio.pause();
      else if (!silent) play();
    }
    document.addEventListener("visibilitychange", visibility);
    play();
    frame = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      audio.removeEventListener("ended", complete);
      audio.removeEventListener("error", captions);
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      audio.pause();
    };
  }, [take, sound, duration, call]);
  const t = time - intro;
  const line = lines.filter((l) => l.start <= t).at(-1);
  const mouth = Number(levels[Math.floor(t / 0.06)] || 0);
  const pose = reduced
    ? "still"
    : t < 1.2 || (!call && t > 9.3)
      ? "cheer"
      : t < 3.8 || (t > 12 && t < 15)
        ? "wave"
        : "still";
  return (
    <div className={"nick-call nick-" + phase + (reduced ? " nick-quiet" : "")}>
      <audio
        ref={player}
        preload={sound ? "auto" : "none"}
        src={voice[phase]}
      />
      <div className="nick-screen">
        {t < 0 ? (
          <div className="nick-link">Connecting to the North Pole…</div>
        ) : (
          <>
            <Santa pose={pose} reduced={reduced} level={mouth} />
            {call && <span className="nick-badge">North Pole</span>}
          </>
        )}
      </div>
      <div className="nick-panel">
        <div className="nick-caption" role="status" aria-atomic="true">
          {line?.text}
        </div>
        <button
          type="button"
          className="fest-btn"
          onClick={() => replay((v) => v + 1)}
        >
          {blocked ? "Play voice" : "Replay"}
        </button>
        {call && introduced && (
          <div role="status">Desk and postbox unlocked!</div>
        )}
        {call && introduced && (
          <button type="button" className="fest-btn" onClick={onWrite}>
            Write my wishes
          </button>
        )}
      </div>
    </div>
  );
}
export default function SantaCall({
  phase,
  sound,
  reduced,
  onWrite,
  introduced,
  onIntro,
}) {
  if (phase === "waiting")
    return (
      <div className={"nick-wait" + (reduced ? " nick-quiet" : "")}>
        <div className="nick-screen">
          <Santa pose="still" reduced={reduced} level={0} />
        </div>
        <span>Santa · Take your time!</span>
      </div>
    );
  return (
    <Greeting
      key={phase}
      {...{ phase, sound, reduced, onWrite, introduced, onIntro }}
    />
  );
}

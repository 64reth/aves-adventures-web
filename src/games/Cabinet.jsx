import React, { Suspense, lazy, useState, useEffect, useRef } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  ArrowLeft,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { components } from "./components";
import ErrorBoundary from "../components/ErrorBoundary";
import { PauseContext } from "./clock";

const guides = {
  "rainbow-run":
    "Tap to jump or press ↑. Collect stars and dodge storm clouds.",
  "pancake-panic": "Tap the path or steer with arrows. Collect syrup and dodge obstacles.",
  "boba-catch": "Slide or use ← → to line up the cup with the falling pearls.",
  "cake-matcher": "Tap two cards to find a pair, or use arrow keys and Enter.",
  "lolas-baking-bonanza":
    "Tap ovens and tables or use ↑ ↓ to change tables, ← to collect and → to serve.",
  "magic-art": "Stamp your favourite friends or draw your own. Save your picture here.",
};
export default function Cabinet({ game, exit, sound, onSound }) {
  const [paused, pause] = useState(false),
    [session, reset] = useState(0),
    [wide, expand] = useState(false);
  const root = useRef(null);
  const Game = components[game.gameId];
  useEffect(() => {
    const vis = () => {
      if (document.hidden) pause(true);
    };
    const key = (e) => {
      if (e.key === "Escape") exit();
    };
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("keydown", key);
    };
  }, [exit]);
  const focus = () => root.current.focus({ preventScroll: true });
  useEffect(focus, [session]);
  return (
    <section
      tabIndex={-1}
      ref={root}
      aria-label={game.title}
      style={{ "--cab": game.colour }}
      className={"cabinet " + (wide ? "cinema" : "")}
      data-game={game.gameId}
    >
      <div className="housing">
        <header className="marquee">
          <img src={game.art} alt="" />
          <h1>{game.title}</h1>
          <img src={game.art} alt="" />
        </header>
        <div className="bezel">
          <div className="game-screen" inert={paused}>
            <ErrorBoundary key={session}>
              <PauseContext.Provider value={paused}>
                <Game />
              </PauseContext.Provider>
            </ErrorBoundary>
          </div>
          {paused && (
            <div className="paused">
              <button
                onClick={() => {
                  pause(false);
                  focus();
                }}
              >
                Continue playing
              </button>
            </div>
          )}
        </div>
        <footer className="deck">
          <button aria-label="Exit to arcade" onClick={exit}>
            <ArrowLeft /> Arcade
          </button>
          <button
            aria-label={paused ? "Resume" : "Pause"}
            title={paused ? "Resume" : "Pause"}
            onClick={() => {
              pause(!paused);
              focus();
            }}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            aria-label="Restart"
            title="Restart"
            onClick={() => {
              pause(false);
              reset((x) => x + 1);
            }}
          >
            <RotateCcw />
          </button>
          <button
            aria-label={sound ? "Sound on" : "Sound off"}
            title="Toggle sound"
            aria-pressed={sound}
            onClick={onSound}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            aria-label={wide ? "Show cabinet" : "Expand game"}
            title="Toggle expanded screen"
            onClick={() => expand(!wide)}
          >
            {wide ? <Minimize2 /> : <Maximize2 />}
          </button>
        </footer>
        <p className="hint">{guides[game.gameId]}</p>
      </div>
    </section>
  );
}

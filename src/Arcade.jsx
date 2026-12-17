import React, { useRef, useEffect, lazy, Suspense } from "react";
import { playSound } from "./utils/audio";
import { games } from "./games/lineup";
import { renderRoom } from "./games/room";
import "./arcade.css";

const Cabinet = lazy(() => import("./games/Cabinet"));

export default function Arcade({ go, gameId, sound, onSound }) {
  const room = useRef(null),
    player = useRef(null),
    controller = useRef();
  const returnTo = useRef(null);
  const game = games.find((g) => g.gameId === gameId);
  useEffect(() => {
    if (game) {
      returnTo.current = game;
      return;
    }
    // Restore keyboard focus to the machine after the route focuses main.
    const previous = returnTo.current;
    const focus =
      previous &&
      requestAnimationFrame(() => {
        room.current
          ?.querySelectorAll(".machine")
          [games.indexOf(previous)]?.focus({ preventScroll: true });
      });
    const exit = (g) => go(g ? "/arcade/" + g.gameId : "/");
    const scene = renderRoom(room.current, player, exit);
    controller.current = scene;
    return () => {
      if (focus) cancelAnimationFrame(focus);
      scene.stop();
    };
  }, [game]);
  function choose(g) {
    playSound("select", 0.23);
    import("./games/Cabinet");
    controller.current?.approach(g);
  }
  if (game)
    return (
      <Suspense fallback={<p role="status">Lighting the cabinet…</p>}>
        <Cabinet
          key={gameId}
          game={game}
          sound={sound}
          onSound={onSound}
          exit={() => go("/arcade")}
        />
      </Suspense>
    );
  return (
    <section className="arcade-room" ref={room} aria-label="Ave’s Arcade">
      <canvas
        tabIndex={0}
        aria-label="Walk using arrows or tap the rug. Press Enter near a game to play."
      />
      <h1>Ave’s Arcade</h1>
      {games.map((g) => (
        <button
          key={g.gameId}
          aria-label={g.title}
          className="machine"
          onClick={() => choose(g)}
        >
          <span>{g.title}</span>
        </button>
      ))}
      <button
        className="arcade-exit"
        onClick={() => controller.current?.leave()}
      >
        Leave arcade
      </button>
    </section>
  );
}

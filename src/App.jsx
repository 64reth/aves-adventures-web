import "./rooms.css";
import { useSeasons, Festival } from "./season/Festival";
import React, { useState, useEffect, lazy, Suspense } from "react";
import { Volume2, VolumeX } from "lucide-react";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-800.css";
import "@fontsource/baloo-2/latin-400.css";
import TrailBook, { useTrail } from "./TrailBook";
import World from "./World";
import { doorstep, isStreet } from "./village";
import Library from "./Library";
import { books } from "./catalog";
import { playMusic, stopMusic, playSound, setSound } from "./utils/audio";
import "./world.css";
import Wayfinder from "./Wayfinder";
import { games } from "./games/lineup";
import Immersion from "./Mobile";
const Arcade = lazy(() => import("./Arcade"));
const Rooms = lazy(() => import("./Rooms"));
const here = () => location.pathname.replace(/\/$/, "") || "/";
const links = {
  "/plaza": "Season’s Plaza",
  "/": "Adventure Square",
  "/lane": "Village Lane",
  "/books": "Storybook Shop",
  "/author": "Author’s Studio",
  "/links": "Village Post Office",
  "/bakery": "Lola’s Bakery",
  "/lab": "Adam’s Laboratory",
  "/cafe": "Boba’s Café",
  "/notice": "Village Noticeboard",
};
export default function App() {
  const [route, change] = useState(here);
  const path = route === "/games" ? "/arcade" : route;
  const journal = useTrail(path);
  const room = ["/bakery", "/lab", "/cafe", "/author", "/links"].includes(path);
  const arcade = path === "/arcade" || path.startsWith("/arcade/");
  const gameId = arcade
    ? games.find((g) => g.gameId === path.split("/")[2])?.gameId
    : undefined;
  const [sound, toggle] = useState(() => {
    try {
      return localStorage.getItem("ave-sound") === "yes";
    } catch {
      return false;
    }
  });
  const [started, start] = useState(false);
  const [streetVisit, enterStreet] = useState(0);
  function cross(to) {
    // Walking is a single history entry. Browser Back still leaves a building.
    history.replaceState({}, "", to);
    change(to);
  }
  function go(to, fast = false) {
    const from = here();
    if (!fast && doorstep(to)?.district === from)
      history.replaceState({ door: to }, "", from);
    if (isStreet(to)) enterStreet((v) => v + 1);

    const state =
      !fast &&
      (doorstep(from)?.district === to || (from === "/lane" && to === "/plaza"))
        ? { door: from }
        : {};
    if (to !== from) history.pushState(state, "", to);
    else history.replaceState(state, "", to);
    change(to);
  }
  useEffect(() => {
    const back = () => {
      enterStreet((v) => v + 1);
      change(here());
    };
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    document.title =
      (books.find((b) => b.path === path)?.title ||
        games.find((g) => g.gameId === gameId)?.title ||
        links[path] ||
        (arcade ? "Ave’s Arcade" : path === "/lane" ? "Village Lane" : null) ||
        "Storybook Shop") + " | Ave’s Adventures";
    window.scrollTo(0, 0);
    document.querySelector("main")?.focus({ preventScroll: true });
  }, [path]);
  const festival = useSeasons(path, go, started && sound);
  useEffect(() => {
    setSound(sound);
    if (!sound || !started || gameId || festival.music) return;
    const play = () =>
      document.hidden
        ? stopMusic()
        : isStreet(path)
          ? playMusic("ave-love.mp3", 0.15)
          : playMusic("cream-soda.mp3", 0.1);
    play();
    document.addEventListener("visibilitychange", play);
    return () => {
      stopMusic();
      document.removeEventListener("visibilitychange", play);
    };
  }, [sound, started, isStreet(path), gameId, festival.music]);
  const onSound = () => {
    try {
      localStorage.setItem("ave-sound", sound ? "no" : "yes");
    } catch {}
    toggle(!sound);
    setSound(!sound);
    if (!sound) playSound("select", 0.15);
  };
  const world =
    path === "/plaza" ||
    room ||
    arcade ||
    path === "/notice" ||
    path === "/lane" ||
    path === "/" ||
    path === "/shop";
  return (
    <div
      className={
        world
          ? "shell exploring " + (arcade ? "at-arcade" : "roaming")
          : "shell"
      }
      onPointerDown={() => start(true)}
      onKeyDown={() => start(true)}
    >
      {!gameId && (
        <div className="tools">
          {(room || isStreet(path) || path === "/shop") && (
            <TrailBook path={path} journal={journal} />
          )}
          <Wayfinder path={path} go={go} scene={festival.theme.scene} />
          <Immersion />
          <button
            className="sound"
            aria-label={sound ? "Sound on" : "Sound off"}
            aria-pressed={sound}
            onClick={onSound}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        </div>
      )}
      <main
        tabIndex="-1"
        key={
          arcade ? "arcade" : isStreet(path) ? "streets-" + streetVisit : path
        }
      >
        {arcade ? (
          <Suspense fallback="Opening the arcade…">
            <Arcade go={go} gameId={gameId} sound={sound} onSound={onSound} />
          </Suspense>
        ) : room ? (
          <Suspense fallback="Opening the door…">
            <Rooms journal={journal} path={path} go={go} sound={sound} />
          </Suspense>
        ) : world ? (
          <World
            plaza={path === "/plaza"}
            season={festival.theme}
            onStation={festival.station}
            cross={cross}
            returnFrom={history.state?.door}
            notice={path === "/notice"}
            lane={path === "/lane"}
            shop={path === "/shop"}
            go={go}
          />
        ) : (
          <Library path={path} go={go} />
        )}
      </main>
      <Festival {...festival} toggleSound={onSound} />
    </div>
  );
}

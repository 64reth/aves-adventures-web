import React, { Suspense, useEffect, useState, useRef } from "react";
import { packs } from "./packs";
import {
  activePacks,
  civilDate,
  untilMidnight,
  readPassport,
  savePassport,
} from "./calendar";
import "./festival.css";

const options = new URLSearchParams(import.meta.env.DEV ? location.search : "");
const today = () => options.get("date") || civilDate();
export function useSeasons(path, go, sound) {
  const [date, tick] = useState(today);
  const [selected, select] = useState(null);
  const [page, show] = useState(null);
  const [events, setEvents] = useState(() => {
    try {
      const saved = readPassport(localStorage);
      for (const pack of packs) {
        if (pack.restore && saved[pack.id])
          saved[pack.id] = pack.restore(saved[pack.id]);
      }
      return saved;
    } catch {
      return {};
    }
  });
  const [temporary, warn] = useState(
    options.has("event") || options.has("date"),
  );
  useEffect(() => {
    if (options.has("date") || options.has("event")) return;
    let timer;
    const refresh = () => {
      clearTimeout(timer);
      tick(today());
      timer = setTimeout(refresh, untilMidnight() + 50);
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const available = activePacks(packs, date, options.get("event"));
  const pack = available.find((p) => p.id === selected) || available[0];
  const record = events[pack?.id] || {};
  const music = !!pack?.audio && path === "/plaza";
  useEffect(() => {
    show(null);
  }, [path, pack?.id]);
  function update(changes) {
    if (!pack) return;
    setEvents((prev) => {
      const old = prev[pack.id] || {};
      return {
        ...prev,
        [pack.id]: {
          ...old,
          ...(typeof changes === "function" ? changes(old) : changes),
        },
      };
    });
  }
  useEffect(() => {
    if (
      !Object.keys(events).length ||
      options.has("event") ||
      options.has("date")
    )
      return;
    try {
      savePassport(localStorage, events);
    } catch {
      warn(true);
    }
  }, [events]);
  const complete = (id, value = true) =>
    update((old) =>
      id === "stage" ? { stamp: true } : { done: { ...old.done, [id]: value } },
    );
  const open = (id) => {
    if (!pack) return show(id === "passport" ? id : "board");
    if (pack.gifts && id.startsWith("gift-")) {
      const index = Number(id.slice(5)) + 1;
      update((old) => ({ gifts: [...new Set([...(old.gifts || []), index])] }));
    }
    show(id);
  };
  const close = () => show(null);
  const travel = (to) => {
    close();
    go(to, true);
  };
  return {
    page,
    open,
    close,
    available,
    select,
    pack,
    record,
    events,
    update,
    complete,
    path,
    travel,
    temporary,
    music,
    sound,
    station: (slot) => {
      const id = pack?.stations?.[slot] || slot;
      open(pack?.station?.(id, record, update) ?? id);
    },
    theme: {
      ...pack?.theme,
      ...pack?.decorate?.(record),
      collectibles: !!pack?.gifts,
    },
  };
}
function Audio({ hook: useAudio, enabled, finale, children }) {
  const fx = useAudio(enabled, finale);
  return children(fx);
}
const silent = () => () => {};
export function Festival(props) {
  const { pack, page, path, music, sound, open } = props;
  const Trail = pack?.Trail;
  const Interior = path === "/plaza" && pack?.interiors?.[page];
  return (
    <Audio
      key={pack?.id}
      hook={pack?.audio || silent}
      enabled={music && sound}
      finale={
        page === "stage" &&
        pack?.activities.every(([id]) => props.record.done?.[id])
      }
    >
      {(fx) => (
        <>
          {path === "/plaza" && (
            <div className="festival-controls">
              <button
                className="fest-launch"
                data-pack={pack?.id}
                onClick={() => open("board")}
              >
                {pack?.badge} {pack?.title || "Season’s Plaza"}
              </button>
              {Trail && !page && <Trail {...props} fx={fx} />}
            </div>
          )}
          {Interior ? (
            <Interior {...props} fx={fx} />
          ) : (
            page && <Panel key={page} {...props} fx={fx} />
          )}
        </>
      )}
    </Audio>
  );
}
function Panel(props) {
  const {
    page,
    open,
    close,
    pack,
    available,
    select,
    record,
    events,
    temporary,
    complete,
    fx,
  } = props;
  const ref = useRef();
  useEffect(() => {
    window.dispatchEvent(new Event("blur"));
    const node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  const list = pack?.activities || [];
  const done = record.done || {};
  const count = list.filter(([id]) => done[id]).length;
  const ready = pack && count === list.length;
  const activity = list.find(([id]) => id === page);
  const Game =
    pack?.encounters?.[page] ||
    activity?.[4] ||
    (page === "stage" && ready && pack.Finale);
  const gift =
    page.startsWith("gift-") && pack?.gifts?.[Number(page.slice(5)) + 1];
  const passport = page === "passport";
  const title = passport
    ? "Explorer’s Passport"
    : gift
      ? "A little surprise"
      : pack?.titles?.[page] ||
        activity?.[1] ||
        (Game ? pack.title : pack?.quest || "Season’s Plaza");
  return (
    <dialog
      data-pack={pack?.id}
      className="festival"
      ref={ref}
      aria-label={title}
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <header>
        {page !== "board" && (
          <button onClick={() => open("board")} aria-label="Activities">
            ‹
          </button>
        )}
        <h2>{title}</h2>
        <button aria-label="Close festival" onClick={close}>
          ×
        </button>
      </header>
      <div className="fest-body">
        {Game ? (
          <Suspense fallback="Opening…">
            {activity && !Game.handlesDialogue && (
              <p className="fest-line">
                <b>{activity[2]}</b> “{activity[3]}”
              </p>
            )}
            <Game
              {...props}
              id={page}
              complete={(value) => complete(page, value)}
              fx={fx}
            />
            {(done[page] || (page === "stage" && record.stamp)) && (
              <button
                className="fest-btn"
                onClick={() =>
                  open(ready && page !== "stage" ? "stage" : "passport")
                }
              >
                {ready && page !== "stage"
                  ? "Join the celebration"
                  : "✓ View passport"}
              </button>
            )}
          </Suspense>
        ) : passport ? (
          <div>
            {packs.map((p) => (
              <article className="fest-pass" key={p.id}>
                {events[p.id]?.stamp && (
                  <div className="fest-seal" data-pack={p.id}>
                    {p.emblem}
                    <br />
                    {p.stamp}
                  </div>
                )}
                <h3>{p.title}</h3>
                {p.rewards?.(events[p.id])}
                {p.activities.map(([id, label]) => {
                  const souvenir = events[p.id]?.done?.[id];
                  return (
                    <p key={id}>
                      {souvenir ? "★" : "☆"} {label}
                      {typeof souvenir?.design === "string" &&
                        souvenir.design !== id && (
                          <small> · {souvenir.design}</small>
                        )}
                    </p>
                  );
                })}
                {p.cards
                  ?.filter((card) => events[p.id]?.done?.[card.unlock])
                  .map((card) => (
                    <details key={card.title}>
                      <summary>{card.title}</summary>
                      <p>{card.body}</p>
                    </details>
                  ))}
              </article>
            ))}
            <small>
              {temporary
                ? "Your memories last for this visit only."
                : "Memories stay in this browser on this site."}
            </small>
          </div>
        ) : gift ? (
          <>
            {pack?.giftArt?.(gift)}
            <h3>{gift}</h3>
            <p>{pack.giftMessage}</p>
            <button
              className="fest-btn"
              onClick={() => open(pack.giftActivity)}
            >
              Use this gift
            </button>
          </>
        ) : (
          <>
            {available.length > 1 &&
              available.map((p) => (
                <button
                  key={p.id}
                  className="fest-btn"
                  onClick={() => select(p.id)}
                >
                  {p.title}
                </button>
              ))}
            <p>
              {pack?.intro ||
                "Welcome to the festival garden. Explore the paths and look back through your memories."}
            </p>
            <div className="fest-grid">
              {list.map(([id, label, host]) => (
                <button
                  key={id}
                  data-play={id}
                  onClick={() => {
                    fx();
                    open(id);
                  }}
                >
                  <img
                    alt=""
                    src={
                      pack.portraits?.[host] ||
                      "/world/" + host.toLowerCase() + "-close.webp"
                    }
                  />
                  <span>
                    {done[id] ? "✓ " : ""}
                    {label}
                  </span>
                </button>
              ))}
            </div>
            {pack && (
              <button
                className="fest-btn"
                data-play="stage"
                disabled={!ready}
                onClick={() => open("stage")}
              >
                {ready
                  ? record.stamp
                    ? "Replay celebration"
                    : "Join the celebration"
                  : "Celebration · " + count + " / " + list.length}
              </button>
            )}
            <button className="fest-btn" onClick={() => open("passport")}>
              Explorer’s Passport
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}

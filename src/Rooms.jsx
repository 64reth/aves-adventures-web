import Workshop from "./Workshop.jsx";
import { workshops } from "./ingredients";
import { trails } from "./trails";
import StoryDesk from "./StoryDesk";
import Library from "./Library";
import React, { useRef, useEffect, useState } from "react";
import { rooms } from "./roomStories";
import { playSound } from "./utils/audio";
import { roomScene } from "./roomScene";
import "./people.css";
import "./rooms.css";

function Visit({ room, go, journal }) {
  const stage = useRef(),
    dialog = useRef(),
    controller = useRef(),
    preview = useRef();
  const [creative, showDesk] = useState(null);
  const [node, setNode] = useState(null);
  const invite = room.id === "studio" ? 2 : room.id === "bakery" ? 1 : null;
  const [line, ...choices] = room.lines[node] || [];
  function close() {
    dialog.current.close();
    controller.current.paused = false;
    setNode(null);
  }
  const desk = useRef();
  function choose(next) {
    if (next === "story" || next === "card") {
      close();
      controller.current.paused = true;
      showDesk(next);
      return;
    }
    journal.finish(next);

    if (room.desk && next === "mix") {
      close();
      controller.current.paused = true;
      desk.current.showModal();
      return;
    }
    if (next.startsWith("/")) {
      close();
      go(next);
      return;
    }
    playSound(next === "hello" ? "reveal" : "select", 0.14);
    controller.current.paused = true;
    controller.current.change(next);
    setNode(next);
  }
  useEffect(() => {
    const scene = roomScene(stage.current, room, choose, preview.current);
    controller.current = scene;
    return scene.stop;
  }, [room]);
  useEffect(() => {
    if (!node) return;
    const box = dialog.current;
    if (!box.open) box.showModal();
    box.scrollTop = 0;
    box.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
  }, [node]);
  return (
    <section
      className={"hideaway " + room.id}
      ref={stage}
      aria-label={room.title}
    >
      <h1>
        <img alt="" src={"/world/" + room.id + ".png"} />
        {room.title}
      </h1>
      <div className="room-status" role="status" />
      <div className="room-floor">
        <canvas
          tabIndex={0}
          aria-label="Walk with the arrows or tap the floor. Press Enter beside your friend or the activity."
        />
        <button
          className="room-talk"
          onClick={() => controller.current.approach("hello")}
          aria-label={"Talk to " + room.name}
        >
          {room.name}
        </button>
        <button
          className="room-work"
          onClick={() => controller.current.approach("mix")}
        >
          {room.task}
        </button>
        {room.id === "bakery" && (
          <button
            className="cake-hello"
            onClick={() => controller.current.approach("cake")}
          >
            Talk to Birthday Cake
          </button>
        )}
      </div>
      <button
        className="room-exit"
        onClick={() => controller.current.approach("exit")}
      >
        ← Village Lane
      </button>
      {creative && (
        <StoryDesk
          type={creative}
          keepsake={journal.keepsake}
          done={(value) => {
            journal.finish(creative, value);
            showDesk(null);
            close();
          }}
          cancel={() => {
            showDesk(null);
            close();
          }}
        />
      )}
      {room.desk && (
        <dialog
          className="counter-book"
          ref={desk}
          onClose={() => {
            controller.current.paused = false;
          }}
          aria-label={room.task}
        >
          <button className="fold-book" onClick={() => desk.current.close()}>
            Close ×
          </button>
          <Library path={room.id === "studio" ? "/author" : "/links"} go={go} />
        </dialog>
      )}
      <dialog
        ref={dialog}
        className="story-talk"
        aria-labelledby="host-name"
        aria-describedby="host-line"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <div
          className={
            node === "create" ? "story-frame work-frame" : "story-frame"
          }
        >
          <div className="story-medal">
            <img
              hidden={
                node &&
                !["hello", "gift", "adam", "box", "invite"].includes(node)
              }
              src={"/world/" + room.actor + "-close.webp"}
              alt=""
            />
            <canvas
              width="120"
              height="120"
              hidden={
                !node ||
                [
                  "hello",
                  "gift",
                  "adam",
                  "box",
                  "cake",
                  "thankyou",
                  "invite",
                ].includes(node)
              }
              ref={preview}
              aria-hidden="true"
            />
            {room.id === "bakery" && (
              <canvas
                className="cake-medal"
                hidden={!["cake", "thankyou"].includes(node)}
                width="120"
                height="120"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="story-script">
            <h2 id="host-name">
              {["cake", "thankyou"].includes(node)
                ? "Birthday Cake"
                : node === "create"
                  ? workshops[room.id].title
                  : room.name}
            </h2>
            <p id="host-line" aria-live="polite">
              {node === "invite" ? trails[invite].offer : line}
            </p>
          </div>
          {node === "create" ? (
            <Workshop
              id={room.id}
              controller={controller}
              finish={(result) => {
                journal.finish(result);
                close();
              }}
            />
          ) : node === "invite" ? (
            <div className="story-choices">
              <button
                onClick={() => {
                  journal.setProgress({ id: invite, index: 0 });
                  choose("hello");
                }}
              >
                Yes, let’s help!
              </button>
              <button onClick={() => choose("hello")}>Maybe later</button>
            </div>
          ) : (
            <div className="story-choices">
              {node === "hello" && invite !== null && !journal.trail && (
                <button onClick={() => choose("invite")}>
                  Any little adventures?
                </button>
              )}
              {choices.map(([label, next]) => (
                <button key={next} onClick={() => choose(next)}>
                  {label}
                </button>
              ))}
              {node === "hello" && room.desk && (
                <button
                  onClick={() =>
                    choose(room.id === "studio" ? "story" : "card")
                  }
                >
                  {room.id === "studio"
                    ? "Make a tiny story"
                    : "Decorate a postcard"}
                </button>
              )}
              {node === "mix" && workshops[room.id] && (
                <button onClick={() => choose("create")}>
                  {workshops[room.id].offer}
                </button>
              )}
              <button onClick={close}>Bye!</button>
            </div>
          )}
          <button
            className="story-close"
            aria-label="Close conversation"
            onClick={close}
          >
            ×
          </button>
        </div>
      </dialog>
    </section>
  );
}
export default function Rooms({ path, go, journal }) {
  return <Visit journal={journal} key={path} room={rooms[path]} go={go} />;
}

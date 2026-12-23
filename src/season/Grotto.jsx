import React, { useState, useEffect, useRef, useCallback } from "react";
import Cabin from "./Cabin";
import SantaCall from "./SantaCall";
import Flight from "./Flight";
import "./grotto.css";

const colours = { Berry: "#c83548", Pine: "#007060", Sky: "#4373c5" };
const papers = { Vanilla: "#fff3cf", Ice: "#def5ff", Rose: "#ffe5e8" };
const stickers = { Star: "★", Snow: "❄", Heart: "♥" };
function certificate() {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 840;
  const g = c.getContext("2d"),
    img = new Image();
  img.onload = () => {
    g.drawImage(img, 0, 0, 1080, 840);
    g.fillStyle = "#fff2d7";
    g.fillRect(70, 320, 940, 460);
    g.strokeStyle = "#b22840";
    g.lineWidth = 7;
    g.setLineDash([24, 10]);
    g.strokeRect(86, 336, 908, 428);
    g.textAlign = "center";
    g.fillStyle = "#812039";
    [
      "★   NORTH POLE AIR MAIL   ★",
      "Special delivery!",
      "Your Christmas wishes have arrived",
      "at Santa’s workshop in Little World.",
      "AVE’S ADVENTURES   •   avesadventures.com",
    ].forEach((line, i) => {
      g.font = "bold " + [39, 78, 39, 39, 27][i] + "px Georgia";
      g.fillText(line, 540, [420, 522, 595, 646, 718][i]);
    });
    const a = document.createElement("a");
    a.download = "North-Pole-Air-Mail.png";
    a.href = c.toDataURL();
    a.click();
  };
  img.src = "/world/winter/flight.webp";
}
export default function Grotto({
  sound,
  toggleSound,
  reduced,
  fx,
  onExit,
  onDeliver,
  introduced,
  onIntro,
  delivered,
}) {
  const [page, visit] = useState("room"),
    [items, write] = useState([""]),
    [paper, setPaper] = useState("Vanilla"),
    [colour, setColour] = useState("Berry"),
    [decor, setDecor] = useState([]);
  const position = useRef({ id: "ave", x: introduced ? 400 : 305, y: 443 }),
    root = useRef(null);
  const wishes = items.filter((s) => s.trim());
  const arrive = useCallback(() => {
    visit("thanks");
    write([""]);
    setDecor([]);
    onDeliver();
    fx("bell");
  }, [onDeliver, fx]);
  useEffect(() => {
    const view = window.visualViewport,
      el = root.current;
    function resize() {
      el.style.height = (view?.height || innerHeight) + "px";
      el.style.top = (view?.offsetTop || 0) + "px";
      if (
        el.contains(document.activeElement) &&
        document.activeElement.tagName === "INPUT"
      )
        document.activeElement.scrollIntoView({ block: "nearest" });
    }
    resize();
    view?.addEventListener("resize", resize);
    view?.addEventListener("scroll", resize);
    return () => {
      view?.removeEventListener("resize", resize);
      view?.removeEventListener("scroll", resize);
    };
  }, []);
  useEffect(() => {
    root.current.scrollTop = 0;
    root.current.focus({ preventScroll: true });
  }, [page]);
  const btn = (label, action, props = {}) => (
    <button className="fest-btn" onClick={action} {...props}>
      {label}
    </button>
  );
  const choices = (name, palette, value, pick) => (
    <fieldset>
      <legend>{name}</legend>
      {Object.keys(palette).map((k) => (
        <button
          className="fest-btn"
          key={k}
          aria-pressed={value === k}
          onClick={() => pick(k)}
        >
          <i style={{ background: palette[k] }} />
          {k}
        </button>
      ))}
    </fieldset>
  );
  const marks = decor.map((k) => stickers[k]).join("  ");
  const room = page === "room";
  return (
    <div
      className={"np np-" + page}
      ref={root}
      tabIndex={-1}
      style={{ "--paper": papers[paper], "--ink": colours[colour] }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !room) {
          e.preventDefault();
          if (page === "flight") arrive();
          else visit("room");
        }
      }}
    >
      {page !== "flight" && (
        <div className="np-bar">
          {btn(
            room ? "Exit to plaza" : "Back to grotto",
            room ? onExit : () => visit("room"),
          )}
          {btn(sound ? "Sound on" : "Sound off", toggleSound, {
            "aria-pressed": sound,
          })}
        </div>
      )}
      {room ? (
        <>
          <strong>Santa’s Grotto</strong>
          <Cabin
            introduced={introduced}
            visit={visit}
            position={position}
            reduced={reduced}
          />
        </>
      ) : page === "flight" ? (
        <Flight {...{ fx, reduced, marks, arrive }} />
      ) : (
        <section className="np-card">
          {page === "call" && (
            <SantaCall
              phase="call"
              introduced={introduced}
              onIntro={onIntro}
              sound={sound}
              reduced={reduced}
              onWrite={() => visit("edit")}
            />
          )}
          {page === "box" && (
            <>
              <h2>North Pole Air Mail</h2>
              <p>Send a letter from the desk or call Santa at his workshop.</p>
              {btn("Call Santa", () => visit("call"))}
              {btn("Write wishes", () => visit("edit"))}
              {delivered && btn("Save certificate", certificate)}
            </>
          )}
          {page === "edit" && (
            <>
              <SantaCall phase="waiting" reduced={reduced} />
              <h2>Dear Santa,</h2>
              <p>
                Just wishes, please! Leave out your name, address and anything
                private.
              </p>
              {items.map((value, i) => (
                <input
                  key={i}
                  aria-label={"Wish " + (i + 1)}
                  placeholder={"Wish " + (i + 1)}
                  value={value}
                  maxLength={80}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) =>
                    write(items.map((s, j) => (i === j ? e.target.value : s)))
                  }
                />
              ))}
              {items.length < 5 &&
                btn("+ Add a wish", () => {
                  write([...items, ""]);
                  requestAnimationFrame(() =>
                    root.current?.querySelector("input:last-of-type")?.focus(),
                  );
                })}
              {choices("Paper", papers, paper, setPaper)}
              <fieldset>
                <legend>Stickers</legend>
                {Object.entries(stickers).map(([key, s]) => (
                  <button
                    className="fest-btn"
                    key={key}
                    aria-pressed={decor.includes(key)}
                    onClick={() =>
                      setDecor(
                        decor.includes(key)
                          ? decor.filter((k) => k !== key)
                          : [...decor, key],
                      )
                    }
                  >
                    {s} {key}
                  </button>
                ))}
              </fieldset>
              {choices("Envelope", colours, colour, setColour)}
              {btn("Preview letter", () => visit("preview"), {
                disabled: !wishes.length,
              })}
            </>
          )}
          {page === "preview" && (
            <>
              <article>
                <strong>Dear Santa,</strong>
                {wishes.map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
                <b>{marks}</b>
              </article>
              {btn("Edit", () => visit("edit"))}
              {btn("Send by Air Mail", () => visit("flight"))}
            </>
          )}
          {page === "thanks" && (
            <>
              <h2>SPECIAL DELIVERY!</h2>
              <p>Your Christmas wishes have arrived at the North Pole!</p>
              <SantaCall phase="thanks" sound={sound} reduced={reduced} />
              <p>North Pole Air Mail stamp in your Explorer’s Passport</p>
              {btn("Save certificate", certificate)}
              {btn("Write again", () => visit("edit"))}
            </>
          )}
        </section>
      )}
      {page !== "flight" && (
        <small>
          For parents · The call and delivery are pretend. Wishes stay in memory
          on this device until sent or you leave the grotto. No camera or
          microphone.
        </small>
      )}
    </div>
  );
}

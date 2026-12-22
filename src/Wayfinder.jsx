import React, { useRef, useEffect } from "react";
import { Map, X } from "lucide-react";
import "./wayfinder.css";

const places = [
  ["/bakery", "Lola’s Bakery", "bakery"],
  ["/lab", "Adam’s Lab", "lab"],
  ["/cafe", "Boba’s Café", "cafe"],
  ["/author", "Author’s Studio", "studio"],
  ["/lane", "Village Lane", "well"],
  ["/links", "Post Office", "post-office"],
  ["/arcade", "Ave’s Arcade", "arcade"],
  ["/", "Adventure Square", "fountain"],
  ["/shop", "Storybook Shop", "shop"],
];
export default function Wayfinder({ path, go, scene }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.close();
  }, [path]);
  function visit(e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    ref.current.close();
    go(e.currentTarget.pathname, true);
  }
  return (
    <>
      <button
        className="atlas-open"
        aria-label="Village map"
        aria-haspopup="dialog"
        onClick={() => {
          window.dispatchEvent(new Event("blur"));
          ref.current.showModal();
        }}
      >
        <Map size={22} />
        Map
      </button>
      <dialog
        className="atlas"
        aria-labelledby="map-heading"
        ref={ref}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <button
          className="fold"
          aria-label="Close map"
          onClick={() => ref.current.close()}
        >
          <X />
        </button>
        <h2 id="map-heading">Little World</h2>
        <p>Town paths loop. The plaza has one gate on Village Lane.</p>
        <div className="places">
          <svg
            aria-hidden="true"
            viewBox="0 0 600 480"
            preserveAspectRatio="none"
          >
            <path
              d="M233 -10 Q206 120 231 240 T222 500"
              fill="none"
              stroke="#78c7cc"
              strokeWidth="32"
            />
            <path
              d="M46 92 Q104 220 163 96 M103 -10 V490 M-10 240 H610 M551 240 V100 M322 120 V240 M498 240 V392 M420 -10 V490"
              fill="none"
              stroke="#fbe4a3"
              strokeWidth="23"
            />
            <path d="M191 240 H270" stroke="#734035" strokeWidth="53" />
            <path
              d="M193 240 H269"
              stroke="#eead65"
              strokeDasharray="10 2"
              strokeWidth="42"
            />
            <path
              d="M8 240 l12 -12 m-12 12 l12 12 M592 240 l-12 -12 m12 12 l-12 12 M103 8 l-9 10 m9 -10 l9 10 M103 472 l-9 -10 m9 10 l9 -10 M420 8 l-9 10 m9 -10 l9 10 M420 472 l-9 -10 m9 10 l9 -10"
              stroke="#814345"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
          {places.map(([href, label, asset], i) => (
            <a
              key={href}
              style={{
                gridArea: [
                  "bakery",
                  "lab",
                  "cafe",
                  "studio",
                  "well",
                  "post",
                  "arcade",
                  "square",
                  "shop",
                ][i],
              }}
              href={href}
              aria-current={path === href ? "location" : undefined}
              onClick={visit}
            >
              <img src={"/world/" + asset + ".png"} alt="" />
              <span>{label}</span>
            </a>
          ))}
          <a
            className="plaza-map"
            href="/plaza"
            aria-current={path === "/plaza" ? "location" : undefined}
            onClick={visit}
          >
            <i
              aria-hidden="true"
              style={{
                background:
                  scene?.mapArt ||
                  "url(/world/board.png) center/contain no-repeat",
              }}
            />
            <span>Season’s Plaza</span>
          </a>
        </div>
        <div className="stamps" style={{ flexWrap: "wrap" }}>
          <a href="/notice" onClick={visit}>
            Noticeboard
          </a>
          <a href="/books" onClick={visit}>
            All books
          </a>
        </div>
      </dialog>
    </>
  );
}

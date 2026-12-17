import React, { useEffect, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import "./mobile.css";

const phone = matchMedia(
  "(pointer: coarse) and (max-width:600px), (pointer: coarse) and (max-height:600px)",
);
const installed = matchMedia("(display-mode: standalone)");
const root = document.documentElement;
const manifest = document.createElement("link");
manifest.rel = "manifest";
manifest.href = "/manifest.webmanifest";
function resize() {
  root.toggleAttribute("data-phone", phone.matches);
  if (!phone.matches) {
    manifest.remove();
    root.style.removeProperty("--play-height");
    return;
  }
  if (!manifest.isConnected) document.head.append(manifest);
  const vv = window.visualViewport;
  if (!vv || vv.scale === 1)
    root.style.setProperty(
      "--play-height",
      Math.min(innerHeight, vv?.height ?? innerHeight) + "px",
    );
}
resize();
phone.addEventListener("change", resize);
window.visualViewport?.addEventListener("resize", resize);
window.addEventListener("resize", resize);

export default function Immersion() {
  const [failed, fail] = useState(false);
  const [, refresh] = useState(0);
  useEffect(() => {
    const sync = () => refresh((n) => n + 1);
    const listeners = [
      [phone, "change"],
      [installed, "change"],
      [document, "fullscreenchange"],
    ];
    listeners.forEach(([el, event]) => el.addEventListener(event, sync));
    return () =>
      listeners.forEach(([el, event]) => el.removeEventListener(event, sync));
  }, []);
  const full = !!document.fullscreenElement;
  if (!phone.matches) return null;
  if (
    !full &&
    (failed ||
      installed.matches ||
      navigator.standalone ||
      !document.fullscreenEnabled ||
      !root.requestFullscreen ||
      !document.exitFullscreen)
  )
    return null;
  return (
    <button
      className="sound"
      aria-label={full ? "Exit fullscreen" : "Enter fullscreen"}
      onClick={async () => {
        try {
          if (full) await document.exitFullscreen();
          else await root.requestFullscreen();
        } catch {
          fail(true);
        }
      }}
    >
      {full ? <Minimize2 /> : <Maximize2 />}
    </button>
  );
}

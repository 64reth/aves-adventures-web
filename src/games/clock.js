import { createContext, useContext, useEffect, useRef } from "react";
export const PauseContext = createContext(false);

// Each game owns its clock. Keep simulation speed independent of refresh rate.
export function useClock(keys) {
  const paused = useContext(PauseContext);
  const state = useRef({ paused, time: 0, tasks: [] });
  useEffect(() => {
    state.current.paused = paused;
    const release = () => {
      if (keys) keys.current = {};
    };
    if (paused) release();
    window.addEventListener("blur", release);
    return () => window.removeEventListener("blur", release);
  }, [paused]);
  const clock = state.current;
  clock.after = (fn, ms) => clock.tasks.push({ fn, at: clock.time + ms });
  clock.run = (update, draw) => {
    let id,
      previous,
      carry = 0;
    const step = 1000 / 60;
    function tick(now) {
      const delta = previous == null ? step : Math.min(80, now - previous);
      previous = now;
      if (!clock.paused) {
        carry += delta;
        while (carry >= step) {
          carry -= step;
          clock.time += step;
          const due = clock.tasks.filter((t) => t.at <= clock.time);
          clock.tasks = clock.tasks.filter((t) => t.at > clock.time);
          for (const t of due) t.fn();
          update();
        }
        draw();
      }
      id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(id);
      clock.tasks = [];
    };
  };
  return clock;
}

import React, { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { workshops, colours, light } from "./ingredients";
function Rack({ name, items, picks, choose }) {
  const strip = useRef();
  const recent = useRef(null);
  useEffect(() => {
    if (!document.documentElement.hasAttribute("data-phone")) return;
    const observer = new ResizeObserver(() => {
      const item = recent.current;
      if (item?.matches("[aria-pressed=true],:focus"))
        reveal({ currentTarget: item });
    });
    observer.observe(strip.current);
    return () => observer.disconnect();
  }, []);
  function reveal(event) {
    if (!document.documentElement.hasAttribute("data-phone")) return;
    recent.current = event.currentTarget;
    const row = strip.current.getBoundingClientRect();
    const item = event.currentTarget.getBoundingClientRect();
    if (item.left < row.left + 5 || item.right > row.right - 5)
      strip.current.scrollBy({ left: item.left - row.left - 5 });
  }
  const step = (sign) =>
    strip.current.scrollBy({ left: sign * strip.current.clientWidth * 0.8 });
  return (
    <div className="ingredient-rack" role="group" aria-label={name}>
      <b>{name}</b>
      <button aria-label={"Previous " + name} onClick={() => step(-1)}>
        <ChevronLeft size={20} />
      </button>
      <div
        className="ingredient-strip"
        ref={strip}
        onKeyDown={(e) => {
          const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (!dir) return;
          e.preventDefault();
          const siblings = [...strip.current.children];
          siblings[
            (siblings.indexOf(e.target) + dir + siblings.length) %
              siblings.length
          ].focus();
        }}
      >
        {items.map((item) => (
          <button
            key={item}
            aria-pressed={picks.includes(item)}
            onFocus={reveal}
            onClick={(event) => {
              reveal(event);
              choose(item);
            }}
          >
            {colours[item] && (
              <span style={{ backgroundColor: colours[item] }} />
            )}
            {item}
          </button>
        ))}
      </div>
      <button aria-label={"Next " + name} onClick={() => step(1)}>
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
export default function Workshop({ id, controller, finish }) {
  const kit = workshops[id];
  const [recipe, change] = useState({});
  const [last, react] = useState(null);
  const glow = light(recipe.Lights);
  const enough =
    id === "lab"
      ? recipe.Lights?.length > 1
      : id === "bakery"
        ? recipe.Icing &&
          (recipe.Fruit || recipe.Pattern || recipe.Extras?.length)
        : recipe.Flavour && (recipe.Pearls || recipe.Toppings?.length);
  useEffect(() => {
    controller.current.create(recipe);
  }, [recipe]);
  function pick(name, item) {
    const multi = ["Lights", "Effects", "Extras", "Toppings"].includes(name);
    const choices = recipe[name] || [];
    const removing = choices.includes(item);
    const next = multi
      ? removing
        ? choices.filter((v) => v !== item)
        : [...choices, item]
      : removing
        ? []
        : [item];
    change({ ...recipe, [name]: next.length ? next : undefined });
    react(removing ? null : item);
  }
  return (
    <div className="workshop">
      <p aria-live="polite">
        {id === "lab" ? glow + " · " : ""}
        {kit.responses[id === "lab" ? glow : last] ||
          (enough ? kit.finish : kit.intro)}
      </p>
      {kit.racks.map(([name, ...items]) => (
        <Rack
          key={name}
          name={name}
          items={items}
          picks={recipe[name] || []}
          choose={(item) => pick(name, item)}
        />
      ))}
      <div className="story-choices">
        <button disabled={!enough} onClick={() => finish(kit.result)}>
          All ready!
        </button>
        <button
          onClick={() => {
            change({});
            react(null);
          }}
        >
          Start again
        </button>
      </div>
    </div>
  );
}

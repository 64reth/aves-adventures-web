import { books, featuredBook } from "./catalog.js";
import { encounters } from "./dialogue.js";
import { playSound } from "./utils/audio.js";
import { drawFriend } from "./friends.js";
import "./people.css";

function target(choice) {
  if (choice.book)
    return choice.book === "featured"
      ? featuredBook.path
      : books.find((book) => book.id === choice.book).path;
  if (choice.game) return "/arcade/" + choice.game;
  return choice.destination;
}

export function createPeople(shop, go) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dialog = document.createElement("dialog");
  dialog.className = "story-talk";
  dialog.setAttribute("aria-labelledby", "story-name");
  dialog.setAttribute("aria-describedby", "story-line");
  dialog.innerHTML = `
    <div class="story-frame">
      <div class="story-medal"><img alt=""></div>
      <div class="story-script">
        <h2 id="story-name"></h2>
        <p id="story-line" aria-live="polite"></p>
      </div>
      <div class="story-choices"></div>
      <button class="story-close" aria-label="Close conversation" type="button">×</button>
    </div>`;
  const choices = dialog.querySelector(".story-choices");
  const portrait = dialog.querySelector("img");
  let speaker = null;
  function end() {
    speaker = null;
    dialog.close();
  }
  dialog.querySelector(".story-close").onclick = end;
  dialog.oncancel = end;
  document.body.append(dialog);
  function show(id) {
    const node = speaker.nodes[id];
    dialog.dataset.node = id;
    dialog.querySelector("#story-name").textContent = speaker.name;
    dialog.querySelector("#story-line").textContent = node.line.replace(
      "{featured}",
      featuredBook.title,
    );
    portrait.src =
      "/world/" +
      speaker.id +
      (node.portrait === "close" ? "-close" : "") +
      ".webp";
    choices.replaceChildren();
    for (const choice of node.choices) {
      const option = document.createElement("button");
      option.type = "button";
      option.textContent = choice.label;
      option.onclick = () => {
        if (choice.next) show(choice.next);
        else {
          end();
          go(target(choice));
        }
      };
      choices.append(option);
    }
    const goodbye = document.createElement("button");
    goodbye.type = "button";
    goodbye.textContent = "Bye!";
    goodbye.onclick = end;
    choices.append(goodbye);
    if (!dialog.open) dialog.showModal();
    choices.firstChild.focus({ preventScroll: true });
    playSound(id === "hello" ? "reveal" : "select", 0.12);
  }
  const actors = encounters
    .filter((friend) => friend.scene === (shop ? "shop" : "square"))
    .map((friend, i) => ({
      ...friend,
      home: friend.x,
      direction: i ? -1 : 1,
      phase: i * 4,
      facing: 1,
      near: false,
      draw(c, t) {
        drawFriend(c, this, reduced ? 0 : t, speaker === this);
      },
    }));
  function tick(dt, ave) {
    for (const actor of actors) {
      const distance = Math.hypot(actor.x - ave.x, actor.y - ave.y);
      actor.near = !speaker && distance <= 72;
      actor.moving = false;
      if (distance < 88 || speaker === actor) {
        actor.facing = ave.x < actor.x ? -1 : 1;
      } else if (!reduced && !speaker) {
        actor.phase += dt / 1000;
        // Each short walk ends in a pause. Stay inside the clear patrol strip.
        if (actor.phase % 6 < 2) {
          actor.moving = true;
          actor.x += actor.direction * dt * 0.009;
          if (Math.abs(actor.x - actor.home) >= 8) {
            actor.x = actor.home + actor.direction * 8;
            actor.direction *= -1;
          }
        }
        actor.facing = actor.direction;
      }
    }
  }
  function talk(actor) {
    if (speaker || !actors.includes(actor)) return;
    speaker = actor;
    dialog.dataset.speaker = actor.id;
    show("hello");
  }
  return {
    actors,
    tick,
    talk,
    busy: () => dialog.open,
    destroy() {
      end();
      dialog.remove();
    },
  };
}

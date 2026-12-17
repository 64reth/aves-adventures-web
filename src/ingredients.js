// Editable workshop choices and reactions. These lines are drafts for Taryn.
export const workshops = {
  bakery: {
    title: "Lola’s cake stand",
    offer: "All decorations",
    result: "icing",
    racks: [
      ["Icing", "Rose", "Lemon", "Mint", "Sky", "Lilac", "Vanilla"],
      ["Fruit", "Cherries", "Blueberries", "Oranges", "Kiwi"],
      ["Pattern", "Dots", "Hearts", "Stars", "Swirls"],
      ["Extras", "Sprinkles", "Chocolate", "Gold dust"],
    ],
    intro: "Choose your icing, then pile on the decorations!",
    responses: {
      Chocolate: "A chocolate waterfall! Save a drip for me.",
      Sprinkles: "A little rain of sugar, just for us.",
      Stars: "Make a wish on every star!",
      Hearts: "What a lovely surprise for a friend.",
    },
    finish: "I’ll put it in the window. What shall we call it?",
  },
  lab: {
    title: "Adam’s light lab",
    offer: "All experiments",
    result: "lamp",
    racks: [
      ["Lights", "Red", "Green", "Blue"],
      ["Pattern", "Star", "Flower", "Ring", "Moon"],
      ["Effects", "Halo", "Orbit", "Twinkle", "Pulse"],
    ],
    intro: "Switch on two lights. What colour do they make?",
    responses: {
      Yellow: "Red and green light make yellow. A tiny sun!",
      Cyan: "Green and blue light make cyan. Like our brook!",
      Magenta: "Red and blue light make magenta!",
      White: "All three colours make white light. We did it!",
    },
    finish: "We made our own sky. What should we try next?",
  },
  cafe: {
    title: "Boba’s tea bar",
    offer: "All ingredients",
    result: "tea",
    racks: [
      ["Flavour", "Peach", "Berry", "Matcha", "Taro", "Mango", "Cocoa"],
      ["Pearls", "Tapioca", "Lychee", "Popping", "Jelly"],
      ["Toppings", "Cream", "Stars", "Cocoa dust", "Bubbles", "Mint leaf"],
    ],
    intro: "Choose a flavour, then try pearls and toppings!",
    responses: {
      Popping: "Pop! Did you hear that one?",
      Bubbles: "Even my straw is giggling!",
      Jelly: "Wibble wobble! My cup is dancing.",
      Cream: "A cloud landed in your cup!",
    },
    finish: "I’ll give that one a place on my menu!",
  },
};
export const colours = {
  Rose: "#ff779c",
  Lemon: "#ffe162",
  Mint: "#81edb2",
  Sky: "#8dd8ff",
  Lilac: "#c998ed",
  Vanilla: "#fff4d6",
  Peach: "#ffad4e",
  Berry: "#ef608c",
  Matcha: "#9ec859",
  Taro: "#ba8ddd",
  Mango: "#ffcc43",
  Cocoa: "#965445",
  Red: "#fb2e46",
  Green: "#1cdb55",
  Blue: "#286aff",
  Yellow: "#ffeb48",
  Cyan: "#2afcff",
  Magenta: "#ff45e8",
  White: "#fff",
};
export function light(lights = []) {
  const mix = ["Red", "Green", "Blue"].reduce(
    (mask, name, i) => mask + (lights.includes(name) ? 1 << i : 0),
    0,
  );
  return ["Off", "Red", "Green", "Yellow", "Blue", "Magenta", "Cyan", "White"][
    mix
  ];
}

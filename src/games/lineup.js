export const games = [
  {
    title: "Cake Matcher",
    text: "Match cakes and score sweet combos!",
    image: "/assets/characters/cake/cake-character.png",
    bg: "/assets/games/cake-matcher-bg.png",
    gameId: "cake-matcher",
    badge: "PUZZLE",
  },
  {
    title: "Rainbow Run",
    text: "Run, jump and collect stars!",
    image: "/assets/characters/ave/ave-character.png",
    bg: "/assets/games/rainbow-run-bg.png",
    gameId: "rainbow-run",
    badge: "HOT",
  },
  {
    title: "Boba Catch",
    text: "Catch the falling boba pearls!",
    image: "/assets/characters/boba/boba-character.png",
    bg: "/assets/games/boba-catch-bg.png",
    gameId: "boba-catch",
    badge: "FUN",
  },
  {
    title: "Pancake Panic",
    text: "Dodge obstacles on the garden path!",
    image: "/assets/characters/pancake/pancake-character.png",
    bg: "/assets/games/pancake-panic-bg.png",
    gameId: "pancake-panic",
    badge: "FAST",
  },
  {
    title: "Magic Art Studio",
    text: "Draw, stamp and sparkle with Zara!",
    image: "/assets/characters/zara/zara-character.png",
    bg: "/assets/games/art-studio-bg.png",
    gameId: "magic-art",
    badge: "CREATE",
  },
  {
    title: "Lola’s Baking Bonanza",
    text: "Serve cakes fast in Lola’s busy bakery!",
    image: "/assets/characters/lola/lola-character.png",
    bg: "/assets/backgrounds/lolas-bakery-bg.png",
    gameId: "lolas-baking-bonanza",
    badge: "NEW",
  },
];

const colours = [
  "#ba3861",
  "#6658ad",
  "#257c78",
  "#b85e21",
  "#7b48a1",
  "#b14051",
];
games.forEach((game, index) => {
  game.art = "/world/machine" + index + ".png";
  game.colour = colours[index];
});

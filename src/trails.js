// Draft lines for Taryn. Each stop pairs a place with an optional room action.
// A visit alone earns a stamp on the tour. Other trails require a real choice.
export const stops = {
  "/shop": [
    "Storybook Shop",
    "shop",
    "Peek inside a book. What do you see on the first page?",
  ],
  "/arcade": [
    "Ave’s Arcade",
    "arcade",
    "Pick any of the six cabinets for a game.",
  ],
  "/bakery": [
    "Lola’s Bakery",
    "bakery",
    "See who’s hiding beside Lola’s counter.",
  ],
  "/lab": ["Adam’s Lab", "lab", "Try the two switches on Adam’s star lamp."],
  "/cafe": ["Boba’s Café", "cafe", "Can you make your tea fizz?"],
  "/author": [
    "Author’s Studio",
    "studio",
    "Ask Zara to make a tiny story with you.",
  ],
  "/links": [
    "Village Post Office",
    "post-office",
    "Ask Bobby for a sheet of stickers.",
  ],
};
export const trails = [
  {
    title: "Taco’s village tour",
    icon: "shop",
    intro: "Come along! I’ll show you seven doors, one at a time.",
    steps: [
      "/shop",
      "/bakery",
      "/lab",
      "/cafe",
      "/author",
      "/links",
      "/arcade",
    ].map((path) => ({ path })),
    ending:
      "Seven doors, seven stamps! Which place will you show a friend first?",
  },
  {
    offer:
      "Birthday Cake feels a bit wobbly. Will you help us plan a tiny party?",
    title: "A wish for Birthday Cake",
    icon: "bakery",
    intro: "Birthday Cake feels a bit wobbly. Shall we plan a tiny party?",
    steps: [
      {
        path: "/bakery",
        action: "thankyou",
        hint: "Talk to Lola. Meet Birthday Cake and offer to stand beside her.",
      },
      {
        path: "/lab",
        action: "lamp",
        hint: "Light Adam’s star. Choose two colours for a party glow.",
      },
      {
        path: "/cafe",
        action: "tea",
        hint: "Mix a special tea for the toast. Pick a flavour and a topping.",
      },
      {
        path: "/bakery",
        action: "icing",
        hint: "Ice a cake with Lola and finish it with stars or berries.",
      },
    ],
    ending:
      "The star is shining, the cups are full and Birthday Cake sings the very first note!",
  },
  {
    offer: "Bobby has a blank postcard. Shall we make a tiny story for him?",
    title: "The travelling tale",
    icon: "post-office",
    intro: "Let’s turn a little idea into a postcard for the village.",
    steps: [
      {
        path: "/author",
        action: "story",
        hint: "Talk to Zara. Make a tiny story and keep your favourite version.",
      },
      {
        path: "/links",
        action: "card",
        hint: "Talk to Bobby and decorate your story with stickers.",
      },
    ],
    ending:
      "Your story has a stamp of its own. Open your postcard and read it aloud!",
  },
];
export const achievements = {
  lamp: "lamp",
  tea: "tea",
  icing: "icing",
  cyan: "lamp",
  magenta: "lamp",
  pearls: "tea",
  fizz: "tea",
  stars: "icing",
  berries: "icing",
  thankyou: "thankyou",
  story: "story",
  card: "card",
};

// Editable local scripts. These lines are draft dialogue, not published story text.
export const encounters = [
  {
    id: "boba",
    name: "Boba",
    scene: "square",
    x: 350,
    y: 300,
    conversation: "boba-fountain",
    approval: "draft",
    nodes: {
      hello: {
        line: "Pop! Was that a bubble in the fountain, or was it me?",
        choices: [
          { label: "Tell me more", next: "gift" },
          { label: "Where can we play?", next: "arcade" },
        ],
      },
      gift: {
        portrait: "close",
        line: "Adam gave you a present, remember? A little water and… hello, Boba!",
        choices: [
          { label: "Read Boba’s story", book: "the-gift-of-the-boba-tea" },
          { label: "What about games?", next: "arcade" },
        ],
      },
      arcade: {
        line: "The arcade! Think you can catch the pearls in Boba Catch?",
        choices: [
          { label: "Visit the arcade", destination: "/arcade" },
          { label: "Tell me a story", next: "gift" },
        ],
      },
    },
  },
  {
    id: "pancake",
    name: "Pancake",
    scene: "square",
    x: 480,
    y: 385,
    conversation: "pancake-sprint",
    approval: "draft",
    nodes: {
      hello: {
        line: "A breakfast plate? No thanks. These little legs were made for running!",
        choices: [
          { label: "How fast?", next: "run" },
          { label: "What happened at breakfast?", next: "breakfast" },
        ],
      },
      run: {
        portrait: "close",
        line: "Fast enough to leap over a log. Ready, steady… flip!",
        choices: [
          { label: "Play Pancake Panic", game: "pancake-panic" },
          { label: "Back to breakfast", next: "breakfast" },
        ],
      },
      breakfast: {
        line: "There was a CRASH! And then I was off, out into the garden.",
        choices: [{ label: "Read The Bad Pancake", book: "the-bad-pancake" }],
      },
    },
  },
  {
    id: "taco",
    name: "Taco",
    scene: "shop",
    x: 340,
    y: 310,
    conversation: "taco-books",
    approval: "draft",
    nodes: {
      hello: {
        line: "I could help put the books away! Do they go in order of crunchiness?",
        choices: [
          { label: "What’s new?", next: "new" },
          { label: "Your story, please", next: "taco" },
        ],
      },
      new: {
        portrait: "close",
        line: "Look for the little pink ribbon! It’s on {featured}.",
        choices: [
          { label: "See the new book", book: "featured" },
          { label: "Who wrote it?", destination: "/author" },
        ],
      },
      taco: {
        line: "What’s rustling inside that bag? You’ll have to look inside to find out!",
        choices: [{ label: "Read The Crazy Taco", book: "the-crazy-taco" }],
      },
    },
  },
];

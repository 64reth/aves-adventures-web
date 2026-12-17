import { books, featuredBook } from "./catalog";

// Provisional scripts for Taryn. Every line and choice is local.
// A choice with a slash opens a location. Otherwise it names the next line.
const gift = books.find((book) => book.id === "the-gift-of-the-boba-tea").path;
export const rooms = {
  "/bakery": {
    id: "bakery",
    title: "Lola’s Bakery",
    name: "Lola",
    actor: "lola",
    task: "Ice a cake",
    lines: {
      hello: [
        "Ave! I saved you the very last cake. Who shall we surprise?",
        ["My big brother!", "adam"],
        ["Let’s decorate it", "mix"],
        ["Meet Birthday Cake", "cake"],
        ["Try the baking game", "/arcade/lolas-baking-bonanza"],
      ],
      cake: [
        "My candles wobble when everyone starts singing. Would you stand beside me?",
        ["Of course!", "thankyou"],
        ["Peek inside the book", featuredBook.path],
      ],
      thankyou: [
        "Thank you. I think I’m ready for the first note!",
        ["Read a little", featuredBook.path],
      ],
      adam: [
        "Adam! Do you remember the day you came in here to ask for his birthday cake?",
        ["Read a little", featuredBook.path],
        ["Visit Adam", "/lab"],
      ],
      mix: [
        "I’ve got a piping bag in each hand. Which icing goes on top?",
        ["Berry pink", "pink"],
        ["Lemon yellow", "lemon"],
      ],
      pink: [
        "Pink as a rose! What shall we sprinkle over it?",
        ["Stars", "stars"],
        ["Berries", "berries"],
      ],
      lemon: [
        "A little sunshine on a plate! What goes on top?",
        ["Stars", "stars"],
        ["Berries", "berries"],
      ],
      stars: [
        "One for every birthday wish. Shall we take a piece to Adam?",
        ["Visit Adam", "/lab"],
        ["Another cake", "mix"],
      ],
      berries: [
        "One berry for the cake, one for the cook. That’s my rule!",
        ["Another cake", "mix"],
        ["Play with Lola", "/arcade/lolas-baking-bonanza"],
      ],
    },
  },
  "/lab": {
    id: "lab",
    title: "Adam’s Laboratory",
    name: "Adam",
    actor: "adam",
    task: "Light the star",
    lines: {
      hello: [
        "Psst, little sis. My star lamp is nearly ready. Want to test it?",
        ["Light the star", "mix"],
        ["What’s in the box?", "box"],
        ["Find Lola", "/bakery"],
      ],
      box: [
        "You’ll need a little water for this present. And a cup. And maybe a straw…",
        ["See the story", gift],
        ["Meet Boba", "/cafe"],
      ],
      mix: [
        "My lamp has two switches. Pick a light to start with.",
        ["Red light", "red"],
        ["Blue light", "blue"],
      ],
      red: [
        "Now add blue light to the red. Which colour do you think we’ll see?",
        ["Add blue light", "magenta"],
      ],
      blue: [
        "What happens if we shine green light on the same spot?",
        ["Add green light", "cyan"],
      ],
      magenta: [
        "Magenta! Look at that pink glow. My sister the inventor!",
        ["Try again", "mix"],
        ["See Lola", "/bakery"],
      ],
      cyan: [
        "Cyan! That bright blue-green reminds me of the sea.",
        ["Try again", "mix"],
        ["See Boba", "/cafe"],
      ],
    },
  },
  "/cafe": {
    id: "cafe",
    title: "Boba’s Café",
    name: "Boba",
    actor: "boba",
    task: "Mix tea",
    lines: {
      hello: [
        "Shhh… hear that? That’s my pearls rattling. I’m so pleased to see you!",
        ["Mix tea", "mix"],
        ["How did we meet?", "gift"],
        ["Catch the pearls", "/arcade/boba-catch"],
      ],
      gift: [
        "First I was a present. Then you added water. Then… hello, Ave!",
        ["Peek inside", gift],
        ["Find Adam", "/lab"],
      ],
      mix: [
        "Let’s invent a drink. Which colour shall we swirl in first?",
        ["Peach", "peach"],
        ["Strawberry", "berry"],
      ],
      peach: [
        "Sunny peach! Shall we add pearls or let it sparkle?",
        ["Pearls", "pearls"],
        ["Bubbles", "fizz"],
      ],
      berry: [
        "I can smell those berries from here! What’s missing?",
        ["Pearls", "pearls"],
        ["Bubbles", "fizz"],
      ],
      pearls: [
        "Rattle, rattle… Your cup sounds just like me!",
        ["Mix another", "mix"],
        ["Play Boba Catch", "/arcade/boba-catch"],
      ],
      fizz: [
        "Tickly bubbles! One just popped on my nose!",
        ["Mix another", "mix"],
        ["Stop by the bakery", "/bakery"],
      ],
    },
  },

  "/author": {
    id: "studio",
    title: "Author’s Studio",
    name: "Zara",
    actor: "zara",
    task: "Open scrapbook",
    desk: true,
    lines: {
      hello: [
        "I found the very first page! Do you want to hear how Taryn started making books?",
        ["Open the scrapbook", "mix"],
        ["Draw a picture", "/arcade/magic-art"],
        ["Visit the shop", "/shop"],
      ],
    },
  },
  "/links": {
    id: "post",
    title: "Village Post Office",
    name: "Bobby",
    actor: "bobby",
    task: "Pick a postcard",
    desk: true,
    lines: {
      hello: [
        "Four postcards, four stories! Which one would you send to a friend?",
        ["See the postcards", "mix"],
        ["Meet Zara", "/author"],
        ["Find the noticeboard", "/notice"],
      ],
    },
  },
};

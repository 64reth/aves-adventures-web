// Generate discoverable HTML and a readable, script-free book catalogue.
import { productionOrigin, publicUrl } from "../src/domain.js";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createServer } from "vite";
import { games } from "../src/games/lineup.js";
import { books, featuredBook } from "../src/catalog.js";
import { exportMedia } from "./runtime-files.mjs";

const shell = await readFile("dist/index.html", "utf8");
const root = '<div id="root"></div>';
if (!shell.includes(root)) throw new Error("Missing app mount");
if (books.filter((b) => b.featured).length !== 1)
  throw new Error("Select exactly one featured book");
for (const book of books) {
  if (
    !/^[a-z0-9-]+$/.test(book.id) ||
    !/^https:\/\/www\.amazon\.co\.uk\/dp\/[A-Z0-9]{10}$/.test(book.url)
  )
    throw Error("Check book slug or retailer link for " + book.title);
  if (!book.pageText.length || book.pages.length !== book.pageText.length)
    throw new Error("Missing page text " + book.id);
}
await exportMedia();
const site = new URL(process.env.SITE_ORIGIN || productionOrigin);
if (process.env.CF_PAGES_BRANCH === "main" && site.origin !== productionOrigin)
  throw Error("Production SITE_ORIGIN must match " + productionOrigin);
if (site.protocol !== "https:" || site.href !== site.origin + "/")
  throw Error("SITE_ORIGIN must be a bare HTTPS origin");
const origin = site.origin;
const escape = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const places = {
  "/plaza": [
    "Season’s Plaza",
    "Discover festivals, make keepsakes and collect Explorer’s Passport stamps with Ave in Little World.",
  ],
  "/": [
    "Adventure Square",
    "Explore Little World with Ave. Walk across the bridge, meet Taryn Allen’s characters, preview the books and play games in the arcade.",
  ],
  "/lane": [
    "Village Lane",
    "Meet Lola at the bakery, visit Adam’s laboratory and mix tea at Boba’s café.",
  ],
  "/shop": [
    "Storybook Shop",
    "Walk between the shelves of Ave’s Storybook Shop and choose a story to peek inside.",
  ],
  "/books": [
    "Books",
    "Explore Taryn Allen’s illustrated stories, preview two pages of each book and find the Amazon UK editions.",
  ],
  "/bakery": [
    "Lola’s Bakery",
    "Meet Lola and Birthday Cake and ice a cake of your own in the village bakery.",
  ],
  "/cafe": ["Boba’s Café", "Visit Boba in Village Lane and mix a bubble tea."],
  "/lab": [
    "Adam’s Laboratory",
    "Step into Adam’s laboratory and help him light the star.",
  ],
  "/notice": [
    "Village Noticeboard",
    "See the latest Ave’s Adventures book, " + featuredBook.title + ".",
  ],
  "/author": [
    "Author’s Studio",
    "Visit the studio and meet Taryn Allen, the author of Ave’s Adventures.",
  ],
  "/links": [
    "Village Post Office",
    "Choose a book postcard and find official Amazon UK book links for grown-ups.",
  ],
  "/arcade": [
    "Ave’s Arcade",
    "Choose a game in Ave’s Arcade. Match cakes, collect stars or draw a picture with Zara.",
  ],
};
for (const game of games) {
  if (!/^[a-z0-9-]+$/.test(game.gameId)) throw Error("Check game slug");
  places["/arcade/" + game.gameId] = [
    game.title,
    game.text + " Play " + game.title + " in Ave’s Arcade.",
  ];
}
for (const book of books)
  places[book.path] = [
    book.title,
    book.description ||
      "Preview two pages of " +
        book.title +
        " by " +
        book.credit +
        " and find the book on Amazon UK.",
  ];
const paths = Object.keys(places);
const url = (path) => publicUrl(path, origin);
const fallbackLinks = [
  "/",
  "/plaza",
  "/lane",
  "/books",
  "/arcade",
  "/author",
  "/links",
];
const nav = (paths) =>
  '<nav style="display:flex;flex-wrap:wrap;justify-content:center;gap:1em;padding:1em;background:#fff8e5">' +
  paths
    .map((path) => '<a href="' + path + '">' + escape(places[path][0]) + "</a>")
    .join("") +
  "</nav>";
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { default: Library } = await vite.ssrLoadModule("/src/Library.jsx");
  for (const path of [...paths, "/games"]) {
    const canonical = path === "/games" ? "/arcade" : path;
    const book = books.find((b) => b.path === path);
    const [name, summary] = places[canonical];
    const title = escape(name + " | Ave’s Adventures");
    const description = escape(summary);
    const image = escape(origin + (book || featuredBook).cover);
    const alt = escape("Cover of " + (book || featuredBook).title);
    const head = [
      "<title>" + title + "</title>",
      '<meta name="description" content="' + description + '">',
      '<link rel="canonical" href="' + url(canonical) + '">',
      '<meta property="og:url" content="' + url(canonical) + '">',
      '<meta property="og:site_name" content="Ave’s Adventures">',
      '<meta property="og:locale" content="en_GB">',
      '<meta property="og:title" content="' + title + '">',
      '<meta property="og:description" content="' + description + '">',
      '<meta property="og:image" content="' + image + '">',
      '<meta property="og:image:alt" content="' + alt + '">',
      '<meta property="og:type" content="' + (book ? "book" : "website") + '">',
      '<meta name="twitter:title" content="' + title + '">',
      '<meta name="twitter:description" content="' + description + '">',
      '<meta name="twitter:card" content="summary">',
      '<meta name="twitter:image" content="' + image + '">',
      '<meta name="twitter:image:alt" content="' + alt + '">',
    ].join("\n");
    const content = renderToStaticMarkup(
      React.createElement(Library, { path }),
    );
    const intro =
      book || ["/author", "/books", "/links", "/notice", "/shop"].includes(path)
        ? ""
        : '<noscript><p style="padding:1rem;text-align:center">' +
          escape(name) +
          " · " +
          description +
          " Enable JavaScript to play. You can read the book previews here.</p></noscript>";
    const more = canonical.startsWith("/arcade")
      ? games.map((game) => "/arcade/" + game.gameId)
      : ["/shop", "/bakery", "/lab", "/cafe", "/notice"];
    const html = shell
      .replace(/<title>.*?<\/title>/s, () => head)
      .replace(
        root,
        () =>
          '<div id="root"><main style="height:100dvh;overflow:auto;background:#f7dcae;color:#532e30">' +
          nav(fallbackLinks) +
          intro +
          content +
          nav(more) +
          "</main></div>",
      );
    const directory = "dist" + path;
    await mkdir(directory, { recursive: true });
    await writeFile(directory + "/index.html", html);
  }
} finally {
  await vite.close();
}
await writeFile(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n",
);
await writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((path) => "<url><loc>" + url(path) + "</loc></url>").join("\n") +
    "\n</urlset>\n",
);
await writeFile(
  "dist/404.html",
  '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Lost in Little World | Ave’s Adventures</title><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="/world/icon.png"></head><body style="text-align:center;background:#fff8e5;color:#532e30;font:1.1rem system-ui"><main><img src="/world/logo.webp" alt="Ave’s Adventures" style="max-width:100%"><h1>Lost in Little World?</h1><p>We couldn’t find this page. Choose a place to explore.</p>' +
    nav(fallbackLinks) +
    "</main></body></html>",
);
await import("./audit-build.mjs");

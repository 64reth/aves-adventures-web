import sharp from "sharp";
import {
  copyFile,
  mkdir,
  readFile,
  realpath,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { author, books } from "../src/catalog.js";

// Only the approved release list and catalogue exports belong in the upload.
// Read a checked-in manifest rather than scanning the developer's directories.
export async function exportMedia() {
  const list = (
    await readFile(new URL("./runtime-files.txt", import.meta.url), "utf8")
  )
    .trim()
    .split(/\r?\n/);
  const catalogue = [
    author.portrait,
    ...books.flatMap((book) => [book.cover, ...book.pages]),
  ];
  for (const item of [...list, ...catalogue.map((path) => path.slice(1))]) {
    if (
      item !== "_headers" &&
      item !== "manifest.webmanifest" &&
      !/^(?:world|assets|library)\/(?:[\w-]+\/)*[\w-]+\.(?:png|webp|txt|wav|mp3)$/.test(
        item,
      )
    )
      throw Error("Unexpected runtime file " + item);
    const source = resolve("public", item);
    if ((await realpath(source)) !== source || !(await stat(source)).size)
      throw Error("Unsafe or empty release input " + item);
    const dest = "dist/" + item;
    await mkdir(dirname(dest), { recursive: true });
    // Bound the legacy illustrations at twice their largest cabinet size.
    // World art and fixed-cell sprite sheets keep their authored pixel grids.
    if (
      item.startsWith("assets/") &&
      item.endsWith(".png") &&
      !item.includes("sprite-sheet")
    ) {
      const size =
        item.includes("backgrounds/") || item.endsWith("-bg.png")
          ? 1600
          : item.includes("bench-lane")
            ? 1440
            : 512;
      const bytes = await sharp(source)
        .resize({
          width: size,
          height: size,
          fit: "inside",
          withoutEnlargement: true,
        })
        .png({ compressionLevel: 9 })
        .toBuffer();
      if (bytes.length < (await stat(source)).size) {
        await writeFile(dest, bytes);
        continue;
      }
    }
    await copyFile(source, dest);
  }
  const notices = [];
  for (const dependency of [
    "react",
    "react-dom",
    "scheduler",
    "lucide-react",
    "@fontsource/baloo-2",
  ]) {
    const licence = await readFile(
      "node_modules/" + dependency + "/LICENSE",
      "utf8",
    );
    notices.push(dependency + "\n\n" + licence);
  }
  await writeFile("dist/licences.txt", notices.join("\n\n"));
}

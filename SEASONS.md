# Releasing a celebration

The plaza is an enclosed courtyard off Village Lane. The two ordinary streets still loop. The independent courtyard bounds, cached perimeter and single gate live in courtyard.js. Packs may supply their own scene edge colours, forest filter, veil and gate artwork. Its permanent map entry, paths, stations and collision footprints live in village.js, World.jsx and plaza.js. Keep the neutral garden usable between events. The existing Pages pipeline builds the /plaza/ route with https://avesadventures.com/plaza/ as its public address.

## Create a pack

Register a module in src/season/packs.js. Use christmas.jsx as a working example. A pack supplies these fields.

- id is a stable unique storage key. title, quest, intro, emblem and stamp are short visitor-facing strings.
- windows contains inclusive ranges as arrays. [["12-01","12-31"]] repeats every December. [["12-30","01-03"]] spans New Year. [["2027-04-06"],["2028-05-02","2028-05-05"]] illustrates explicit dates only. For movable and regional observances, record region, verified sources, review date and any uncertainty beside each year's dates. Never infer next year's date from last year. Consult people from the relevant community about language, art, food and traditions.
- Larger priority wins, then id alphabetically. Concurrent packs appear on the board for selection. Only one theme and score play at a time. London civil dates refresh at local midnight and on visibility changes. A live activity may finish before the switch. No matches gives the neutral plaza.
- activities is an array of [id, label, host, dialogue, Component]. Map centre, workshop, food, trail, crafts and garden to activity IDs with stations. Reserve board, stage, passport and gift-0 through gift-2. Provide portraits by host or use existing close-ups. Add assets through scripts/runtime-files.txt and check asset rights.
- A component receives id, record, update(patch), complete(souvenir), fx(), open(id), path, close() and travel(path). Reuse a component with different content or lazy-load a new mechanic. Trail optionally presents clues outside the plaza. Finale calls complete() to award the stamp after every activity. Optional gifts, giftActivity and giftMessage configure collectibles.
- theme.ground supplies a colour. Optional theme.outfit(ctx,x,y), weather(ctx,dx,dy,time) and renderStation(ctx,object,time,theme,ave) draw new art on the existing canvas. Respect zero animation time for reduced motion. decorate(record) projects saved choices into the scene. audio is a hook taking enabled and finale and returning an effect trigger. Release audio resources on unmount.
- Optional cards contain unlock (activity id), title and body for recipes, facts or discoveries. Retain archived packs with windows set to [].

## Tests and saves

Run node --test src/season/calendar.test.js and npm run build. With npm run dev visit /plaza/?date=2027-01-01 or /plaza/?event=christmas or /plaza/?event=neutral. Overrides disable writes and are ignored in release builds. Verify navigation, new and returning players, reduced motion, phone landscape, keyboard, rewards and replay on a preview branch.

localStorage key little-world.passport.v1 stores {version:1,events:{[id]:{done,stamp,step,tracking,gifts}}}. A completed activity stores true or a JSON souvenir under done[activityId]. Replays replace that souvenir and retain the stamp. The same annual edition keeps its memories. Use a new id to award separate annual stamps. Future schema changes should read and validate a previous version, write a new key and preserve the old copy. No identity or server sync. Storage failures leave in-memory play available. Sound and adventure preferences stay separate.

Each hostname has its own save. For Christmas launch, encourage families to start on the official domain. Preview progress stays on preview. Before retiring a hostname with existing saves, implement the user-initiated export, validation and merge described in DOMAIN.md. Keep the source available until transfers have been verified.

## Art packs

The Christmas pack owns winterScene.js, the workshop sheets, the character and clue sheets, the score and the festival-specific styles. Put new pack media in its own public/world subdirectory and list every shipped image in scripts/runtime-files.txt. Never register a seasonal asset on an unrelated screen.

Use theme.scene to supply a renderer with these members.

| Member | Responsibility |
| --- | --- |
| load() | Decode and cache the artwork asynchronously. Avoid duplicate loads and keep retries bounded. |
| ground(context, groundStyle) | Draw the district floor, reflected light, roads and static shadows into the shared canvas. It is painted once per scene change. |
| scenery | Decorative props with world coordinates and depth anchors. Keep solids on the permanent station map and leave the walking route clear. |
| draw(context, object, seconds, theme, ave) | Render a station or prop using the pack’s own art, light and animation. Use the object coordinates provided for each wrapped copy. |
| outfit(context, x, y, row) | Optional costume layer over the approved walking sprite. |
| weather(context, dx, dy, seconds) | Draw particles inside each visible copy. Zero time gives a still scene for reduced motion. |

The default garden uses the permanent renderer when no scene is active. Packs may provide badge, emblem and giftArt visuals and style their own data-pack selectors. Preserve activity IDs, progress keys and entry routes between art revisions.

## Christmas courtyard • review build 2

The pack maps stations to activities or clues. The station resolver records each unique clue once. Restore normalises the old step count and honours completed hunts. The interior guard also checks the restored clue count and current district. Pack or route changes close the dialog. Interior components own their renderer and exit controls.

Completing the hunt is independent of Air Mail. Only the airMail flag persists after delivery. Keep wish text in component state, never pass it to the passport, sound, log, network, exported certificate or cinematic. The North Pole call uses two bundled fixed recordings generated locally using Kokoro-82M (bm_george), with timed caption and mouth data in santaScript.js. No voice service runs in the browser. Cabin and flight backgrounds are original generated pixel art. The call uses the existing Santa atlas.

Run node --test src/season/*.test.js for calendar, progress migration and clue order checks. On a fresh profile try the lock before and after the hunt, send with sound disabled, replay with reduced motion and revisit from the map after reloading.

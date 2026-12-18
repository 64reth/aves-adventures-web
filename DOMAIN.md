# Ave’s Adventures and Little World

Use https://avesadventures.com/ for public links and avesadventures.com on screen. For every Season’s Plaza release add permanent destinations to the static route list and use publicUrl from src/domain.js for public shares. Keep internal navigation relative. Give Splatomic the domain layer from little-world-promo/09-brand-assets and verify the final frame, caption, bio and QR destination.

Build with npm run build. Leave SITE_ORIGIN unset in production or set it to https://avesadventures.com. Explicit staging overrides affect discovery metadata only. Review the sitemap, robots, canonical tags and social images for every new route. Before promoting through the existing GitHub integration verify HTTPS and direct paths on the custom host. Keep historic preview links for QA.

## Browser state at 1.0.1

Only ave-sound (yes/no) and ave-adventures-opened (yes or absent) persist. The trail, postcards and game sessions live in memory. Let players finish in the old tab. On the new domain they can set sound again and may see the introduction again. No transfer is needed. No service worker is registered. The phone manifest uses root-relative identity, start and scope. Install from the new address and check it opens before removing any old shortcut.

If saves become persistent before cutover, retain access to the old origin. Offer voluntary versioned JSON export there and import on the new host. Allow only known progress fields with size, type and range checks. Back up existing progress and show a comparison before confirming a merge. Verify after reload and leave the original intact. Never put saves in URLs or export all browser storage.

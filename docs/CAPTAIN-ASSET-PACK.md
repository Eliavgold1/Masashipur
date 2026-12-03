# Captain Asset Pack

The design reference is the new dark-haired captain supplied in the conversation. The pack contains 49 transparent PNG cutouts and matching WebP images, including 31 requested turns, poses and expressions, plus intermediate frames. It also contains 11 animated WebP sequences. The reference guided the illustrations. It is not bundled as a copy of the original upload.

The [manifest](../assets/captain/manifest.json) lists every filename, the image size, its anchor, where it is used, and the frames and timings of each sequence. The PNGs are the full-resolution cutouts from the generated sheets. Runtime poses fit a 480 × 560 transparent canvas. Their foot anchors are aligned to (240, 540). Portraits use 300 × 300 canvases. The game uses WebP and loads animation clips on demand.

| Game event | Captain art |
| --- | --- |
| Deck scenery | Separate storm, sunset and waves silhouettes. |
| Rest day | Rest pose on the deck and breathing sequence when rest is enabled. |
| Captain journal | Writing pose and a short idle sequence on entry. |
| Return to deck | Walking sequence before returning to the current scene pose. |
| World chart or mentor | Map or compass pose and the thinking sequence. |
| Academy, intelligence or inspiration | Reading pose and the page-turn sequence. |
| Crew interaction | Greeting frames when opening the crew cabin or cheering a member. |
| Quest reward | Completion sequence when an action actually earns XP. |
| Level gain | Level-up frames and a dedicated joyful portrait. |
| Weekly battle | Ready pose. The first confirmed move plays defense; a confirmed shield breach plays attack; the final confirmed move plays victory. |

Reduced motion selects still artwork for the same events. Scene selection cancels pending motion. A failed clip keeps the current still image. Animations use distinct images with hard frame cuts. Some expressive or extreme perspectives vary slightly, because the source is a single illustration rather than a rigged model. The loss pose is available for a future explicit defeat event.

The game pre-caches its display-critical poses in revision 26 and caches other assets as they are used. Original PNGs are available as art sources and are excluded from the pre-cache.

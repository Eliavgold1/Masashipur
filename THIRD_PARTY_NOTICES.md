# Crew artwork and character rights

The optional crew roster depicts Luffy, Zoro, Nami, Sanji, Chopper, Usopp, Nico Robin and Nefertari Vivi from **One Piece**. Those characters and related names are third-party intellectual property associated with Eiichiro Oda and their respective rights holders. This repository is an unofficial fan project; it is not affiliated with or endorsed by those rights holders. AI generation does not establish ownership of the underlying character rights or permission for commercial use.

Before public release or commercial distribution, the owner should confirm the necessary rights or replace these eight assets and character identities with original designs. The existing captain, legacy first mate, equipment and original clay artwork remain available.

## Asset provenance

`assets/crew/*.webp` are eight newly generated individual cutouts made during this implementation, not assets recovered from the prior conversation. The supplied `voyage-log-crew-concepts.zip` contains five flattened JPG references. None is embedded as the application interface. Usopp, Robin and Vivi were missing as individual assets in the baseline and are now included.

The built-in image generator produced the cutouts. Prompts specified each named character's recognizable outfit, full-body framing, warm matte sculpted polymer clay, studio light, transparent alpha, and no text or environment. Luffy received a framing correction; Chopper was generated in a second attempt after the first attempt failed. Output images were converted to WebP at 760px height with alpha retained. See `docs/asset-audit.json` for measured transparency and file sizes. Some generated edges retain a soft halo; visual acceptance remains part of final review.

The Captain's Deck uses the approved `02-home-screen-zoro.jpg` for the captain and Zoro's full-body poses and for the weekly category icon tiles. Each captain variant keeps the same stance and wears headwear isolated from the original equipment art. The legacy first mate's full-body sprite extends the original portrait into a matching deck pose. The wide and compact seascapes are background-only illustrations generated from the approved composition. Character selection, boss art, HUD, progress and controls are rendered separately from the scene.

The cinematic deck uses user-supplied clay artwork for the captain and Kraken, two storm backdrops, and the muted lightning loop. New clay views for every crew member and weekly boss were generated from the existing character art and supplied clay references. The user-supplied Kraken action and close-up artwork are used directly. The earlier animation images were used as composition and lighting references.

Seven supplied green-screen clips were composited into transparent, muted WebM layers for the deck, covering Luffy, the four weekly bosses, the Kraken defeat, and Luffy’s victory celebration.

Voyage Log 3.1 uses Sprite Gen to animate the existing eight crew cutouts and the legacy first mate portrait as short, transparent WebP reactions. The facial features, costumes, and artwork come from the original cutouts.

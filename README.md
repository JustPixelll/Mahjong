# Jade Table 1.1

An offline, four-player Chinese Mahjong game for Android 8.0 and newer with a current Android System WebView. Play in landscape against three computer opponents. The game is in English. Version 1.1 installs beside 1.0 and stores its own saved game and preferences. You can keep a 1.0 game in progress.

## Start a hand

Choose **New game**. Chinese Competition opens at 8 points. For a first game, try Hong Kong Classic, Easy opponents, 0 minimum fan and One hand. Select **Deal tiles**. Tap a tile to see its name, then tap it again or press **Discard**. The game draws automatically. When another player discards, select a legal call or **Pass**. Tap **Win** as soon as the finish you want is available.

Tap the center counter for play history or a seat to see public tiles. Pause to change play speed, tile labels or sound. Your game saves on the device after every move. Dealing a new game replaces the save.

## Two tables

| Setting | Hong Kong Classic | Chinese Competition |
|---|---|---|
| Minimum | 0–6 fan | 0–8 points, with 0–7 for practice |
| Scoring | Hong Kong Old Style house table, capped at 13 fan | 81 patterns under the WMO Green Book schedule |
| Flowers | Bonuses count toward the chosen minimum | Each adds one point after qualification |
| Wall | 16-tile reserve | Entire wall in play |
| Dealer | East repeats after a win | Changes after every hand, seats change between rounds |
| Full game | Four rounds of four dealer positions, plus repeats | Four rounds of four hands |

Both use 144 tiles, including flowers and seasons. A win takes precedence over pung or kong, which outrank chow. Only the next player in turn can chow. One winner takes a discard, in turn order. The **Scoring** tab explains minimums, point transfers and other differences. Classic includes the special names Moon from the Bottom of the Sea and Plum Blossom on the Roof as celebrations of rare finishes, with normal Classic scoring. Competition automates turns and scoring and omits tournament clocks and penalties.

## Learn special hands

Open **Hand guide → Competition · 81 → Special** for hands including Nine Gates, Thirteen Orphans, Seven Shifted Pairs and the knitted hands. **All 81** lets you search by number or name. Some entries describe a complete shape. Others are bonuses you combine with a valid hand. Each example highlights the winning tile in gold. Expand **Example score** to see how that hand was won, the declared sets and the full breakdown.

**Hint** recommends a discard, call, pass, kong or win and explains why. If a target is identified, **Example** opens the relevant competition entry. Tap the close button to return. You can accept the move or play your own. The numbers next to each possible finish count unseen copies. An opponent may already hold them. Draw and claim values estimate ordinary finishes from the information visible now. A last tile or a kong replacement can change them.

Opponents and hints use the player's own tiles and the public table. They check special shapes, potential points, the cost of opening the hand and qualifying waits. Easy occasionally makes a random choice. Normal and Hard give more weight to valuable patterns. The advisor uses the strongest evaluation independently of the opponent setting. Planning is heuristic. The scorer calculates a completed hand separately.

## Source and build

Open `assets/index.html` in a current desktop browser for a local preview. No server or network is needed. See [the Android instructions](android/README.md) to build the APK with `bash build.sh`. The distribution excludes signing credentials. Keep your own signing files private for future upgrades.

The Competition calculator is based on [Jeff Wang’s mahjong-algorithm](https://github.com/summerinsects/mahjong-algorithm) under the MIT license. The upstream source and license are in `engine/upstream`. The build script adjusts the scoring schedule and combination rules for the 2021 Green Book, then compiles the calculator and `engine/bridge.cpp` into the bundled WebAssembly module `assets/mcr-core.js`. A regular APK build uses this prebuilt module. To regenerate it, install Zig 0.13.0, place `zig` on PATH or set `ZIG` to its executable, and run `python3 engine/build_core.py`.

Optional checks with Node 20 or newer

- `node tests/guide.cjs` checks all 81 examples against the game scorer.
- `node tests/mcrstrategy.cjs` checks waits and special-hand decisions.
- `node tests/mcrgame.cjs` checks seat changes, scoring transfers, minimums and replacement tiles.
- `node tests/quick.cjs` plays a few Classic hands.
- `node tests/phone.cjs` and `node tests/preview.cjs` use Playwright and a Chromium executable specified via `CHROME`. They write temporary screenshots to `/tmp`.

Artwork includes a generated lake illustration, procedural SVG tiles and a launcher icon with vector source in `tests/icon.svg`. The Cormorant Garamond, Lato and scoring library licenses are in `assets`.

## Rules references

- [World Mahjong Organization, Mahjong Competition Rules, Green Book 2021](https://mahjongclublausanne.ch/wp-content/uploads/2024/03/Greenbook2021_Chinese-EN.pdf), section 3.8 and appendices 1 and 4
- [Mahjong Wiki, Hong Kong Old Style overview](https://mahjong.wikidot.com/rules:hong-kong-old-style-overview)
- [Mahjong Wiki, Hong Kong Old Style gameplay](https://mahjong.wikidot.com/rules:hong-kong-old-style-gameplay)
- [Hong Kong Old Style scoring sheet hosted by Central Florida Mahjong](https://www.cflmahjong.org/wp-content/uploads/2021/09/Mahjong-Hands-Fan-Scoring.pdf)
- [Old Hong Kong Mahjong, rare finishes](https://c.tabletopia.com/games/old-hong-kong-mahjong/rules/mahjong-rules/en#page=23)

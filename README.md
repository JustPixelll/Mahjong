# Jade Table 1.4

Play four-seat Chinese Mahjong in landscape against three computer opponents. Everything runs on your Android device, including scoring, hints, puzzles, records and music. The game is in English and requires Android 8.0 or newer with a current Android System WebView.

![A Competition game with East Wind selected and three unseen copies](docs/screens/table.webp)

[Roadmap and completion checks](ROADMAP.md) · [Interface decisions](docs/INTERFACE.md) · [Install and build](android/README.md)

**Coming from 1.1?** This build installs alongside it. Each version has its own save. Finish an older game in the original app.

## Start a hand

Choose **New game**. Chinese Competition opens at 8 points. For a first game, try Hong Kong Classic, Easy opponents, 0 minimum fan and One hand. Select **Deal tiles**. Tap a tile to see its name, then tap it again or press **Discard**. The game draws automatically. When another player discards, select a legal call or **Pass**. Tap **Win** as soon as the finish you want is available.

Tap the wall counter for **Play history → Unseen copies** or a seat to see public tiles and its playing style. Pause for **Play**, **Tile aids** and **Style**. The app saves each move. Replacing an unfinished regular match asks for confirmation. Practice uses its own save.

## What’s new in this build

The three milestones ship together in 1.4.

| Milestone | What to try |
|---|---|
| 1.2 · Learn a hand | Choose **Practice → #19 Seven Pairs → Beginner**. Use **Hint** to find the odd tile. In a regular game, open **Hint → Compare** to see other plans. |
| 1.3 · Learn from opponents | Try **Master** in New game. After a hand, choose **Review → Try another move**. Play the alternate line or return at any time. |
| 1.4 · Make the table yours | Visit **Record** for statistics by ruleset. Change **Settings → Style** for table and tile finishes. Enable optional table music under **Play**. |

![A practice lesson for Seven Pairs with three starting levels](docs/screens/lesson.webp)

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

**Compare** shows up to three candidate finishes. Each option shows the named pattern’s value and progress. The raised tile is the proposed discard. Underlines mark tiles to keep. The example total can include extra patterns and shows one possible scoring finish. Tap **Select** to return with a tile raised, then decide whether to discard. There may be fewer alternatives near the end of the wall.

![Two needed Bamboo tiles complete this Pure Straight plan](docs/screens/plans.webp)

### Practice, puzzles and medals

- **Practice** starts partway through a Competition hand at the normal eight-point minimum. Each of the 81 entries has Beginner, Intermediate and Advanced positions. Hints know your training goal. A prepared position gives a possible route and other players can still interrupt it. Try again for another deal.
- **Daily puzzle** asks which discard leaves the most unseen copies that could win on your next ordinary draw. All tied best answers count. After the first answer you can compare every discard. Your device’s local calendar determines the puzzle.
- **Collection** counts a scoring pattern once per regular Competition win. You earn bronze at one, silver at five and gold at ten. Win at Hard difficulty with the eight-point minimum for a separate mastery mark. Tap a pattern to see its first winning hand and best score. Practice, puzzles and replay have separate records.
- **Record** separates Classic fan and Competition point totals. Finish a hand to unlock Moonlight, win a hand for Celadon, finish ten for Cinnabar and earn five patterns for Porcelain. The four winds change the lighting and framing of the lake scene. Motion, sound effects and table music have independent switches.

### Decisions and replay

**Safe** emphasizes speed and lower discard risk. **Balanced** considers value too. **Ambitious** pursues higher-scoring patterns. An exclamation mark warns about higher estimated risk based on visible sets and discards. Even a low-risk tile can lose.

With **Personalities**, Lin plays for speed, Mei plays defensively and Bo aims for high values. **Master** adjusts their choices to the score, remaining draws and exposed sets. Difficulty still controls how strongly they play.

![Reviewing a discard and seeing how another player used it](docs/screens/review.webp)

**Review** reconstructs your turns from the finished hand. **Table** shows the public information at the selected move. The replay starts with the same tiles, hands and wall. Later choices can change. Return to the original result with **End replay**. While that result remains saved, **Record → Last hand** brings it back. Dealing the next hand replaces its review.

## Source and build

Open `assets/index.html` in a current desktop browser for a local preview. No server or network is needed. See [the Android instructions](android/README.md) to build the APK with `bash build.sh`. The distribution excludes signing credentials. Keep your own signing files private for future upgrades.

The Competition calculator is based on [Jeff Wang’s mahjong-algorithm](https://github.com/summerinsects/mahjong-algorithm) under the MIT license. The upstream source and license are in `engine/upstream`. The build script adjusts the scoring schedule and combination rules for the 2021 Green Book, then compiles the calculator and `engine/bridge.cpp` into the bundled WebAssembly module `assets/mcr-core.js`. A regular APK build uses this prebuilt module. To regenerate it, install Zig 0.13.0, place `zig` on PATH or set `ZIG` to its executable, and run `python3 engine/build_core.py`.

Optional checks with Node 20 or newer

- `node tests/guide.cjs` checks all 81 examples against the game scorer.
- `node tests/mcrstrategy.cjs` checks waits and special-hand decisions.
- `node tests/mcrgame.cjs` checks seat changes, scoring transfers, minimums and replacement tiles.
- `node tests/quick.cjs` plays a few Classic hands.
- `node tests/coach.cjs` exercises alternative plans, opponent behavior, calls and hidden-information boundaries.
- `node tests/training.cjs` checks tile inventories and possible completions for all 243 practice configurations, plus puzzle grading.
- `node tests/review.cjs` and `node tests/records.cjs` check replay, duplicate credits and milestone awards.
- `node tests/phone.cjs`, `node tests/feedback.cjs` and `node tests/journey.cjs` use Playwright and a Chromium executable specified via `CHROME`. Each accepts the path to an extracted APK’s `assets/index.html`. The phone check writes temporary screenshots to `/tmp`.

The app bundles an original instrumental loop and tile sound. Artwork includes a generated lake illustration, procedural SVG tiles and a launcher icon with vector source in `tests/icon.svg`. The Cormorant Garamond, Lato and scoring library licenses are in `assets`.

## Rules references

- [World Mahjong Organization, Mahjong Competition Rules, Green Book 2021](https://mahjongclublausanne.ch/wp-content/uploads/2024/03/Greenbook2021_Chinese-EN.pdf), section 3.8 and appendices 1 and 4
- [Mahjong Wiki, Hong Kong Old Style overview](https://mahjong.wikidot.com/rules:hong-kong-old-style-overview)
- [Mahjong Wiki, Hong Kong Old Style gameplay](https://mahjong.wikidot.com/rules:hong-kong-old-style-gameplay)
- [Hong Kong Old Style scoring sheet hosted by Central Florida Mahjong](https://www.cflmahjong.org/wp-content/uploads/2021/09/Mahjong-Hands-Fan-Scoring.pdf)
- [Old Hong Kong Mahjong, rare finishes](https://c.tabletopia.com/games/old-hong-kong-mahjong/rules/mahjong-rules/en#page=23)

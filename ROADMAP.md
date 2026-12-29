# Jade Table · Single-player roadmap

The game runs locally with three computer opponents. A milestone closes when each listed event can be observed in the game or reproduced by its focused checks. The checkboxes track acceptance criteria. All game records stay on the device. Multiplayer is outside this roadmap and will be reconsidered after the base game is ready.

**1.4 status** · The cumulative APK is built and signed. The three groups below ship together. Checked items have implementation and local evidence. The final physical-device check is open.

[Player guide](README.md) · [Interface decisions and screenshots](docs/INTERFACE.md) · [Android build](android/README.md)

## 1.2 · Learn a hand

- [x] **Pattern book** — Open the book, search by name or number, filter the 81 patterns by progress and open the illustrated score for an entry.
- [x] **Earned medals** — A player victory in Competition records each distinct scoring pattern once. Win once for bronze, five times for silver and ten for gold. A Hard win at eight points also earns mastery. Reopening results must leave these counts unchanged.
- [x] **First wins** — Open an earned pattern after restarting. The first hand, date, personal best hand value and count are still there.
- [x] **Compare strategies** — Ask for a hint on a hand with alternatives. Compare target, progress, value and useful tiles. Select a route to see which tiles to keep and which discard it suggests. The player chooses whether to play it.
- [x] **Play style** — Switch Safe, Balanced and Ambitious on the same hand. The recommendation is recalculated, with a reason, without committing a move. Its scoring follows the selected ruleset.
- [x] **Tile aids** — Select a tile to find matches and unseen copies. Turn on group markers for matching sets and runs, and inspect live winning tiles. Each aid can be switched off independently.
- [x] **Risk and calls** — Turn on danger indicators and inspect a call or kong before accepting it. See what changes, including when opening would break a closed hand. The player can back out.
- [x] **Practice** — Choose any of the 81 goals and one of three starting levels. The table deals a prepared position with a legal inventory, a goal and live opponents. A result distinguishes achieving the target from simply winning.
- [x] **Protect a match** — Leave a regular match, practice another hand, then return to the identical saved match. Practice awards no match medals.
- [x] **Daily puzzle** — The same calendar date produces the same discard challenge offline. Select a tile and submit. All ties are accepted. Show the best wait and explanation, and remember the first answer.

**Checks** · [Scoring examples](tests/guide.cjs) · [Collection credits](tests/records.cjs) · [Special hands](tests/mcrstrategy.cjs) · [Advice and calls](tests/coach.cjs) · [243 prepared positions and puzzle grading](tests/training.cjs) · [Save isolation](tests/journey.cjs)

## 1.3 · Learn from opponents

- [x] **Personalities** — Lin pushes for speed, Mei considers risk and Bo pursues higher values. Inspect an opponent to identify their style. Difficulty and personality are separate controls.
- [x] **Adaptive table** — Enable Master. Opponents adjust strategy to standings and remaining tiles. Swapping hidden hands or reordering the wall must leave a deterministic decision unchanged.
- [x] **Review** — Finish a hand and step through your decisions in both directions. Each entry restores the rack, relevant table information and the move actually played.
- [x] **Analysis** — Review a discard or passed call to compare the actual move against a suggestion based on the information available at the time.
- [x] **Try another move** — Replay from a decision and take a different action. Leave the replay to return to the original result, with scores, save, statistics and medals intact.

**Checks** · [Opponent choices and hidden tiles](tests/coach.cjs) · [Review actions and branches](tests/review.cjs) · [Play an alternate ending](tests/journey.cjs)

## 1.4 · Make the table yours

- [x] **Personal record** — Finish regular hands in both rulesets. Inspect wins, win rate, streaks, highest hand and frequently scored patterns. Exclude practice, puzzles and retries.
- [x] **Unlocks** — See the condition for each locked finish. Fulfil it in play, switch table or tiles, restart and see the choice preserved.
- [x] **Round scenery** — Progress through the four winds and see a distinct setting for each without obscuring playable tiles.
- [x] **Physical feedback** — Draw and discard a tile. The new tile and latest discard have distinct motion cues and tile sounds. Muting effects preserves visual cues.
- [x] **Rare wins** — Earn a high-value finish and see a distinct celebration. Reduced motion preserves the result and skips the flourish.
- [x] **Soundtrack** — Enable original instrumental music independently of effects. Leaving the app suspends it. Returning resumes the selected setting.
- [x] **Usable controls** — On a compact landscape screen, start a match, select a tile, cancel a preview, read a hint and get back to the same decision. Icons, shapes and positioning reinforce text. No action requires color or sound alone.

**Checks** · [Statistics and unlocks](tests/records.cjs) · [Motion, wind scenery and audio](tests/feedback.cjs) · [Phone-size controls](tests/phone.cjs) · [Interface walkthrough](docs/INTERFACE.md)

## Added while playing the game

- [x] **Save replacement** — Start another match while one is in progress. Cancel the warning and resume the original hand.
- [x] **All unseen tiles** — Tap the wall counter and open Unseen copies. The grid contains the 34 regular tile types. Hidden hands and future draws have no effect on the count.
- [x] **Last hand** — After returning home from a completed hand, choose Record → Last hand. Review opens again until the next hand replaces the result.
- [x] **Final discard** — Ask for a hint with no draws remaining. If you cannot win, the coach explains defensive play and offers no future waits.
- [x] **Mixed kongs** — Compare a hand with a concealed kong and a melded kong. Its six-point variant links to guide entry 57. A Classic kong decision uses the same policy live and in review.

## Release gate

- [x] Legacy scoring examples and both rulesets still work. Android build, signature verification and offline browser checks pass.
- [ ] Install on a physical Android phone, launch offline, use system Back from a hint and a call preview, background the app with music on, then return and confirm the same decision and sound setting. Record Android and WebView versions and the outcome here.

### Evidence for the 1.4 package

- APK version 1.4, code 5, package `at.jadetable.mahjong.jade`. Its manifest requests no permissions. The build checked alignment and APK signature schemes v2 and v3.
- SHA-256 of the supplied APK is `289dd789679db4af080928e3a2e66507eb2d471d420ba00404dc8a708c6747d2`. A build with a different signing key will produce a different file.
- All packaged assets matched the working tree byte for byte. Phone, feedback and journey checks ran in Chromium against the extracted APK files. Visibility changes were simulated. See [the build instructions](android/README.md) and [test commands](README.md#source-and-build).
- All 81 Competition examples score correctly in the bundled calculator. The 243 training checks establish a possible winning path with the right inventory. Opponents can interfere in live play.
- The [Classic smoke check](tests/quick.cjs) and [Competition table checks](tests/mcrgame.cjs) cover the core turn and scoring paths. These checks do not certify every possible hand combination.

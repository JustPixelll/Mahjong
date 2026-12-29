# How the table supports a decision

A player learns to read a Mahjong hand by comparing tiles. The screen needs to show whose move it is, what changed and which action is available. The explanation can wait until the player asks. A new player should also be able to stop and look up a pattern without forfeiting a call.

## The table

![A live Competition hand. East Wind is raised over its original position, with the remaining copies and Discard below the public table.](screens/table.webp)

| Player’s question | Where to look | What stays visible without the words |
|---|---|---|
| Whose turn is it? | Seat badges and center compass | A pointer above the active badge and the fixed four seat positions |
| What did I draw? | Right end of the rack | A gap before the drawn tile |
| What just happened? | Discards beside each player | The newest discard has an outline and arrow. Sound and movement are optional. |
| What did I select? | Rack and strip immediately above it | The selected tile rises in place. Matching tiles gain a diamond. |
| What can I do? | Controls beside the rack | The primary action has a filled, raised shape. Calls show the actual tiles that would form a set. |
| Can I finish? | Winning tiles beside the selection | The actual faces appear. Tap to see counts and separate draw and claim scores. |
| How can I check? | Hint or Guide, upper right | A bulb and open book remain in the same position throughout play. |

The rack has the largest tile faces because it is the most frequent touch surface. Public tiles are smaller and grouped by player. Tap the player or their discards for a larger view. The center counter opens play history and a full count of unseen copies. The table pauses while a panel is open.

Selecting a tile leaves its tap area in place. Tap a different tile to change the selection, tap the same one twice to discard from an unselected state, or use the separate Discard button. Call preview shows the remaining rack and the cost of opening a set. Back cancels the preview. A winning claim gets a direct Win button. If several calls compete for space, the exact tile choices take priority over repeating the discard name.

## From a first deal to a decision

The home screen gives Play the largest target. Continue takes that position during a match. The secondary row offers practice and reference. Daily puzzle, Collection and Record stay together off the table, so progress tracking never takes space from the hand.

![Beginner practice for Seven Pairs](screens/lesson.webp)

A practice entry starts with an illustrated target. Its three starting levels control how far the deal is from a possible finish. They are separate from regular opponent difficulty. Practice has its own save. The result explicitly identifies whether the target scored.

![The Pure Straight plan, showing present and needed tiles](screens/plans.webp)

On a regular discard turn, **Hint → Compare** keeps the plans on one side and a common rack on the other. Underlines show what stays. The raised tile is the discard. Missing faces sit directly below the current rack. The first compact layout pushed the missing tiles below the fold. Moving the explanation beneath the two rows made the comparison visible at 640 × 360. Selecting a plan raises the proposed tile on the table. The player still controls the discard.

## After a hand

![Review at the fourth decision of a hand. Another player called chow on the selected discard.](screens/review.webp)

The left timeline uses real tile faces. The right side shows the rack at the decision, the action, its visible consequence and the coach’s reasoning. **Table** restores the relevant public information. Advice uses only information the player had at that point. **Try another move** restores a copy of the position, including the remaining wall, so the player can explore the consequence. The original score, save, medals and puzzle record stay unchanged.

## Research behind the choices

- [Xbox Accessibility Guideline 112, UI navigation](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-112-ui-navigation) informed predictable action placement and a common close control. The Android Back handler follows the same panel stack.
- [Xbox Accessibility Guideline 114, UI context](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/114) informed visible outcomes, short labels and access to detail on demand. A tile illustration communicates a chow more directly than three suit names. Consequential actions such as replacing a save retain explicit text.
- [Xbox Accessibility Guideline 103, additional cues](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103) informed redundant visual signals. Warnings use an exclamation mark, selections move, groups have dots or a line, and the most recent tile carries an arrow. Players can turn off sound and motion independently.
- [Android touch target guidance](https://support.google.com/accessibility/android/answer/7101858?hl=en) recommends a 48 dp target. Fourteen tiles in a 640-wide landscape viewport leave less than that per tile. The fixed rack, separate Discard button and preview step reduce errors. Some compact controls remain below that target. The current checks cover touch layouts and browser behavior. Physical-device ergonomics and screen-reader testing remain open.

## How to check a UI change

1. Start a game at 640 × 360 and a wider landscape size. Select two adjacent tiles. Only the last one should be raised. Open a hint, compare a plan, then cancel. No discard should have occurred.
2. Start a discard claim, inspect the proposed set and cancel. Confirm that Pass and every legal call remain reachable. Test a concealed kong and an added kong as well.
3. Disable sound and motion. Find the active seat, last discard, new draw and selection. Repeat with optional tile aids and numeric labels off.
4. Save, practice a target and return. Finish the match hand, review a decision and play a different move. Returning must restore the original result. Reopen it from Record.
5. On a physical phone, check the system Back gesture, interruption by another app and return to the same decision. Record device results in the [roadmap](../ROADMAP.md).

The screenshots above are Chromium renders from the packaged assets. The table, comparison and review come from one seeded game.

## Working in parallel

For this release, strategy, practice and history were separate work areas with focused checks. One integration pass connected their actions and handled the Android build. A second review checked strategy against both rulesets, save isolation and crowded call choices independently. This follows the [OpenAI guidance on delegating independent tasks and coordinating shared files](https://developers.openai.com/api/docs/guides/agents-api/multi-agent). The useful boundary is the game decision. A change to scoring needs a scoring example, a new control needs a way back, and a replay change needs proof the saved match survives.

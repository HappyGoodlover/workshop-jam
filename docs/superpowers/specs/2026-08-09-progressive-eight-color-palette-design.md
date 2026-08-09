# Workshop Jam: Progressive Eight-Color Palette Design

## Goal

Prevent color matching from becoming repetitive by gradually expanding the playable palette from four to eight clearly distinguishable part types.

## Unlock Schedule

- Levels 1–5: four base types: red bolt, yellow gear, blue plate, and green spring.
- Levels 6–10: unlock purple.
- Levels 11–15: unlock pink.
- Levels 16–20: unlock cyan.
- Level 21 and later: unlock lime, making all eight types available permanently.

A newly unlocked type is available throughout its five-level band and remains available in every later level.

## Part Identity And Accessibility

- Each type has a unique icon as well as a unique color, so matching never depends on color alone.
- Purple, pink, cyan, and lime are selected to remain visually distinct from the existing red, yellow, blue, and green palette on a phone display.
- Orange is not introduced because it is too close to yellow.

## Level Generation

- The existing five level templates and their physical blocker geometry remain unchanged.
- For levels after the first five, template part types are remapped only within the currently unlocked subset.
- Each generated level must contain every appearing type in a multiple of three so tray matching can always clear all parts.
- The remapping must be deterministic for a level number: restarting a level produces the same parts, while later levels vary their palette composition.
- Existing direction rules, locks, fragile parts, hidden layers, tray capacity, and overlap validation remain unchanged.

## Player Feedback

- When entering levels 6, 11, 16, and 21, the level hint announces the newly unlocked color and icon.
- The regular game board remains uncluttered; no permanent palette legend is added.

## Validation

- Automated tests cover the exact unlock thresholds, unlocked type counts, deterministic mapping, and triple-match-safe counts for representative levels in every band.
- Existing geometry tests must continue passing for all templates and generated cycles.
- The Android APK is rebuilt and installed on the connected Galaxy A50 for a smoke test at a post-unlock level.

## Acceptance Criteria

1. The game has exactly four available types through level 5 and eight from level 21 onward.
2. One additional type unlocks at levels 6, 11, 16, and 21 in the approved order: purple, pink, cyan, lime.
3. Every generated level remains solvable through triple matching.
4. Replaying the same level preserves its type layout.
5. Existing game mechanics and visible physical layering continue to work.

# Workshop Jam: Progressive Levels And Palette Design

## Goal

Make the game more challenging and engaging by gradually increasing both level complexity and the number of simultaneously available part types.

## Level Progression Bands

| Band | Levels | Templates | Repetition | Complexity | Notes |
|------|--------|-----------|------------|------------|-------|
| 1 | 1–5 | 1–3 (hardened) | every 5 levels | ↑↑ | Existing templates 1–3 get more blockers, locks, fragile parts, and hidden layers. |
| 2 | 6–11 | 4–5 (hardened) | every 5 levels | ↑↑↑ | Existing templates 4–5 get more blockers, locks, fragile parts, and hidden layers. |
| 3 | 12–18 | 6–7 (new) | every 7 levels | ↑↑↑↑ | Two new templates with higher blocker density, locks, fragile parts, and hidden layers. |

- Template 6 introduces a lock that requires a key from template 5.
- Template 7 introduces a hidden layer that must be revealed before its parts can be extracted.
- Template 8 is reserved for future expansion.

## Palette Progression Bands

| Band | Levels | Available Types | New Type | Icon | Color |
|------|--------|-----------------|----------|------|-------|
| 1 | 1–5 | 4 | — | — | — |
| 2 | 6–11 | 5 | purple | ✿ | #7a5489 |
| 3 | 12–17 | 6 | pink | ❀ | #cf5b88 |
| 4 | 18–24 | 7 | cyan | ❖ | #54abb5 |
| 5 | 25+ | 8 | lime | ⚬ | #a6bb43 |

- Each new type is available throughout its band and remains available in every later level.
- The palette is deterministic: the same level always shows the same types.

## Level Generation

- The existing five templates are split into two bands:
  - Templates 1–3 are hardened for levels 1–11.
  - Templates 4–5 are hardened for levels 6–11.
- Two new templates (6–7) are introduced for levels 12–18.
- Each generated level must contain every appearing type in a multiple of three so tray matching can always clear all parts.
- The remapping must be deterministic for a level number: restarting a level produces the same parts.
- Existing direction rules, locks, fragile parts, hidden layers, tray capacity, and physical layering remain unchanged.

## Player Feedback

- When entering levels 6, 12, 18, and 25, the level hint announces the newly unlocked color and icon.
- The regular game board remains uncluttered; no permanent palette legend is added.

## Validation

- Automated tests cover the exact unlock thresholds, unlocked type counts, deterministic mapping, and triple-match-safe counts for representative levels in every band.
- Existing geometry tests must continue passing for all templates and generated cycles.
- The Android APK is rebuilt and installed on the connected Galaxy A50 for a smoke test at a post-unlock level.

## Acceptance Criteria

1. Levels 1–11 use templates 1–5 (hardened) and repeat every 5 levels.
2. Levels 12–18 use templates 6–7 (new) and repeat every 7 levels.
3. Palette grows from 4 to 8 types across levels 1–25.
4. Every generated level remains solvable through triple matching.
5. Replaying the same level preserves its type layout and geometry.
6. Existing game mechanics and visible physical layering continue to work.

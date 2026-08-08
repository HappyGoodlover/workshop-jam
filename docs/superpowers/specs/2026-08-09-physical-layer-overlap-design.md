# Workshop Jam: Physical Layer Overlap Design

## Goal

Make blocking relationships immediately understandable without instructions. If one part blocks another, the upper part must visibly and physically overlap the lower part on the board.

## Visual Model

- A blocking relationship is valid only when the blocker and blocked part have a clearly visible screen-space overlap.
- The blocker is rendered above the blocked part with a higher stacking order, a small upward lift, and a strong cast shadow.
- The lower part remains partly visible around the blocker so the player can recognize it as a separate object beneath the upper part.
- The visible portion of a blocked part is slightly darker than a free part, reinforcing depth without replacing the physical overlap cue.
- Free parts retain the bright pulsing outline and direction arrow used by the current visual language.
- Blocked parts do not show the current cross badge or diagonal hatch. Those symbols describe state but do not explain which object causes it.
- Locked parts remain visually distinct because locks are a separate obstacle, not a physical layer relationship.

## Level Geometry

- Coordinates for every level are adjusted so each ID in a part's `blockers` list corresponds to a real overlap with that part.
- A blocker must cover at least 15% of the smaller part's axis-aligned screen area while leaving enough of both silhouettes visible to identify them.
- Unrelated parts may overlap only when their stacking does not suggest a false blocking relationship.
- Endless-level coordinate variation must preserve these overlaps. Random horizontal shifts that can separate dependency pairs are removed or changed so related parts move together.
- Existing dependency order, part types, directions, locks, fragile parts, hidden layers, and tray rules remain unchanged unless geometry makes a minimal dependency correction necessary.

## Interaction And Feedback

- Only free parts display the active outline and extraction arrow.
- Tapping the visible edge of a blocked part still rejects the action and briefly emphasizes the upper blocker or blockers, making the cause explicit.
- When the final blocker is removed, the newly free lower part receives a short reveal highlight before settling into the normal available pulse.
- Extraction animations continue to move above lower layers until the extracted part leaves the board.

## Implementation Boundaries

- Keep the dependency graph as the gameplay source of truth; geometry visualizes it rather than replacing it with collision-based rules.
- Add a screen-space overlap validation helper so level data can be checked against blocker relationships.
- Derive stacking and depth styling from the existing `depthOf` calculation.
- Keep changes focused on board geometry, rendering classes, depth effects, and blocker feedback. Do not redesign the tray, menus, progression, or special-part mechanics.

## Validation

- Automated checks verify that every active blocker pair overlaps by at least 15% of the smaller part's axis-aligned screen area at base coordinates and generated endless-level coordinates.
- Rendering tests or DOM assertions verify that upper parts receive higher stacking order than parts they block.
- Interaction tests verify that blocked parts cannot be removed, newly exposed parts become available, and lock behavior remains separate.
- Manual verification is performed at the Galaxy A50 viewport and a narrower mobile viewport. Every unavailable non-locked part must have a visibly overlapping part above it without relying on text, crosses, or hatching.

## Acceptance Criteria

1. A player can identify why every non-locked unavailable part is blocked by looking at the board alone.
2. Every blocker relationship is represented by a clear physical overlap and correct stacking order.
3. No visually separate side-by-side parts have an invisible blocker relationship.
4. Removing an upper part clearly reveals and activates the lower part.
5. Existing level mechanics and mobile controls continue to work.

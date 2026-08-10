# Workshop Jam: Progressive Mechanics And Palette Design

## Goal

Introduce mechanics and colors gradually with a clear progression curve. Every 5 levels a new color unlocks, starting from level 2 new mechanics appear every 5 levels.

## Progression Schedule

| Level | Available Colors | New Mechanic | Notes |
|-------|------------------|--------------|-------|
| 1 | 4 (bolt, gear, plate, spring) | Tap only | Tutorial level |
| 2–5 | 4 | Swipes | All 4 directions introduced |
| 6–10 | 5 (+purple) | Lock + Key | Lock appears at piece index ≥ 3 |
| 11–15 | 6 (+pink) | Fragile parts | Fragile pieces appear |
| 16–20 | 7 (+cyan) | Hidden layer | Cover/hidden groups |
| 21+ | 8 (+lime) | All mechanics | Combined challenges |

## Level Template Structure

- **8 new templates** (indices 5–12) replace the old progression
- Each template has 9–12 pieces with proper blocker chains
- No hidden pieces on first layer
- Lock pieces always at index ≥ 3 in their template
- Every appearing type occurs in multiples of 3
- Deterministic mapping: same level = same layout

## Hint System

- Modal/overlay shown **once per mechanic** on first encounter
- Mechanics: swipe directions, lock/key, fragile, hidden layer, new color
- Shows icon + short Russian text, dismissible by tap
- State persisted in localStorage so not shown again

## Lock Placement

- Lock pieces only at template indices 3, 4, 5, ...
- Key piece always appears before its lock in extraction order
- Visual distinction: lock icon on piece, key icon on key piece

## Swipe Animation

- On correct directional swipe: piece translates out along swipe vector with rotation
- Trail shadow during motion
- Duration ~300ms, easing out

## Acceptance Criteria

1. Level 1: only tap, 4 colors, pieces visible
2. Level 2: swipes active, 4 colors
3. Level 6: purple appears, lock/key present, lock at index ≥ 3
4. Level 7: pieces present (not empty)
5. Level 11: pink appears, fragile pieces
6. Level 16: cyan appears, hidden layer
7. Level 21: lime appears, all mechanics combined
8. Every level has at least 9 pieces, no empty levels
9. Hints show once per mechanic
10. Existing physical layering and tray matching unchanged
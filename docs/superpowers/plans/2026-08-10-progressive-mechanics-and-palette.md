# Progressive Mechanics And Palette Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Introduce mechanics and colors gradually with clear progression: swipes from level 2, new color + lock/key at 6, fragile at 11, hidden layer at 16, lime at 21.

**Architecture:** Extend existing `game.js` with progression functions, new level templates, hint system, lock placement rules, and swipe animations. Keep physical layering and tray matching unchanged.

**Tech Stack:** Vanilla JavaScript, dependency-free Node tests, Android WebView, PowerShell Android build, ADB.

## Global Constraints

- Level 1: tap only, 4 colors.
- Level 2: swipes introduced, 4 colors.
- Level 6: purple (5th color), lock+key, lock at piece index ≥ 3.
- Level 11: pink (6th color), fragile parts.
- Level 16: cyan (7th color), hidden layer.
- Level 21: lime (8th color), all mechanics combined.
- Every level has ≥9 pieces, no empty levels, no hidden pieces on first layer.
- Lock pieces at template index ≥ 3; key appears before lock.
- Hints shown once per mechanic, persisted in localStorage.
- Swipe animation: translate along swipe vector with rotation, ~300ms.
- Existing physical layering, tray matching, tray capacity unchanged.
- Android API 23 compatible, smoke-tested on Galaxy A50.

---

### Task 1: Progression Functions And Level Template System

**Files:**
- Modify: `game.js:17-130`
- Create: `tests/progression.test.js`

**Interfaces:**
- Produces: `mechanicForLevel(levelIndex)`, `paletteBand(levelIndex)`, `paletteSize(band)`, `hardenedLevelIndex(levelIndex)`, `unlockedTypeNames(levelIndex)`, `mapTypesForLevel(template, levelIndex)`.
- Consumes: zero-based `levelIndex` (UI level = levelIndex + 1).

- [ ] **Step 1: Write failing progression test**

```javascript
// tests/progression.test.js
const assert = require("node:assert/strict");
const { mechanicForLevel, paletteBand, paletteSize, hardenedLevelIndex, unlockedTypeNames, mapTypesForLevel } = require("../game.js");

assert.deepEqual([0,1,2,3,4].map(mechanicForLevel), ["tap","swipe","swipe","swipe","swipe"]);
assert.deepEqual([5,6,7,8,9].map(mechanicForLevel), ["lock","lock","lock","lock","lock"]);
assert.deepEqual([10,11,12,13,14].map(mechanicForLevel), ["fragile","fragile","fragile","fragile","fragile"]);
assert.deepEqual([15,16,17,18,19].map(mechanicForLevel), ["hidden","hidden","hidden","hidden","hidden"]);
assert.deepEqual([20,21,22].map(mechanicForLevel), ["all","all","all"]);

assert.deepEqual([0,1,4,5,9,10,14,15,19,20].map(paletteBand), [1,1,2,2,3,3,4,4,5,5]);
assert.deepEqual([1,2,3,4,5].map(paletteSize), [4,5,6,7,8]);

// Hardened index: 0-4→0-4 (unique), 5-9→5-9 (unique), 10-14→10-14 (unique), 15-19→15-19 (unique), 20+→20+
[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20].forEach(i => {
  const idx = hardenedLevelIndex(i);
  assert.ok(idx >= 0 && idx < 13, `hardenedLevelIndex(${i}) = ${idx}`);
});

assert.deepEqual(unlockedTypeNames(0), ["bolt","gear","plate","spring"]);
assert.deepEqual(unlockedTypeNames(4), ["bolt","gear","plate","spring"]);
assert.deepEqual(unlockedTypeNames(5), ["bolt","gear","plate","spring","purple"]);
assert.deepEqual(unlockedTypeNames(10), ["bolt","gear","plate","spring","purple","pink"]);
assert.deepEqual(unlockedTypeNames(15), ["bolt","gear","plate","spring","purple","pink","cyan"]);
assert.deepEqual(unlockedTypeNames(20), ["bolt","gear","plate","spring","purple","pink","cyan","lime"]);

// Triple-safe mapping
const template = Array(9).fill(["bolt",0,0,10,10,0,[]]);
const mapped = mapTypesForLevel(template, 5); // level 6
const counts = {}; mapped.forEach(t => counts[t] = (counts[t]||0)+1);
Object.values(counts).forEach(c => assert.equal(c % 3, 0, "counts multiple of 3"));
```

- [ ] **Step 2: Run test to verify failure**

Run: `node tests/progression.test.js`
Expected: FAIL because progression functions not exported.

- [ ] **Step 3: Implement progression functions and 13 templates**

Add to `game.js`:
- `TYPE_ORDER` with 8 types (including purple, pink, cyan, lime with unique icons).
- `mechanicForLevel(levelIndex)`: returns "tap"|"swipe"|"lock"|"fragile"|"hidden"|"all" per schedule.
- `paletteBand(levelIndex)`: 1..5 per schedule.
- `paletteSize(band)`: 4,5,6,7,8.
- `hardenedLevelIndex(levelIndex)`: maps 0-4→0-4, 5-9→5-9, 10-14→10-14, 15-19→15-19, 20+→20+.
- `unlockedTypeNames`, `mapTypesForLevel` (reuse existing, ensure triple-safe).
- Create 13 templates (indices 0-12) in `LEVELS` array with proper blocker chains, no hidden on first layer, locks at index ≥3.
- Export all new functions.

- [ ] **Step 4: Run all Node tests**

```powershell
node tests/progression.test.js
node tests/color-progression.test.js
node tests/layer-geometry.test.js
node --check game.js
```
Expected: all PASS, syntax exits 0.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/progression.test.js
git commit -m "Add progression functions and 13 level templates"
```

### Task 2: Hint System And Lock Placement

**Files:**
- Modify: `game.js:130-250`
- Modify: `tests/progression.test.js`
- Test: `tests/layer-geometry.test.js`

**Interfaces:**
- Produces: `showHintIfFirstTime(mechanic)`, `HINT_SEEN_KEYS` localStorage schema.
- Consumes: `mechanicForLevel`, `newlyUnlockedType`.

- [ ] **Step 1: Extend failing test for hints and lock placement**

```javascript
assert.ok(typeof showHintIfFirstTime === "function");
const seen = new Set();
for (let i = 0; i < 25; i++) {
  const m = mechanicForLevel(i);
  if (m !== "tap" && m !== "all") seen.add(m);
}
assert.ok(seen.has("swipe") && seen.has("lock") && seen.has("fragile") && seen.has("hidden"));

// Lock placement: in each template, any piece with special.kind==="lock" must have index >= 3
const templatesWithLock = LEVELS.filter(t => t.some(p => p.special?.kind==="lock"));
templatesWithLock.forEach(t => {
  t.forEach((p, idx) => {
    if (p.special?.kind==="lock") assert.ok(idx >= 3, `lock at index ${idx} < 3`);
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `node tests/progression.test.js`
Expected: FAIL.

- [ ] **Step 3: Implement hint system and lock rules**

- Add `HINT_SEEN_KEYS` localStorage key (array of mechanic names).
- `showHintIfFirstTime(mechanic)`: if not in seen, add, show modal with icon+text, persist.
- Call in `startLevel` for current level's mechanic and `newlyUnlockedType`.
- Modal HTML/CSS: small centered card with icon, Russian title/body, dismiss on tap.
- Ensure lock pieces in templates at indices ≥3, key piece before lock.
- Export `showHintIfFirstTime`.

- [ ] **Step 4: Run tests and build**

```powershell
node tests/progression.test.js
node tests/color-progression.test.js
node tests/layer-geometry.test.js
node --check game.js
powershell -ExecutionPolicy Bypass -File .\build-android.ps1 -Sdk D:\WorkshopJam\tools\android-sdk
```
Expected: all PASS, APK verified.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/progression.test.js
git commit -m "Add hint system and lock placement rules"
```

### Task 3: Swipe Animation And Device Verification

**Files:**
- Modify: `game.js:250-320`
- Modify: `styles.css`
- Verify: `build-android.ps1`, `dist/workshop-jam-debug.apk`

**Interfaces:**
- Consumes: `piece.direction`, gesture direction.
- Produces: CSS keyframe `swipe-exit-*` with translation along vector.

- [ ] **Step 1: Write failing test for swipe animation presence**

```javascript
const fs = require("node:fs");
const css = fs.readFileSync("styles.css", "utf8");
assert.match(css, /@keyframes\s+swipe-exit-up/);
assert.match(css, /@keyframes\s+swipe-exit-right/);
assert.match(css, /@keyframes\s+swipe-exit-down/);
assert.match(css, /@keyframes\s+swipe-exit-left/);
assert.match(css, /\.part\.swipe-exit/);
```

- [ ] **Step 2: Run test to verify failure**

Run: `node tests/progression.test.js`
Expected: FAIL.

- [ ] **Step 3: Implement swipe animation**

- In `pick()`: on correct directional swipe, add class `swipe-exit-${direction}` instead of generic `exit-${direction}`.
- In `styles.css`: add `@keyframes swipe-exit-*` translating along swipe vector with rotation, 300ms ease-out.
- Add `.part.swipe-exit` class with animation property.
- Ensure animation forwards and opacity fade.

- [ ] **Step 4: Run full verification and build APK**

```powershell
node tests/progression.test.js
node tests/color-progression.test.js
node tests/layer-geometry.test.js
node --check game.js
powershell -ExecutionPolicy Bypass -File .\build-android.ps1 -Sdk D:\WorkshopJam\tools\android-sdk
```

- [ ] **Step 5: Install and smoke-test on Galaxy A50**

Use ADB to confirm model `SM_A505FM`, install, launch, verify:
- Level 1: tap only, 4 colors.
- Level 2: swipes work, 4 colors.
- Level 6: purple appears, lock/key at index ≥3.
- Level 7: pieces present.
- Level 11: pink, fragile.
- Level 16: cyan, hidden layer.
- Level 21: lime, all mechanics.
- Hints appear once per mechanic.
- Swipe animation visible.
- Tray matching and layering work.

- [ ] **Step 6: Commit**

```bash
git add game.js styles.css tests/progression.test.js
git commit -m "Add swipe animation and complete progression"
```
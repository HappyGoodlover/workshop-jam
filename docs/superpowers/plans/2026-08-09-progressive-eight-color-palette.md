# Progressive Eight-Color Palette Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand Workshop Jam from four to eight part types by unlocking one deterministic, triple-safe color every five levels.

**Architecture:** Add pure palette-progression and type-remapping functions to `game.js`, keeping level geometry and mechanics untouched. Generated type assignments use only the unlocked prefix of the palette and assign complete groups of three, making every level deterministic and tray-clearable.

**Tech Stack:** Vanilla JavaScript, dependency-free Node tests, Android WebView, PowerShell Android build, ADB.

## Global Constraints

- Levels 1–5 use exactly red, yellow, blue, and green.
- Purple unlocks at level 6, pink at level 11, cyan at level 16, and lime at level 21.
- Each type has a unique icon and color; orange is not introduced.
- Every appearing type occurs in a multiple of three.
- Restarting a level produces the same type layout.
- Existing geometry, direction rules, locks, fragile parts, hidden layers, tray capacity, and physical layering remain unchanged.
- Android remains compatible with API 23 and is smoke-tested on the connected Galaxy A50.

---

### Task 1: Palette Progression And Triple-Safe Mapping

**Files:**
- Create: `tests/color-progression.test.js`
- Modify: `game.js:3-115,350-360`

**Interfaces:**
- Produces: `TYPE_ORDER: string[]`, `unlockedTypeNames(levelIndex: number): string[]`, `mapTypesForLevel(template: Array, levelIndex: number): string[]`.
- Consumes: zero-based `levelIndex`; UI level 6 is index 5.

- [ ] **Step 1: Write the failing progression test**

+Test exact unlocked arrays at indexes 0, 4, 5, 9, 10, 14, 15, 19, 20, and 40. Test that representative generated levels use only unlocked types, return identical mappings on repeat, preserve the template length, and count every appearing type in multiples of three.

- [ ] **Step 2: Run the test and verify failure**

Run: `node tests/color-progression.test.js`

Expected: FAIL because progression exports do not exist.

- [ ] **Step 3: Implement types and deterministic mapping**

Add purple, pink, cyan, and lime entries with unique icons. Implement the unlock prefix as `Math.min(8, 4 + Math.floor(levelIndex / 5))`. Map each consecutive group of three template positions to a deterministic type from the unlocked prefix, offset by level index, so every count is divisible by three.

- [ ] **Step 4: Integrate mapping into `startLevel`**

Compute the full type assignment once per level and use it instead of per-piece cyclic type shifting. Do not alter coordinates, blocker IDs, directions, or special parts.

- [ ] **Step 5: Run all Node tests**

Run:

```powershell
node tests/color-progression.test.js
node tests/layer-geometry.test.js
node --check game.js
```

Expected: both suites PASS and syntax check exits 0.

- [ ] **Step 6: Commit**

```bash
git add game.js tests/color-progression.test.js
git commit -m "Add progressive color unlocks"
```

### Task 2: Unlock Feedback And Android Verification

**Files:**
- Modify: `game.js:120-135`
- Test: `tests/color-progression.test.js`
- Verify: `build-android.ps1`
- Verify: `dist/workshop-jam-debug.apk`

**Interfaces:**
- Consumes: `unlockedTypeNames(levelIndex)` and `TYPES`.
- Produces: `newlyUnlockedType(levelIndex): string | null` and unlock hint copy for levels 6, 11, 16, and 21.

- [ ] **Step 1: Extend the failing test for unlock announcements**

Assert `newlyUnlockedType` returns `purple`, `pink`, `cyan`, and `lime` at zero-based indexes 5, 10, 15, and 20, and `null` immediately before and after each threshold.

- [ ] **Step 2: Run the test and verify failure**

Run: `node tests/color-progression.test.js`

Expected: FAIL because `newlyUnlockedType` does not exist.

- [ ] **Step 3: Implement unlock hints**

Export `newlyUnlockedType`. In `startLevel`, append a concise Russian announcement containing the new type icon and color name only at unlock thresholds; preserve the existing mechanic-specific hint for the selected template.

- [ ] **Step 4: Run full verification and build APK**

Run:

```powershell
node tests/color-progression.test.js
node tests/layer-geometry.test.js
node --check game.js
powershell -ExecutionPolicy Bypass -File .\build-android.ps1 -Sdk D:\WorkshopJam\tools\android-sdk
```

Expected: tests PASS, syntax exits 0, and `apksigner` reports verified APK signatures.

- [ ] **Step 5: Install and smoke-test on Galaxy A50**

Use `D:\WorkshopJam\tools\android-sdk\platform-tools\adb.exe` to confirm authorized model `SM_A505FM`, install with `adb install -r`, launch `com.workshopjam.game/.MainActivity`, set or navigate to a post-unlock level, and confirm the additional type appears while layering and tray matching still work.

- [ ] **Step 6: Commit**

```bash
git add game.js tests/color-progression.test.js
git commit -m "Announce new color unlocks"
```

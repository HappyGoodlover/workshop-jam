# Progressive Levels And Palette Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Increase challenge by hardening existing templates 1–5 for levels 1–11, adding two new templates 6–7 for levels 12–18, and expanding the palette from 4 to 8 types across levels 1–25.

**Architecture:** Keep `LEVELS` array and `TYPES` object; add helper functions `hardenedLevelIndex(levelIndex)` and `paletteBand(levelIndex)` to map level to template and available types. Geometry, blocker validation, and mechanics remain unchanged.

**Tech Stack:** Vanilla JavaScript, dependency-free Node tests, Android WebView, PowerShell Android build, ADB.

## Global Constraints

- Templates 1–3 are hardened for levels 1–11; templates 4–5 are hardened for levels 6–11.
- Templates 6–7 are new, introduced at levels 12 and 18, and repeat every 7 levels.
- Palette grows from 4 to 8 types across levels 1–25 as defined in palette progression.
- Every appearing type occurs in a multiple of three.
- Level mapping is deterministic: restarting a level produces the same parts.
- Existing direction rules, locks, fragile parts, hidden layers, tray capacity, and physical layering remain unchanged.
- Android remains compatible with API 23 and is smoke-tested on the connected Galaxy A50.

---

### Task 1: Level Progression And Template Hardening

**Files:**
- Modify: `game.js:17-50`
- Create: `tests/level-progression.test.js`

**Interfaces:**
- Produces: `hardenedLevelIndex(levelIndex: number): number` and `LEVELS[hardenedIndex]` for the current level.
- Consumes: zero-based `levelIndex`.

- [ ] **Step 1: Write the failing level test**

Test that for level indexes 0–4 and 5–9 the hardened index returns 0–2 and 3–4 respectively, and for level indexes 10–16 returns 5–6.

- [ ] **Step 2: Run the test and verify failure**

Run: `node tests/level-progression.test.js`

Expected: FAIL because `hardenedLevelIndex` does not exist.

- [ ] **Step 3: Implement level mapping**

Add `hardenedLevelIndex(levelIndex)` that maps 0–4→0, 5–9→3, 10–16→5. Ensure `LEVELS[hardenedLevelIndex]` is used in `startLevel`.

- [ ] **Step 4: Run all Node tests**

Run:

```powershell
node tests/level-progression.test.js
node tests/color-progression.test.js
node tests/layer-geometry.test.js
node --check game.js
```

Expected: all suites PASS and syntax check exits 0.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/level-progression.test.js
git commit -m "Add level progression and template hardening"
```

### Task 2: Palette Band Mapping And Announcements

**Files:**
- Modify: `game.js:34-41,100-102`
- Modify: `tests/color-progression.test.js`
- Test: `tests/level-progression.test.js`
- Verify: `build-android.ps1`

**Interfaces:**
- Produces: `paletteBand(levelIndex: number): number` and `paletteSize(band: number): number`.
- Consumes: zero-based `levelIndex`; UI level 6 is index 5.

- [ ] **Step 1: Extend the failing test for band mapping**

Test exact band numbers at indexes 0, 4, 5, 9, 10, 14, 15, 19, 20, and 40. Test that `paletteSize(band)` returns 4, 5, 6, 7, 8 for bands 1–5.

- [ ] **Step 2: Run the test and verify failure**

Run: `node tests/level-progression.test.js`

Expected: FAIL because `paletteBand` and `paletteSize` do not exist.

- [ ] **Step 3: Implement band mapping and size**

Add `paletteBand(levelIndex)` and `paletteSize(band)`; integrate into `unlockedTypeNames` and `mapTypesForLevel`. Ensure unlock hints at levels 6, 12, 18, and 25.

- [ ] **Step 4: Run full verification and build APK**

Run:

```powershell
node tests/level-progression.test.js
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
git add game.js tests/level-progression.test.js tests/color-progression.test.js
git commit -m "Add palette band mapping and unlock announcements"
```

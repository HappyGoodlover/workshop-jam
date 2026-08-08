# Physical Layer Overlap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every physical blocker visibly overlap and sit above the part it blocks on the mobile game board.

**Architecture:** Keep `blockers` as the gameplay source of truth and replace the level coordinates with layered geometry that visually encodes the same graph. Add pure geometry validation to `game.js`, expose it for a dependency-free Node test harness, and derive CSS depth plus reveal feedback from the existing `depthOf` rendering path.

**Tech Stack:** Vanilla JavaScript, CSS, HTML, Node-compatible test script, Android WebView, PowerShell Android build, ADB.

## Global Constraints

- Every blocker pair overlaps by at least 15% of the smaller part's axis-aligned screen area.
- Free parts retain their bright pulsing outline and extraction arrow.
- Blocked parts use overlap, shadow, and depth rather than a cross or hatch.
- Locks remain visually distinct from physical blocking.
- Existing tray, direction, fragile, hidden-layer, and progression mechanics remain unchanged.
- Android remains compatible with API 23 and is manually verified on the connected Galaxy A50.

---

### Task 1: Geometry Contract And Level Data

**Files:**
- Create: `tests/layer-geometry.test.js`
- Modify: `game.js:17-139`

**Interfaces:**
- Produces: `overlapRatio(partA, partB): number`, `validateLevelOverlaps(level): Array<{pieceId:number, blockerId:number, ratio:number}>`, and CommonJS exports when `module.exports` exists.
- Consumes: level tuples shaped as `[type, x, y, width, height, rotation, blockerIds]`.

- [ ] **Step 1: Write the failing geometry test**

Create a dependency-free Node test that imports `LEVELS`, `overlapRatio`, and `validateLevelOverlaps`, asserts a known overlap ratio, asserts every blocker pair reaches `0.15`, and verifies generated horizontal variation cannot separate blocker pairs.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/layer-geometry.test.js`

Expected: FAIL because `game.js` accesses browser globals and does not export geometry helpers.

- [ ] **Step 3: Implement minimal geometry helpers and layered coordinates**

Add pure rectangle intersection helpers, guard browser startup behind `typeof document !== "undefined"`, export test interfaces, and adjust each level so dependency pairs visibly overlap. Replace per-piece endless horizontal jitter with one level-wide offset so pairwise overlap remains stable.

- [ ] **Step 4: Run geometry test to verify it passes**

Run: `node tests/layer-geometry.test.js`

Expected: PASS and report all five templates valid.

- [ ] **Step 5: Commit**

```bash
git add game.js tests/layer-geometry.test.js
git commit -m "Make blocker geometry physically overlap"
```

### Task 2: Depth Rendering And Blocker Feedback

**Files:**
- Modify: `game.js:141-273`
- Modify: `styles.css:87-234`
- Test: `tests/layer-geometry.test.js`

**Interfaces:**
- Consumes: `depthOf(piece)`, `piece.blockers`, and validated overlapping level geometry.
- Produces: `.part.blocked`, `.part.newly-free`, `.part.blocker-hint`, and depth CSS variables.

- [ ] **Step 1: Extend the failing test for stacking and blocker lookup**

Assert that every blocker has a shallower numerical depth than the part it blocks and add a pure `activeBlockerIds(piece, pieces)` assertion.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/layer-geometry.test.js`

Expected: FAIL because `activeBlockerIds` is not exported.

- [ ] **Step 3: Implement physical depth styling and feedback**

Remove blocked cross/hatch pseudo-elements, strengthen blocker lift and cast shadow, darken only lower blocked surfaces, and preserve locked styling. On rejected taps, pulse each active blocker. Track free-state transitions during render and apply a one-shot reveal highlight when the last blocker disappears.

- [ ] **Step 4: Run tests and browser smoke check**

Run: `node tests/layer-geometry.test.js`

Expected: PASS. Open `index.html` and confirm available parts retain outlines while blocked parts are explained by overlap.

- [ ] **Step 5: Commit**

```bash
git add game.js styles.css tests/layer-geometry.test.js
git commit -m "Clarify physical layer depth"
```

### Task 3: Android Build And Galaxy A50 Verification

**Files:**
- Modify: `.gitignore`
- Verify: `build-android.ps1`
- Verify: `dist/workshop-jam-debug.apk`

**Interfaces:**
- Consumes: web assets bundled by `build-android.ps1` and Android package `com.workshopjam.game`.
- Produces: signed debug APK installed on the connected phone and captured verification evidence excluded from Git.

- [ ] **Step 1: Ignore visual-companion artifacts**

Add `.superpowers/` to `.gitignore` so temporary brainstorming screens are not committed.

- [ ] **Step 2: Build and verify APK signature**

Run: `powershell -ExecutionPolicy Bypass -File .\build-android.ps1`

Expected: `Verified` output from `apksigner` and `dist/workshop-jam-debug.apk`.

- [ ] **Step 3: Locate ADB and verify the Galaxy A50 connection**

Use the Android SDK `platform-tools\adb.exe`, installing platform tools with `sdkmanager` if absent. Run `adb devices -l` and require one authorized `SM_A505FM` device.

- [ ] **Step 4: Install and launch the APK**

Run `adb install -r dist/workshop-jam-debug.apk`, clear stale app state if necessary, and launch `com.workshopjam.game/.MainActivity`.

- [ ] **Step 5: Exercise the blocking flow on-device**

Verify that every blocked part is visibly beneath an overlapping blocker, tapping a blocked edge pulses the upper blocker, removing blockers reveals the lower part, and directional extraction plus tray matching still work. Capture a screenshot and inspect it locally.

- [ ] **Step 6: Run final verification**

Run geometry tests, rebuild the APK, verify package installation, and inspect `git status` plus `git diff --check`.

- [ ] **Step 7: Commit verification and documentation**

```bash
git add .gitignore docs/superpowers/specs/2026-08-09-physical-layer-overlap-design.md docs/superpowers/plans/2026-08-09-physical-layer-overlap.md
git commit -m "Document physical layer overlap"
```

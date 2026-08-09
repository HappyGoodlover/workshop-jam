"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { LEVELS, overlapRatio, validateLevelOverlaps, depthOf, activeBlockerIds } = require("../game.js");

const styles = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
assert.match(
  styles,
  /\.part\.blocker-hint\s*{[^}]*animation:\s*blocker-hint\s+\.42s\s+ease-out,\s*available-pulse\s+1\.35s\s+ease-in-out\s+infinite\s+alternate;/,
  "blocker hints preserve the free part's available pulse"
);

const knownA = ["bolt", 10, 10, 20, 20, 0, []];
const knownB = ["gear", 20, 10, 20, 20, 0, []];
assert.equal(overlapRatio(knownA, knownB), 0.5, "overlap uses the smaller rectangle's area");
assert.deepEqual(
  validateLevelOverlaps([knownA, ["gear", 25, 10, 20, 20, 0, [0]]]),
  [{ pieceId: 1, blockerId: 0, ratio: 0.25 }],
  "validation reports each blocker pair and its overlap ratio"
);

const blockerPieces = [
  { id: 0, blockers: [], removed: false },
  { id: 1, blockers: [0], removed: false },
  { id: 2, blockers: [0, 1], removed: true }
];
assert.deepEqual(activeBlockerIds(blockerPieces[2], blockerPieces), [0, 1], "blocker lookup ignores the target's removal state");
blockerPieces[0].removed = true;
assert.deepEqual(activeBlockerIds(blockerPieces[2], blockerPieces), [1], "blocker lookup returns only present, active blockers");

LEVELS.forEach((level, levelIndex) => {
  const pieces = level.map((part, id) => ({ id, blockers: part[6], removed: false }));
  level.forEach((part, pieceId) => {
    part[6].forEach(blockerId => {
      assert.ok(
        depthOf(pieces[blockerId], pieces) < depthOf(pieces[pieceId], pieces),
        `template ${levelIndex + 1}: blocker ${blockerId} is shallower than piece ${pieceId}`
      );
    });
  });
  const overlaps = validateLevelOverlaps(level);
  assert.ok(
    overlaps.length > 0,
    `template ${levelIndex + 1} reports its blocker pairs`
  );
  overlaps.forEach(({ pieceId, blockerId, ratio }) => {
    assert.ok(ratio >= 0.15, `template ${levelIndex + 1}: piece ${pieceId}, blocker ${blockerId} overlaps by ${ratio}`);
  });

  for (let cycle = 0; cycle < 14; cycle++) {
    const offset = ((cycle * 5) % 7) - 3;
    const generated = level.map(part => [
      part[0],
      Math.max(2, Math.min(70, part[1] + offset)),
      ...part.slice(2)
    ]);
    validateLevelOverlaps(generated).forEach(({ pieceId, blockerId, ratio }) => {
      assert.ok(
        ratio >= 0.15,
        `template ${levelIndex + 1}, cycle ${cycle}: piece ${pieceId}, blocker ${blockerId} overlaps by ${ratio}`
      );
    });
  }
});

console.log(`PASS: all ${LEVELS.length} templates have valid blocker overlap`);

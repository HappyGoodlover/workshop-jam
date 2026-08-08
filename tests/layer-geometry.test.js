"use strict";

const assert = require("node:assert/strict");
const { LEVELS, overlapRatio, validateLevelOverlaps } = require("../game.js");

const knownA = ["bolt", 10, 10, 20, 20, 0, []];
const knownB = ["gear", 20, 10, 20, 20, 0, []];
assert.equal(overlapRatio(knownA, knownB), 0.5, "overlap uses the smaller rectangle's area");
assert.deepEqual(
  validateLevelOverlaps([knownA, ["gear", 25, 10, 20, 20, 0, [0]]]),
  [{ pieceId: 1, blockerId: 0, ratio: 0.25 }],
  "validation reports each blocker pair and its overlap ratio"
);

LEVELS.forEach((level, levelIndex) => {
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

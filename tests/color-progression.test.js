"use strict";

const assert = require("node:assert/strict");
const { LEVELS, TYPE_ORDER, unlockedTypeNames, mapTypesForLevel, newlyUnlockedType } = require("../game.js");

const progression = new Map([
  [0, ["bolt", "gear", "plate", "spring"]],
  [4, ["bolt", "gear", "plate", "spring"]],
  [5, ["bolt", "gear", "plate", "spring", "purple"]],
  [9, ["bolt", "gear", "plate", "spring", "purple"]],
  [10, ["bolt", "gear", "plate", "spring", "purple", "pink"]],
  [14, ["bolt", "gear", "plate", "spring", "purple", "pink"]],
  [15, ["bolt", "gear", "plate", "spring", "purple", "pink", "cyan"]],
  [19, ["bolt", "gear", "plate", "spring", "purple", "pink", "cyan"]],
  [20, ["bolt", "gear", "plate", "spring", "purple", "pink", "cyan", "lime"]],
  [40, ["bolt", "gear", "plate", "spring", "purple", "pink", "cyan", "lime"]]
]);

assert.deepEqual(TYPE_ORDER, ["bolt", "gear", "plate", "spring", "purple", "pink", "cyan", "lime"]);
progression.forEach((expected, levelIndex) => {
  assert.deepEqual(unlockedTypeNames(levelIndex), expected, `level index ${levelIndex} has the expected unlocked prefix`);
});

[
  [0, null],
  [4, null], [5, "purple"], [6, null],
  [9, null], [10, "pink"], [11, null],
  [14, null], [15, "cyan"], [16, null],
  [19, null], [20, "lime"], [21, null]
].forEach(([levelIndex, expected]) => {
  assert.equal(newlyUnlockedType(levelIndex), expected, `level index ${levelIndex} announces only a newly unlocked type`);
});

[
  [LEVELS[0], 0],
  [LEVELS[4], 5],
  [LEVELS[1], 10],
  [LEVELS[2], 20],
  [LEVELS[3], 40]
].forEach(([template, levelIndex]) => {
  const first = mapTypesForLevel(template, levelIndex);
  const second = mapTypesForLevel(template, levelIndex);
  const unlocked = new Set(unlockedTypeNames(levelIndex));
  const counts = first.reduce((result, type) => {
    result[type] = (result[type] || 0) + 1;
    return result;
  }, {});

  assert.deepEqual(second, first, `level index ${levelIndex} maps deterministically`);
  assert.equal(first.length, template.length, `level index ${levelIndex} preserves template length`);
  assert.ok(first.every(type => unlocked.has(type)), `level index ${levelIndex} uses only unlocked types`);
  Object.entries(counts).forEach(([type, count]) => {
    assert.equal(count % 3, 0, `level index ${levelIndex} maps ${type} in triples`);
  });
});

console.log("PASS: color progression and deterministic triple-safe mappings are valid");

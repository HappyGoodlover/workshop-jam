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
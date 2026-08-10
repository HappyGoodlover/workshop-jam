"use strict";

const TYPES = {
  bolt: { icon: "✦", color: "#dd573f", name: "красная" },
  gear: { icon: "⚙", color: "#e6ac42", name: "жёлтая" },
  plate: { icon: "◆", color: "#3f7596", name: "синяя" },
  spring: { icon: "≋", color: "#5a876b", name: "зелёная" },
  purple: { icon: "✱", color: "#8b5fa3", name: "фиолетовая" },
  pink: { icon: "❤", color: "#d9708f", name: "розовая" },
  cyan: { icon: "◈", color: "#3fb0b8", name: "голубая" },
  lime: { icon: "▲", color: "#a4c348", name: "лаймовая" }
};

const TYPE_ORDER = Object.keys(TYPES);

const HINT_SEEN_KEY = "workshopJamHintsSeen";

function getSeenHints() {
  try {
    return new Set(JSON.parse(localStorage.getItem(HINT_SEEN_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function markHintSeen(mechanic) {
  const seen = getSeenHints();
  seen.add(mechanic);
  localStorage.setItem(HINT_SEEN_KEY, JSON.stringify([...seen]));
}

function showHintIfFirstTime(mechanic) {
  if (!mechanic || mechanic === "tap" || mechanic === "all") return;
  const seen = getSeenHints();
  if (seen.has(mechanic)) return;
  markHintSeen(mechanic);
  showHintModal(mechanic);
}

function showHintModal(mechanic) {
  const hintData = {
    swipe: { icon: "↗", title: "Свайп", text: "Проведите по яркой детали в направлении стрелки. Затем откроется нижняя." },
    lock: { icon: "🔒", title: "Замок", text: "Сначала снимайте яркие детали. Найдите ключ, чтобы открыть деталь с замком." },
    fragile: { icon: "◇", title: "Хрупкость", text: "Хрупкие детали со значком ◇ извлекайте только точным свайпом по стрелке." },
    hidden: { icon: "◎", title: "Скрытое", text: "Снимите три панели со значком ◎, чтобы открыть скрытое ядро." }
  };
  const data = hintData[mechanic];
  if (!data) return;
  el.modalKicker.textContent = data.title;
  el.modalTitle.textContent = "Новый механизм";
  el.modalText.innerHTML = data.text;
  el.modalButton.textContent = "Понял";
  el.modalButton.dataset.action = "hint-dismiss";
  el.modal.classList.remove("hidden");
}

function mechanicForLevel(levelIndex) {
  if (levelIndex < 1) return "tap";
  if (levelIndex < 5) return "swipe";
  if (levelIndex < 10) return "lock";
  if (levelIndex < 15) return "fragile";
  if (levelIndex < 20) return "hidden";
  return "all";
}

function paletteBand(levelIndex) {
  return Math.min(5, Math.floor((levelIndex + 1) / 5) + 1);
}

function paletteSize(band) {
  return band + 3;
}

function hardenedLevelIndex(levelIndex) {
  return ((levelIndex % LEVELS.length) + LEVELS.length) % LEVELS.length;
}

function unlockedTypeNames(levelIndex) {
  return TYPE_ORDER.slice(0, Math.min(TYPE_ORDER.length, 4 + Math.floor(levelIndex / 5)));
}

function newlyUnlockedType(levelIndex) {
  const unlockAt = { 5: "purple", 10: "pink", 15: "cyan", 20: "lime" };
  return unlockAt[levelIndex] || null;
}

function mapTypesForLevel(template, levelIndex) {
  const unlocked = unlockedTypeNames(levelIndex);
  const base = ((levelIndex * 7) + template.length) % unlocked.length;
  return template.map((part, index) => unlocked[(base + Math.floor(index / 3)) % unlocked.length]);
}

const DIRECTIONS = {
  up: { icon: "↑", dx: 0, dy: -1 },
  right: { icon: "→", dx: 1, dy: 0 },
  down: { icon: "↓", dx: 0, dy: 1 },
  left: { icon: "←", dx: -1, dy: 0 }
};

const LEVELS = [
  [
    ["bolt", 20, 8, 30, 17, -5, []], ["gear", 42, 8, 31, 18, 6, []], ["plate", 58, 20, 30, 18, -4, []],
    ["bolt", 31, 19, 34, 18, 3, [0,1]], ["gear", 53, 31, 34, 18, -5, [2]], ["plate", 42, 30, 39, 18, 4, [3,4]],
    ["bolt", 35, 41, 27, 17, -3, [5]], ["gear", 58, 41, 27, 17, 4, [5]], ["plate", 47, 52, 30, 11, 0, [6,7]]
  ],
  [
    ["spring", 20, 8, 30, 16, 4, []], ["bolt", 50, 8, 30, 17, -4, []], ["plate", 35, 18, 35, 17, 2, [0,1]],
    ["gear", 27, 29, 30, 17, -5, [2]], ["spring", 49, 29, 30, 17, 5, [2]], ["bolt", 36, 40, 40, 18, -2, [3,4]],
    ["plate", 27, 49, 31, 17, 5, [5,10]], ["gear", 52, 51, 34, 17, -4, [5,9]], ["spring", 41, 62, 30, 11, 0, [6,7]],
    ["bolt", 63, 40, 25, 14, 6, [4]], ["plate", 15, 40, 25, 14, -6, [3]], ["gear", 39, 22, 27, 14, 0, [2]]
  ],
  [
    ["gear", 10, 7, 28, 15, -5, []], ["plate", 36, 7, 28, 15, 3, []], ["spring", 62, 7, 27, 15, 5, []],
    ["bolt", 23, 17, 31, 16, 4, [0,1]], ["gear", 49, 17, 31, 16, -4, [1,2]], ["plate", 36, 28, 32, 16, 0, [3,4,11]],
    ["spring", 18, 29, 28, 16, -5, [3]], ["bolt", 57, 29, 28, 16, 5, [4]], ["gear", 27, 40, 31, 16, 4, [5,6]],
    ["plate", 46, 40, 31, 16, -4, [5,7]], ["spring", 36, 51, 30, 13, 0, [8,9]], ["bolt", 36, 17, 28, 14, 0, [1]]
  ],
  [
    ["bolt", 10, 7, 29, 16, -5, []], ["gear", 36, 7, 29, 16, 2, []], ["plate", 62, 7, 28, 16, 5, []],
    ["spring", 23, 18, 31, 16, 4, [0,1]], ["bolt", 49, 18, 31, 16, -4, [1,2]], ["gear", 36, 29, 32, 16, 0, [3,4]],
    ["plate", 18, 29, 28, 16, -5, [3]], ["spring", 57, 29, 28, 16, 5, [4]], ["bolt", 27, 40, 31, 16, 4, [5,6]],
    ["gear", 46, 40, 31, 16, -4, [5,7]], ["plate", 36, 51, 30, 12, 0, [8,9]], ["spring", 36, 17, 28, 14, 0, [1]]
  ],
  [
    ["plate", 10, 7, 29, 16, -5, []], ["bolt", 36, 7, 29, 16, 2, []], ["gear", 62, 7, 28, 16, 5, []],
    ["spring", 23, 18, 31, 16, 4, [0,1]], ["plate", 49, 18, 31, 16, -4, [1,2]], ["bolt", 36, 29, 32, 16, 0, [3,4]],
    ["gear", 18, 29, 28, 16, -5, [3]], ["spring", 57, 29, 28, 16, 5, [4]], ["plate", 27, 40, 31, 16, 4, [5,6]],
    ["bolt", 46, 40, 31, 16, -4, [5,7]], ["gear", 36, 51, 30, 12, 0, [8,9]], ["spring", 36, 17, 28, 14, 0, [1]]
  ],
  [
    ["plate", 20, 8, 30, 16, 4, []], ["spring", 50, 8, 30, 17, -4, []], ["bolt", 35, 18, 35, 17, 2, [0,1]],
    ["gear", 27, 29, 30, 17, -5, [2]], ["plate", 49, 29, 30, 17, 5, [2]], ["spring", 36, 40, 40, 18, -2, [3,4]],
    ["gear", 27, 49, 31, 17, 5, [5,10]], ["plate", 52, 51, 34, 17, -4, [5,9]], ["spring", 41, 62, 30, 11, 0, [6,7]],
    ["bolt", 63, 40, 25, 14, 6, [4]], ["gear", 15, 40, 25, 14, -6, [3]], ["plate", 39, 22, 27, 14, 0, [2]]
  ],
  [
    ["bolt", 10, 7, 28, 15, -5, []], ["spring", 36, 7, 28, 15, 3, []], ["gear", 62, 7, 27, 15, 5, []],
    ["plate", 23, 17, 31, 16, 4, [0,1]], ["bolt", 49, 17, 31, 16, -4, [1,2]], ["plate", 36, 28, 32, 16, 0, [3,4,11]],
    ["gear", 18, 29, 28, 16, -5, [3]], ["spring", 57, 29, 28, 16, 5, [4]], ["bolt", 27, 40, 31, 16, 4, [5,6]],
    ["gear", 46, 40, 31, 16, -4, [5,7]], ["plate", 36, 51, 30, 13, 0, [8,9]], ["spring", 36, 17, 28, 14, 0, [1]]
  ],
  [
    ["plate", 10, 7, 29, 16, -5, []], ["spring", 36, 7, 29, 16, 2, []], ["bolt", 62, 7, 28, 16, 5, []],
    ["gear", 23, 18, 31, 16, 4, [0,1]], ["plate", 49, 18, 31, 16, -4, [1,2]], ["spring", 36, 29, 32, 16, 0, [3,4]],
    ["bolt", 18, 29, 28, 16, -5, [3]], ["gear", 57, 29, 28, 16, 5, [4]], ["plate", 27, 40, 31, 16, 4, [5,6]],
    ["spring", 46, 40, 31, 16, -4, [5,7]], ["bolt", 36, 51, 30, 12, 0, [8,9]], ["gear", 36, 17, 28, 14, 0, [1]]
  ],
  [
    ["gear", 10, 7, 29, 16, -5, []], ["plate", 36, 7, 29, 16, 2, []], ["spring", 62, 7, 28, 16, 5, []],
    ["bolt", 23, 18, 31, 16, 4, [0,1]], ["gear", 49, 18, 31, 16, -4, [1,2]], ["plate", 36, 29, 32, 16, 0, [3,4]],
    ["spring", 18, 29, 28, 16, -5, [3]], ["bolt", 57, 29, 28, 16, 5, [4]], ["gear", 27, 40, 31, 16, 4, [5,6]],
    ["plate", 46, 40, 31, 16, -4, [5,7]], ["spring", 36, 51, 30, 12, 0, [8,9]], ["bolt", 36, 17, 28, 14, 0, [1]]
  ],
  [
    ["gear", 20, 8, 30, 16, 4, []], ["bolt", 50, 8, 30, 17, -4, []], ["spring", 35, 18, 35, 17, 2, [0,1]],
    ["plate", 27, 29, 30, 17, -5, [2]], ["bolt", 49, 29, 30, 17, 5, [2]], ["gear", 36, 40, 40, 18, -2, [3,4]],
    ["spring", 27, 49, 31, 17, 5, [5,10]], ["plate", 52, 51, 34, 17, -4, [5,9]], ["bolt", 41, 62, 30, 11, 0, [6,7]],
    ["gear", 63, 40, 25, 14, 6, [4]], ["spring", 15, 40, 25, 14, -6, [3]], ["plate", 39, 22, 27, 14, 0, [2]]
  ],
  [
    ["spring", 10, 7, 28, 15, -5, []], ["bolt", 36, 7, 28, 15, 3, []], ["plate", 62, 7, 27, 15, 5, []],
    ["gear", 23, 17, 31, 16, 4, [0,1]], ["spring", 49, 17, 31, 16, -4, [1,2]], ["plate", 36, 28, 32, 16, 0, [3,4,11]],
    ["bolt", 18, 29, 28, 16, -5, [3]], ["spring", 57, 29, 28, 16, 5, [4]], ["gear", 27, 40, 31, 16, 4, [5,6]],
    ["plate", 46, 40, 31, 16, -4, [5,7]], ["bolt", 36, 51, 30, 13, 0, [8,9]], ["spring", 36, 17, 28, 14, 0, [1]]
  ],
  [
    ["gear", 10, 7, 29, 16, -5, []], ["plate", 36, 7, 29, 16, 2, []], ["spring", 62, 7, 28, 16, 5, []],
    ["bolt", 23, 18, 31, 16, 4, [0,1]], ["gear", 49, 18, 31, 16, -4, [1,2]], ["plate", 36, 29, 32, 16, 0, [3,4]],
    ["spring", 18, 29, 28, 16, -5, [3]], ["bolt", 57, 29, 28, 16, 5, [4]], ["gear", 27, 40, 31, 16, 4, [5,6]],
    ["plate", 46, 40, 31, 16, -4, [5,7]], ["spring", 36, 51, 30, 12, 0, [8,9]], ["bolt", 36, 17, 28, 14, 0, [1]]
  ],
  [
    ["plate", 10, 7, 29, 16, -5, []], ["gear", 36, 7, 29, 16, 2, []], ["spring", 62, 7, 28, 16, 5, []],
    ["bolt", 23, 18, 31, 16, 4, [0,1]], ["plate", 49, 18, 31, 16, -4, [1,2]], ["gear", 36, 29, 32, 16, 0, [3,4]],
    ["spring", 18, 29, 28, 16, -5, [3]], ["bolt", 57, 29, 28, 16, 5, [4]], ["plate", 27, 40, 31, 16, 4, [5,6]],
    ["gear", 46, 40, 31, 16, -4, [5,7]], ["spring", 36, 51, 30, 12, 0, [8,9]], ["bolt", 36, 17, 28, 14, 0, [1]]
  ]
];

function overlapRatio(partA, partB) {
  const overlapWidth = Math.max(0, Math.min(partA[1] + partA[3], partB[1] + partB[3]) - Math.max(partA[1], partB[1]));
  const overlapHeight = Math.max(0, Math.min(partA[2] + partA[4], partB[2] + partB[4]) - Math.max(partA[2], partB[2]));
  const smallerArea = Math.min(partA[3] * partA[4], partB[3] * partB[4]);
  return smallerArea > 0 ? overlapWidth * overlapHeight / smallerArea : 0;
}

function validateLevelOverlaps(level) {
  return level.flatMap((piece, pieceId) => piece[6].map(blockerId => ({
    pieceId,
    blockerId,
    ratio: overlapRatio(piece, level[blockerId])
  })));
}

const LEVEL_DIRECTIONS = [
  ["any","any","any","any","any","any","any","any","any"],
  ["left","right","up","left","right","up","left","right","down","right","left","down"],
  ["left","up","right","left","right","up","left","right","left","right","down","down"],
  ["left","up","right","left","right","up","left","right","left","right","down","down"],
  ["down","left","up","right","left","down","left","right","down","up","left","right"],
  ["left","right","up","down","right","left","up","down","right","left","down","up"],
  ["up","right","left","down","right","up","left","down","right","left","down","up"],
  ["right","left","up","down","up","right","down","left","right","up","left","down"],
  ["left","up","right","down","left","right","up","left","right","down","up","down"],
  ["left","right","up","left","right","down","left","right","up","left","right","down"],
  ["up","left","right","down","up","left","right","down","left","up","right","down"],
  ["right","up","left","down","right","left","up","down","right","up","left","down"]
];

const LEVEL_SPECIALS = [
  {},
  {},
  {
    2: { kind: "key", key: "brass" },
    3: { kind: "lock", key: "brass" }
  },
  {
    1: { kind: "fragile" },
    5: { kind: "fragile" },
    10: { kind: "fragile" }
  },
  {
    0: { kind: "cover", group: "core" },
    1: { kind: "cover", group: "core" },
    2: { kind: "cover", group: "core" },
    5: { kind: "hidden", group: "core" },
    8: { kind: "hidden", group: "core" },
    9: { kind: "hidden", group: "core" },
    10: { kind: "hidden", group: "core" }
  },
  {
    4: { kind: "key", key: "brass" },
    8: { kind: "lock", key: "brass" }
  },
  {
    3: { kind: "key", key: "iron" },
    10: { kind: "lock", key: "iron" }
  },
  {
    6: { kind: "key", key: "brass" },
    9: { kind: "lock", key: "brass" }
  },
  {
    5: { kind: "key", key: "iron" },
    8: { kind: "lock", key: "iron" }
  },
  {
    5: { kind: "key", key: "silver" },
    7: { kind: "lock", key: "silver" }
  },
  {
    2: { kind: "fragile" },
    6: { kind: "fragile" },
    9: { kind: "fragile" }
  },
  {
    3: { kind: "fragile" },
    7: { kind: "fragile" },
    10: { kind: "fragile" }
  },
  {
    1: { kind: "fragile" },
    5: { kind: "fragile" },
    8: { kind: "fragile" }
  }
];

const state = { level: 0, pieces: [], tray: [], streak: 0, keys: new Set(), locked: false, sound: true, pointer: null, blockerFreePieceIds: null };
const el = typeof document !== "undefined" ? Object.fromEntries(["machine","tray","partsLeft","trayCount","levelTitle","streak","keys","keyStatus","toast","modal","modalKicker","modalTitle","modalText","modalButton","menuButton","gameMenu","closeMenuButton","restartLevelButton","restartGameButton","soundButton"].map(id => [id, document.getElementById(id)])) : {};

function startLevel(index) {
  state.level = Math.max(0, index);
  const templateIndex = hardenedLevelIndex(state.level);
  const cycle = Math.floor(state.level / LEVELS.length);
  const levelOffset = ((cycle * 5) % 7) - 3;
  localStorage.setItem("workshopJamLevel", state.level);
  const mappedTypes = mapTypesForLevel(LEVELS[templateIndex], state.level);
  state.pieces = LEVELS[templateIndex].map((p, id) => {
    const baseDirection = LEVEL_DIRECTIONS[templateIndex][id] || "any";
    return {
      id,
      type: mappedTypes[id],
      x: Math.max(2, Math.min(70, p[1] + levelOffset)),
      y:p[2], w:p[3], h:p[4], r:p[5] + (cycle % 2 ? (id % 3) - 1 : 0), blockers:p[6],
      direction:baseDirection,
      special:LEVEL_SPECIALS[templateIndex][id] || null, removed:false
    };
  });
  state.tray = [];
  state.streak = 0;
  state.keys = new Set();
  state.locked = false;
  state.blockerFreePieceIds = null;
  el.modal.classList.add("hidden");
  el.levelTitle.textContent = `Уровень ${state.level + 1}`;
  showHintIfFirstTime(mechanicForLevel(state.level));
  const hints = {
    tap: "Снимайте яркие детали. Заблокированную деталь визуально перекрывает деталь сверху.",
    swipe: "Проведите по яркой детали в направлении стрелки. Затем откроется нижняя.",
    lock: "Сначала снимайте яркие детали. Найдите ключ, чтобы открыть деталь с замком.",
    fragile: "<strong>Хрупкие детали</strong> со значком ◇ извлекайте только точным свайпом по стрелке.",
    hidden: "Снимите три панели со значком <strong>◎</strong>, чтобы открыть скрытое ядро.",
    all: "Все механики вместе: свайпы, ключи, хрупкие и скрытые детали."
  };
  document.getElementById("hint").innerHTML = hints[mechanicForLevel(state.level)];
  render();
  logEvent("level_start", { level: state.level + 1 });
}

function isFree(piece) {
  return piece.blockers.every(id => state.pieces[id]?.removed) && !isLocked(piece);
}

function isLocked(piece) {
  return piece.special?.kind === "lock" && !state.keys.has(piece.special.key);
}

function isHidden(piece) {
  if (piece.special?.kind !== "hidden") return false;
  return state.pieces.some(candidate => !candidate.removed && candidate.special?.kind === "cover" && candidate.special.group === piece.special.group);
}

function activeBlockerIds(piece, pieces = state.pieces) {
  return piece.blockers.filter(id => pieces[id] && !pieces[id].removed);
}

function depthOf(piece, pieces = state.pieces, memo = new Map()) {
  if (memo.has(piece.id)) return memo.get(piece.id);
  const blockers = activeBlockerIds(piece, pieces).map(id => pieces[id]);
  const depth = blockers.length ? 1 + Math.max(...blockers.map(candidate => depthOf(candidate, pieces, memo))) : 1;
  memo.set(piece.id, depth);
  return depth;
}

function pick(piece, gesture = "tap") {
  if (state.locked || piece.removed) return;
  const node = document.querySelector(`[data-piece="${piece.id}"]`);
  if (!isFree(piece)) {
    node.classList.remove("shake"); void node.offsetWidth; node.classList.add("shake");
    if (!isLocked(piece)) {
      activeBlockerIds(piece).forEach(id => {
        const blocker = document.querySelector(`[data-piece="${id}"]`);
        if (!blocker) return;
        blocker.classList.remove("blocker-hint"); void blocker.offsetWidth; blocker.classList.add("blocker-hint");
      });
    }
    toast(isLocked(piece) ? "Сначала найдите ключ" : "Сначала снимите верхние детали"); tone(105, .06);
    return;
  }
  if (piece.direction !== "any" && gesture !== piece.direction) {
    if (piece.special?.kind === "fragile" && gesture !== "tap") {
      breakFragile(piece, node, gesture);
      return;
    }
    node.classList.remove("wrong-direction"); void node.offsetWidth; node.classList.add("wrong-direction");
    toast(`Двигайте ${DIRECTIONS[piece.direction].icon}`);
    tone(130, .08);
    logEvent("wrong_direction", { level: state.level + 1, expected: piece.direction, gesture });
    return;
  }
  piece.removed = true;
  node.classList.add(piece.direction === "any" ? "picked" : `exit-${piece.direction}`);
  if (piece.special?.kind === "key") {
    state.keys.add(piece.special.key);
    toast("Замок открыт!");
    tone(620, .08); setTimeout(() => tone(840, .12), 70);
    logEvent("key_collect", { level: state.level + 1, key: piece.special.key });
  }
  if (piece.special?.kind === "cover") {
    const coversLeft = state.pieces.filter(candidate => !candidate.removed && candidate.special?.kind === "cover" && candidate.special.group === piece.special.group).length;
    if (coversLeft === 0) {
      toast("Внутренний слой открыт!");
      tone(430, .08); setTimeout(() => tone(680, .12), 70);
      logEvent("layer_reveal", { level: state.level + 1, group: piece.special.group });
    }
  }
  state.tray.push({ type: piece.type, uid: `${piece.id}-${Date.now()}` });
  state.streak++;
  tone(280 + state.streak * 18, .05);
  logEvent("part_pick", { level: state.level + 1, type: piece.type, tray: state.tray.length });
  setTimeout(() => {
    resolveMatches();
    render();
    checkState();
  }, piece.direction === "any" ? 180 : 290);
}

function breakFragile(piece, node, gesture) {
  piece.removed = true;
  node.classList.add("shattered");
  state.locked = true;
  tone(90, .08); setTimeout(() => tone(55, .16), 65);
  toast("Хрупкая деталь разбилась");
  logEvent("fragile_break", { level: state.level + 1, gesture, expected: piece.direction });
  setTimeout(() => finish(false, "fragile"), 420);
}

function gestureDirection(startX, startY, endX, endY) {
  const dx = endX - startX; const dy = endY - startY;
  if (Math.hypot(dx, dy) < 24) return "tap";
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "right" : "left";
  return dy > 0 ? "down" : "up";
}

function resolveMatches() {
  const counts = {};
  state.tray.forEach((item, i) => (counts[item.type] ||= []).push(i));
  const match = Object.values(counts).find(indices => indices.length >= 3);
  if (!match) return;
  const remove = new Set(match.slice(0, 3));
  state.tray = state.tray.filter((_, i) => !remove.has(i));
  state.streak += 2;
  toast("Тройка деталей!");
  tone(520, .08); setTimeout(() => tone(720, .1), 70);
  logEvent("match", { level: state.level + 1 });
}

function checkState() {
  if (state.pieces.every(p => p.removed) && state.tray.length === 0) return finish(true);
  if (state.tray.length >= 7) return finish(false);
}

function finish(won, reason = "tray") {
  state.locked = true;
  el.modalKicker.textContent = won ? "ГОТОВО" : reason === "fragile" ? "ДЕТАЛЬ РАЗБИТА" : "ЛОТОК ПЕРЕПОЛНЕН";
  el.modalTitle.textContent = won ? "Механизм разобран" : reason === "fragile" ? "Нужна точность" : "Почти получилось";
  el.modalText.textContent = won ? `Серия: ${state.streak}. Следующий механизм будет хитрее.` : reason === "fragile" ? "Хрупкие детали ломаются при движении не по стрелке." : "Собирайте три одинаковые детали до того, как закончатся ячейки.";
  el.modalButton.textContent = won ? "Следующий уровень" : "Попробовать снова";
  el.modalButton.dataset.action = won ? "next" : "retry";
  setTimeout(() => el.modal.classList.remove("hidden"), 250);
  tone(won ? 760 : 120, won ? .18 : .25);
  logEvent(won ? "level_complete" : "level_fail", { level: state.level + 1, streak: state.streak });
}

function render() {
  el.machine.innerHTML = "";
  const depthMemo = new Map();
  const blockerFreePieceIds = new Set(state.pieces.filter(piece => !piece.removed && activeBlockerIds(piece).length === 0).map(piece => piece.id));
  const newlyFreeIds = state.blockerFreePieceIds ? new Set([...blockerFreePieceIds].filter(id => !state.blockerFreePieceIds.has(id))) : new Set();
  state.blockerFreePieceIds = blockerFreePieceIds;
  state.pieces.forEach(piece => depthOf(piece, state.pieces, depthMemo));
  [...state.pieces].sort((a, b) => depthOf(b, state.pieces, depthMemo) - depthOf(a, state.pieces, depthMemo) || a.id - b.id).forEach(piece => {
    if (piece.removed) return;
    if (isHidden(piece)) return;
    const info = TYPES[piece.type];
    const depth = depthOf(piece, state.pieces, depthMemo);
    const elevation = Math.max(0, 3 - depth);
    const button = document.createElement("button");
    const classes = ["part"];
    if (isLocked(piece)) classes.push("locked");
    else if (!isFree(piece)) classes.push("blocked");
    else if (newlyFreeIds.has(piece.id)) classes.push("newly-free");
    if (piece.special?.kind === "key") classes.push("key-part");
    if (piece.special?.kind === "fragile") classes.push("fragile");
    if (piece.special?.kind === "cover") classes.push("cover-part");
    if (piece.special?.kind === "hidden") classes.push("revealed-part");
    button.className = classes.join(" ");
    button.dataset.piece = piece.id;
    button.style.cssText = `--x:${piece.x}%;--y:${piece.y}%;--w:${piece.w}%;--h:${piece.h}%;--r:${piece.r}deg;--color:${info.color};--lift:${-elevation * 3}px;--lift-x:${3 + elevation * 2}px;--lift-y:${4 + elevation * 3}px;--shadow-alpha:${.24 + elevation * .06};--depth-scale:${1 + elevation * .012};--depth-brightness:${Math.max(.58, .88 - (depth - 1) * .1)};z-index:${100 - depth}`;
    const direction = piece.direction === "any" ? "" : `<b class="direction">${DIRECTIONS[piece.direction].icon}</b>`;
    const special = piece.special?.kind === "key" ? '<b class="special-badge">⚿</b>' : "";
    const fragile = piece.special?.kind === "fragile" ? '<b class="fragile-badge">◇</b>' : "";
    const cover = piece.special?.kind === "cover" ? '<b class="cover-badge">◎</b>' : "";
    button.innerHTML = `<span>${info.icon}</span>${direction}${special}${fragile}${cover}`;
    button.setAttribute("aria-label", `${isFree(piece) ? "Свободная" : "Заблокированная"} ${info.name} деталь`);
    button.addEventListener("pointerdown", event => {
      state.pointer = { id: event.pointerId, piece: piece.id, x: event.clientX, y: event.clientY };
      button.setPointerCapture?.(event.pointerId);
    });
    button.addEventListener("pointerup", event => {
      if (!state.pointer || state.pointer.id !== event.pointerId || state.pointer.piece !== piece.id) return;
      const gesture = gestureDirection(state.pointer.x, state.pointer.y, event.clientX, event.clientY);
      state.pointer = null;
      pick(piece, gesture);
    });
    button.addEventListener("pointercancel", () => { state.pointer = null; });
    el.machine.appendChild(button);
  });
  el.tray.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const slot = document.createElement("div");
    const item = state.tray[i];
    slot.className = `slot ${item ? "filled" : ""}`;
    if (item) { slot.style.setProperty("--color", TYPES[item.type].color); slot.innerHTML = `<span>${TYPES[item.type].icon}</span>`; }
    el.tray.appendChild(slot);
  }
  el.partsLeft.textContent = state.pieces.filter(p => !p.removed).length;
  el.trayCount.textContent = `${state.tray.length} / 7`;
  el.streak.textContent = state.streak;
  const hasKeys = Object.values(LEVEL_SPECIALS[hardenedLevelIndex(state.level)]).some(item => item.kind === "key");
  el.keyStatus.classList.toggle("hidden", !hasKeys);
  el.keys.textContent = state.keys.size;
}

let toastTimer;
function toast(message) {
  el.toast.textContent = message; el.toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.toast.classList.remove("show"), 1100);
}

let audioContext;
function tone(frequency, duration) {
  if (!state.sound) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator(); const gain = audioContext.createGain();
  oscillator.type = "triangle"; oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(.06, audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
  oscillator.connect(gain).connect(audioContext.destination); oscillator.start(); oscillator.stop(audioContext.currentTime + duration);
}

function logEvent(name, data = {}) {
  const events = JSON.parse(localStorage.getItem("workshopJamEvents") || "[]");
  events.push({ name, ...data, at: Date.now() });
  localStorage.setItem("workshopJamEvents", JSON.stringify(events.slice(-500)));
}

function setMenu(open) {
  el.gameMenu.classList.toggle("hidden", !open);
  el.gameMenu.setAttribute("aria-hidden", String(!open));
  el.menuButton.setAttribute("aria-expanded", String(open));
}

function restartGame() {
  localStorage.removeItem("workshopJamLevel");
  setMenu(false);
  startLevel(0);
  logEvent("game_restart");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { LEVELS, TYPE_ORDER, LEVEL_SPECIALS, overlapRatio, validateLevelOverlaps, depthOf, activeBlockerIds, mechanicForLevel, paletteBand, paletteSize, hardenedLevelIndex, unlockedTypeNames, newlyUnlockedType, mapTypesForLevel, showHintIfFirstTime };
}

if (typeof document !== "undefined") {
  window.WorkshopJam = {
    startLevel,
    snapshot: () => ({
      level: state.level + 1,
      partsLeft: state.pieces.filter(piece => !piece.removed).length,
      tray: state.tray.map(item => item.type),
      keys: [...state.keys],
      freePieces: state.pieces.filter(piece => !piece.removed && isFree(piece)).map(piece => piece.id)
    })
  };

  el.menuButton.addEventListener("click", () => setMenu(true));
  el.closeMenuButton.addEventListener("click", () => setMenu(false));
  el.gameMenu.addEventListener("click", event => { if (event.target === el.gameMenu) setMenu(false); });
  el.restartLevelButton.addEventListener("click", () => { setMenu(false); startLevel(state.level); logEvent("level_restart", { level: state.level + 1 }); });
  el.restartGameButton.addEventListener("click", restartGame);
  el.modalButton.addEventListener("click", () => startLevel(el.modalButton.dataset.action === "next" ? state.level + 1 : state.level));
  el.soundButton.addEventListener("click", () => { state.sound = !state.sound; el.soundButton.textContent = state.sound ? "♪" : "×"; });
  document.addEventListener("visibilitychange", () => logEvent(document.hidden ? "session_pause" : "session_resume"));
  startLevel(Number(localStorage.getItem("workshopJamLevel") || 0));
}

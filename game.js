"use strict";

const TYPES = {
  bolt: { icon: "✦", color: "#dd573f", name: "красная" },
  gear: { icon: "⚙", color: "#e6ac42", name: "жёлтая" },
  plate: { icon: "◆", color: "#3f7596", name: "синяя" },
  spring: { icon: "≋", color: "#5a876b", name: "зелёная" }
};

const DIRECTIONS = {
  up: { icon: "↑", dx: 0, dy: -1 },
  right: { icon: "→", dx: 1, dy: 0 },
  down: { icon: "↓", dx: 0, dy: 1 },
  left: { icon: "←", dx: -1, dy: 0 }
};

const LEVELS = [
  [
    ["bolt", 38, 8, 30, 17, -5, []], ["gear", 9, 18, 31, 18, 6, []], ["plate", 57, 26, 30, 18, -4, []],
    ["bolt", 20, 39, 34, 18, 3, [0,1]], ["gear", 50, 49, 34, 18, -5, [2]], ["plate", 29, 67, 39, 18, 4, [3,4]],
    ["bolt", 5, 76, 27, 17, -3, [5]], ["gear", 68, 73, 27, 17, 4, [5]], ["plate", 35, 86, 30, 11, 0, [6,7]]
  ],
  [
    ["spring", 8, 8, 30, 16, 4, []], ["bolt", 59, 7, 30, 17, -4, []], ["plate", 32, 23, 35, 17, 2, [0,1]],
    ["gear", 4, 40, 30, 17, -5, [2]], ["spring", 63, 39, 30, 17, 5, [2]], ["bolt", 27, 54, 40, 18, -2, [3,4]],
    ["plate", 8, 72, 31, 17, 5, [5,10]], ["gear", 56, 72, 34, 17, -4, [5,9]], ["spring", 35, 86, 30, 11, 0, [6,7]],
    ["bolt", 67, 56, 25, 14, 6, [4]], ["plate", 3, 58, 25, 14, -6, [3]], ["gear", 36, 36, 27, 14, 0, [2]]
  ],
  [
    ["gear", 7, 7, 28, 15, -5, []], ["plate", 36, 5, 28, 15, 3, []], ["spring", 66, 8, 27, 15, 5, []],
    ["bolt", 17, 27, 31, 16, 4, [0,1]], ["gear", 52, 27, 31, 16, -4, [1,2]], ["plate", 34, 43, 32, 16, 0, [3,4,11]],
    ["spring", 4, 50, 28, 16, -5, [3]], ["bolt", 68, 50, 28, 16, 5, [4]], ["gear", 17, 68, 31, 16, 4, [5,6]],
    ["plate", 52, 68, 31, 16, -4, [5,7]], ["spring", 35, 84, 30, 13, 0, [8,9]], ["bolt", 36, 24, 28, 14, 0, [1]]
  ],
  [
    ["bolt", 7, 7, 29, 16, -5, []], ["gear", 36, 6, 29, 16, 2, []], ["plate", 65, 8, 28, 16, 5, []],
    ["spring", 18, 27, 31, 16, 4, [0,1]], ["bolt", 52, 27, 31, 16, -4, [1,2]], ["gear", 34, 44, 32, 16, 0, [3,4]],
    ["plate", 5, 51, 28, 16, -5, [3]], ["spring", 67, 51, 28, 16, 5, [4]], ["bolt", 17, 69, 31, 16, 4, [5,6]],
    ["gear", 52, 69, 31, 16, -4, [5,7]], ["plate", 35, 85, 30, 12, 0, [8,9]], ["spring", 36, 24, 28, 14, 0, [1]]
  ],
  [
    ["plate", 7, 7, 29, 16, -5, []], ["bolt", 36, 6, 29, 16, 2, []], ["gear", 65, 8, 28, 16, 5, []],
    ["spring", 18, 27, 31, 16, 4, [0,1]], ["plate", 52, 27, 31, 16, -4, [1,2]], ["bolt", 34, 44, 32, 16, 0, [3,4]],
    ["gear", 5, 51, 28, 16, -5, [3]], ["spring", 67, 51, 28, 16, 5, [4]], ["plate", 17, 69, 31, 16, 4, [5,6]],
    ["bolt", 52, 69, 31, 16, -4, [5,7]], ["gear", 35, 85, 30, 12, 0, [8,9]], ["spring", 36, 24, 28, 14, 0, [1]]
  ]
];

const LEVEL_DIRECTIONS = [
  ["any","any","any","any","any","any","any","any","any"],
  ["left","right","up","left","right","up","left","right","down","right","left","down"],
  ["left","up","right","left","right","up","left","right","left","right","down","down"],
  ["left","up","right","left","right","up","left","right","left","right","down","down"],
  ["left","up","right","left","right","up","left","right","left","right","down","down"]
];

const LEVEL_SPECIALS = [
  {},
  {},
  {
    2: { kind: "key", key: "brass" },
    0: { kind: "lock", key: "brass" }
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
  }
];

const state = { level: 0, pieces: [], tray: [], streak: 0, keys: new Set(), locked: false, sound: true, pointer: null };
const el = Object.fromEntries(["machine","tray","partsLeft","trayCount","levelTitle","streak","keys","keyStatus","toast","modal","modalKicker","modalTitle","modalText","modalButton","menuButton","gameMenu","closeMenuButton","restartLevelButton","restartGameButton","soundButton"].map(id => [id, document.getElementById(id)]));

function startLevel(index) {
  state.level = Math.max(0, index);
  const templateIndex = state.level % LEVELS.length;
  const cycle = Math.floor(state.level / LEVELS.length);
  localStorage.setItem("workshopJamLevel", state.level);
  state.pieces = LEVELS[templateIndex].map((p, id) => {
    const typeNames = Object.keys(TYPES);
    const typeIndex = typeNames.indexOf(p[0]);
    const baseDirection = LEVEL_DIRECTIONS[templateIndex][id] || "any";
    const directions = ["up", "right", "down", "left"];
    return {
      id,
      type: cycle ? typeNames[(typeIndex + cycle) % typeNames.length] : p[0],
      x: Math.max(2, Math.min(70, p[1] + ((id * 7 + cycle * 5) % 7) - 3)),
      y:p[2], w:p[3], h:p[4], r:p[5] + (cycle % 2 ? (id % 3) - 1 : 0), blockers:p[6],
      direction:cycle && baseDirection === "any" ? directions[(id + cycle) % directions.length] : baseDirection,
      special:LEVEL_SPECIALS[templateIndex][id] || null, removed:false
    };
  });
  state.tray = [];
  state.streak = 0;
  state.keys = new Set();
  state.locked = false;
  el.modal.classList.add("hidden");
  el.levelTitle.textContent = `Уровень ${state.level + 1}`;
  const hints = [
    "Снимайте яркие детали. Заблокированную деталь визуально перекрывает деталь сверху.",
    "Проведите по яркой детали в направлении стрелки. Затем откроется нижняя.",
    "Сначала снимайте яркие детали. Найдите ключ, чтобы открыть деталь с замком.",
    "<strong>Хрупкие детали</strong> со значком ◇ извлекайте только точным свайпом по стрелке.",
    "Снимите три панели со значком <strong>◎</strong>, чтобы открыть скрытое ядро."
  ];
  document.getElementById("hint").innerHTML = hints[templateIndex];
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

function depthOf(piece, memo = new Map()) {
  if (memo.has(piece.id)) return memo.get(piece.id);
  const blockers = piece.blockers.map(id => state.pieces[id]).filter(candidate => candidate && !candidate.removed);
  const depth = blockers.length ? 1 + Math.max(...blockers.map(candidate => depthOf(candidate, memo))) : 1;
  memo.set(piece.id, depth);
  return depth;
}

function pick(piece, gesture = "tap") {
  if (state.locked || piece.removed) return;
  const node = document.querySelector(`[data-piece="${piece.id}"]`);
  if (!isFree(piece)) {
    node.classList.remove("shake"); void node.offsetWidth; node.classList.add("shake");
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
  state.pieces.forEach(piece => depthOf(piece, depthMemo));
  [...state.pieces].sort((a, b) => depthOf(b, depthMemo) - depthOf(a, depthMemo) || a.id - b.id).forEach(piece => {
    if (piece.removed) return;
    if (isHidden(piece)) return;
    const info = TYPES[piece.type];
    const depth = depthOf(piece, depthMemo);
    const elevation = Math.max(0, 3 - depth);
    const button = document.createElement("button");
    const classes = ["part"];
    if (isLocked(piece)) classes.push("locked");
    else if (!isFree(piece)) classes.push("blocked");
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
  const hasKeys = Object.values(LEVEL_SPECIALS[state.level % LEVELS.length]).some(item => item.kind === "key");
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

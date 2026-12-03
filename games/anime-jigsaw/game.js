"use strict";

const POSTERS = [
  { id: "demon-slayer", title: "Demon Slayer", file: "Demon_Slayer.jpeg" },
  { id: "jjk", title: "Jujutsu Kaisen", file: "JJK.jpeg" },
  { id: "attack-on-titan", title: "Attack on Titan", file: "Attack_on_Titan.jpeg" },
  { id: "naruto", title: "Naruto", file: "Naruto.jpeg" },
  { id: "one-piece", title: "One Piece", file: "One_Piece.jpeg" }
];
const MODES = {
  easy: { size: 5, seconds: 120, multiplier: 1 },
  medium: { size: 6, seconds: 300, multiplier: 1.5 }
};
const FACTS = [
  "Every photo or anime poster on your screen is actually a giant grid of millions of numbers — one for the color of each tiny pixel.",
  "Zoom way in on your phone screen and every color you see is made from just three tiny lights: Red, Green, and Blue (RGB).",
  "Most anime runs at 24 frames per second — meaning artists and studios draw and time 24 separate images for just one second of action.",
  "A 120 Hz gaming phone or monitor redraws its entire screen 120 times every second so fast movement looks buttery smooth.",
  "Face Unlock on your phone works because AI spots tiny patterns like eye spacing and nose shape, not because it sees a photo like you do.",
  "JPEG files shrink huge photos down so they send fast on WhatsApp by quietly removing tiny details your eyes barely notice.",
  "Vector graphics (like SVGs) store shapes as math formulas instead of pixels, so you can zoom in 100× and the lines never get blurry.",
  "Modern graphics cards (GPUs) were invented to draw 3D video game worlds, and that exact same hardware now trains AI image generators.",
  "Self-driving cars use computer vision AI to scan camera feeds and spot lane lines, traffic lights, and people in real time.",
  "Snapchat and Instagram filters track dozens of invisible dots on your face 30+ times a second to stick 3D glasses or effects right on you.",
  "A 4K display packs over 8 million tiny pixels into one screen — four times as many as a standard Full HD 1080p screen.",
  "AI image recognition learns like studying flashcards: it gets better only after seeing thousands of labeled examples of cats, cars, or faces.",
  "Edge detection is a classic trick where a computer compares neighboring pixels to trace outlines — kind of like turning a photo into a sketch.",
  "CGI and modern anime studios use computers to simulate realistic light, shadows, water, and sparks that would take weeks to draw by hand.",
  "QR codes work so fast because a camera scans their three corner squares first to figure out the angle, even if the code is upside down."
];
const STORAGE_KEY = "collegeFest.animeJigsaw.leaderboard.v1";
const elements = {
  setup: document.querySelector("#setup-screen"),
  form: document.querySelector("#setup-form"),
  nameInput: document.querySelector("#player-name"),
  setupMessage: document.querySelector("#setup-message"),
  posterOptions: document.querySelector("#poster-options"),
  game: document.querySelector("#game-screen"),
  boardStage: document.querySelector("#board-stage"),
  boardCanvas: document.querySelector("#board-canvas"),
  placedLayer: document.querySelector("#placed-layer"),
  tray: document.querySelector("#piece-tray"),
  hintMarker: document.querySelector("#hint-marker"),
  currentPlayer: document.querySelector("#current-player"),
  currentMode: document.querySelector("#current-mode"),
  timer: document.querySelector("#timer"),
  score: document.querySelector("#score"),
  progress: document.querySelector("#progress-label"),
  trayCount: document.querySelector("#tray-count"),
  reference: document.querySelector("#reference-image"),
  referenceButton: document.querySelector("#reference-button"),
  referenceModal: document.querySelector("#reference-modal"),
  referenceZoomImage: document.querySelector("#reference-zoom-image"),
  referenceZoomTitle: document.querySelector("#reference-zoom-title"),
  posterTitle: document.querySelector("#poster-title"),
  boardAssist: document.querySelector("#board-assist"),
  message: document.querySelector("#live-message"),
  leaderboardPanel: document.querySelector("#leaderboard-panel"),
  leaderboardList: document.querySelector("#leaderboard-list"),
  resultModal: document.querySelector("#result-modal"),
  resultCard: document.querySelector(".result-card")
};

let playerName = "";
let selectedPoster = POSTERS[0];
let selectedMode = "easy";
let posterImage = null;
let pieces = [];
let boardSize = 0;
let secondsRemaining = 0;
let timerDeadline = 0;
let timerHandle = null;
let hintTimeout = null;
let hintsUsed = 0;
let wrongDrops = 0;
let gameOver = false;
let activeDrag = null;
let audioContext = null;

function posterPath(poster) {
  return `posters/${poster.file}`;
}

function createPosterOptions() {
  elements.posterOptions.replaceChildren();
  for (const poster of POSTERS) {
    const button = document.createElement("button");
    button.className = "poster-option";
    button.type = "button";
    button.dataset.posterId = poster.id;
    button.setAttribute("role", "radio");
    button.setAttribute("aria-checked", String(poster.id === selectedPoster.id));
    button.setAttribute("aria-label", poster.title);
    const image = document.createElement("img");
    image.src = posterPath(poster);
    image.alt = "";
    image.loading = "eager";
    const title = document.createElement("span");
    title.textContent = poster.title;
    button.append(image, title);
    button.addEventListener("click", () => selectPoster(poster));
    elements.posterOptions.append(button);
  }
}

function selectPoster(poster) {
  selectedPoster = poster;
  elements.posterOptions.querySelectorAll(".poster-option").forEach((button) => {
    button.setAttribute("aria-checked", String(button.dataset.posterId === poster.id));
  });
}

function randomizePoster() {
  const choices = POSTERS.filter((poster) => poster.id !== selectedPoster.id);
  selectPoster(choices[Math.floor(Math.random() * choices.length)]);
}

function loadPoster(poster) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load poster: ${poster.file}`));
    image.src = posterPath(poster);
  });
}

function setFormDisabled(disabled) {
  elements.form.querySelectorAll("input, button").forEach((control) => {
    control.disabled = disabled;
  });
}

function cellKey(row, col) {
  return `${row},${col}`;
}

function hashEdge(row, col, axis) {
  const value = Math.sin((row + 1) * 127.1 + (col + 1) * 311.7 + axis * 74.7) * 43758.5453;
  return value - Math.floor(value) < 0.5 ? -1 : 1;
}

function edgePolarity(row, col, side) {
  if (side === "top") return row === 0 ? 0 : -hashEdge(row - 1, col, 0);
  if (side === "bottom") return row === boardSize - 1 ? 0 : hashEdge(row, col, 0);
  if (side === "left") return col === 0 ? 0 : -hashEdge(row, col - 1, 1);
  return col === boardSize - 1 ? 0 : hashEdge(row, col, 1);
}

function pointOnEdge(start, end, normal, t, offset = 0) {
  return {
    x: start.x + (end.x - start.x) * t + normal.x * offset,
    y: start.y + (end.y - start.y) * t + normal.y * offset
  };
}

function traceEdge(context, start, end, normal, polarity, depth) {
  if (!polarity) {
    context.lineTo(end.x, end.y);
    return;
  }
  const offset = (t, amount) => pointOnEdge(start, end, normal, t, amount * depth * polarity);
  const p34 = offset(0.34, 0);
  const p40 = offset(0.40, 0.2);
  const p45 = offset(0.45, 0.76);
  const p55 = offset(0.55, 0.76);
  const p60 = offset(0.60, 0.2);
  const p66 = offset(0.66, 0);
  context.lineTo(p34.x, p34.y);
  let c1 = offset(0.37, 0);
  let c2 = offset(0.38, 0.2);
  context.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p40.x, p40.y);
  c1 = offset(0.42, 0.72);
  c2 = offset(0.42, 0.76);
  context.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p45.x, p45.y);
  c1 = offset(0.48, 0.78);
  c2 = offset(0.52, 0.78);
  context.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p55.x, p55.y);
  c1 = offset(0.58, 0.76);
  c2 = offset(0.58, 0.72);
  context.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p60.x, p60.y);
  c1 = offset(0.62, 0.2);
  c2 = offset(0.63, 0);
  context.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p66.x, p66.y);
  context.lineTo(end.x, end.y);
}

function tracePiecePath(context, piece, cellWidth, cellHeight, tab) {
  const left = tab;
  const top = tab;
  const right = tab + cellWidth;
  const bottom = tab + cellHeight;
  context.beginPath();
  context.moveTo(left, top);
  traceEdge(context, { x: left, y: top }, { x: right, y: top }, { x: 0, y: -1 }, edgePolarity(piece.row, piece.col, "top"), tab);
  traceEdge(context, { x: right, y: top }, { x: right, y: bottom }, { x: 1, y: 0 }, edgePolarity(piece.row, piece.col, "right"), tab);
  traceEdge(context, { x: right, y: bottom }, { x: left, y: bottom }, { x: 0, y: 1 }, edgePolarity(piece.row, piece.col, "bottom"), tab);
  traceEdge(context, { x: left, y: bottom }, { x: left, y: top }, { x: -1, y: 0 }, edgePolarity(piece.row, piece.col, "left"), tab);
  context.closePath();
}

function drawPieceCanvas(canvas, piece, cellWidth, cellHeight, tab, image = posterImage) {
  const width = Math.ceil(cellWidth + tab * 2);
  const height = Math.ceil(cellHeight + tab * 2);
  canvas.width = width * 2;
  canvas.height = height * 2;
  const context = canvas.getContext("2d");
  context.scale(2, 2);
  tracePiecePath(context, piece, cellWidth, cellHeight, tab);
  context.save();
  context.clip();
  const sourceX = (piece.col * cellWidth - tab) / (cellWidth * boardSize) * image.width;
  const sourceY = (piece.row * cellHeight - tab) / (cellHeight * boardSize) * image.height;
  const sourceWidth = width / (cellWidth * boardSize) * image.width;
  const sourceHeight = height / (cellHeight * boardSize) * image.height;
  context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);
  context.restore();
  context.lineWidth = 1.1;
  context.strokeStyle = "rgba(228, 239, 255, .84)";
  context.shadowColor = "rgba(7, 11, 18, .8)";
  context.shadowBlur = 3;
  tracePiecePath(context, piece, cellWidth, cellHeight, tab);
  context.stroke();
}

function drawBoard() {
  const context = elements.boardCanvas.getContext("2d");
  const width = elements.boardCanvas.width;
  const height = elements.boardCanvas.height;
  const cellWidth = width / boardSize;
  const cellHeight = height / boardSize;
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#080c14";
  context.fillRect(0, 0, width, height);
  if (selectedMode === "easy") {
    context.save();
    context.globalAlpha = 0.15;
    context.drawImage(posterImage, 0, 0, width, height);
    context.restore();
  }
  context.strokeStyle = "rgba(205, 221, 246, .16)";
  context.lineWidth = Math.max(1, width / 700);
  for (let index = 0; index <= boardSize; index += 1) {
    const x = Math.round(index * cellWidth) + 0.5;
    const y = Math.round(index * cellHeight) + 0.5;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  context.strokeStyle = "rgba(102, 228, 238, .52)";
  context.lineWidth = Math.max(2, width / 300);
  context.strokeRect(context.lineWidth / 2, context.lineWidth / 2, width - context.lineWidth, height - context.lineWidth);
}

function createPieceData() {
  const pieces = [];
  for (let row = 0; row < boardSize; row += 1) {
    for (let col = 0; col < boardSize; col += 1) {
      pieces.push({ id: `${row}-${col}`, row, col, placed: false });
    }
  }
  return shuffle(pieces);
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function createPieceElements() {
  pieces = createPieceData();
  elements.tray.replaceChildren();
  elements.tray.classList.remove("is-empty");
  const cellWidth = elements.boardCanvas.width / boardSize;
  const cellHeight = elements.boardCanvas.height / boardSize;
  const tab = Math.min(cellWidth, cellHeight) * 0.22;
  const pieceRatio = (cellWidth + tab * 2) / (cellHeight + tab * 2);
  elements.tray.style.setProperty("--piece-ratio", String(pieceRatio));

  for (const piece of pieces) {
    const button = document.createElement("button");
    button.className = "piece-card";
    button.type = "button";
    button.dataset.pieceId = piece.id;
    button.setAttribute("aria-label", `Puzzle piece ${piece.row + 1}, ${piece.col + 1}`);
    const canvas = document.createElement("canvas");
    drawPieceCanvas(canvas, piece, cellWidth, cellHeight, tab);
    button.append(canvas);
    button.addEventListener("pointerdown", onPiecePointerDown);
    button.addEventListener("pointermove", onPiecePointerMove);
    button.addEventListener("pointerup", onPiecePointerUp);
    button.addEventListener("pointercancel", onPiecePointerCancel);
    elements.tray.append(button);
  }
  updateProgress();
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

function scoreNow(completed = false) {
  const bonus = Math.max(0, secondsRemaining) * 8;
  const base = completed ? 600 : 0;
  return Math.max(0, Math.floor((base + bonus - wrongDrops * 10 - hintsUsed * 50) * MODES[selectedMode].multiplier));
}

function updateTimer() {
  secondsRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
  elements.timer.textContent = formatTime(secondsRemaining);
  elements.timer.classList.toggle("warning", secondsRemaining <= 20 && secondsRemaining > 10);
  elements.timer.classList.toggle("critical", secondsRemaining <= 10);
  elements.score.textContent = String(scoreNow()).padStart(4, "0");
  if (secondsRemaining <= 0 && !gameOver) endGame(false);
}

function updateProgress() {
  const placed = pieces.filter((piece) => piece.placed).length;
  elements.progress.textContent = `${placed} / ${pieces.length} PLACED`;
  elements.trayCount.textContent = `${pieces.length - placed} PIECES`;
  if (placed === pieces.length && pieces.length) {
    elements.tray.classList.add("is-empty");
    const empty = document.createElement("p");
    empty.className = "tray-empty";
    empty.textContent = "All pieces placed";
    elements.tray.replaceChildren(empty);
  }
}

function getPiece(pieceId) {
  return pieces.find((piece) => piece.id === pieceId);
}

function pieceAt(row, col) {
  return pieces.find((piece) => piece.row === row && piece.col === col);
}

function boardCellRect(piece) {
  const boardRect = elements.boardStage.getBoundingClientRect();
  return {
    x: boardRect.left + (piece.col / boardSize) * boardRect.width,
    y: boardRect.top + (piece.row / boardSize) * boardRect.height,
    width: boardRect.width / boardSize,
    height: boardRect.height / boardSize
  };
}

function beginDrag(button, event) {
  if (gameOver || button.classList.contains("placed")) return;
  const rect = button.getBoundingClientRect();
  const floating = button.cloneNode(true);
  const sourceCanvas = button.querySelector("canvas");
  const clonedCanvas = floating.querySelector("canvas");
  if (sourceCanvas && clonedCanvas) {
    clonedCanvas.width = sourceCanvas.width;
    clonedCanvas.height = sourceCanvas.height;
    clonedCanvas.getContext("2d").drawImage(sourceCanvas, 0, 0);
  }
  activeDrag = {
    button,
    floating,
    pointerId: event.pointerId,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
  };
  activeDrag.floating.classList.remove("placed", "dragging");
  activeDrag.floating.classList.add("drag-proxy");
  activeDrag.floating.setAttribute("aria-hidden", "true");
  activeDrag.floating.style.left = `${rect.left}px`;
  activeDrag.floating.style.top = `${rect.top}px`;
  activeDrag.floating.style.width = `${rect.width}px`;
  activeDrag.floating.style.height = `${rect.height}px`;
  document.body.append(activeDrag.floating);
  button.classList.add("dragging");
  button.style.visibility = "hidden";
  button.setPointerCapture(event.pointerId);
}

function onPiecePointerDown(event) {
  if (event.button !== undefined && event.button !== 0) return;
  event.preventDefault();
  beginDrag(event.currentTarget, event);
}

function onPiecePointerMove(event) {
  if (!activeDrag || activeDrag.button !== event.currentTarget || activeDrag.pointerId !== event.pointerId) return;
  activeDrag.floating.style.left = `${event.clientX - activeDrag.offsetX}px`;
  activeDrag.floating.style.top = `${event.clientY - activeDrag.offsetY}px`;
}

function restoreTrayPiece(button) {
  button.classList.remove("dragging");
  button.removeAttribute("style");
}

function onPiecePointerUp(event) {
  if (!activeDrag || activeDrag.button !== event.currentTarget || activeDrag.pointerId !== event.pointerId) return;
  const drag = activeDrag;
  activeDrag = null;
  const rect = drag.floating.getBoundingClientRect();
  drag.floating.remove();
  const piece = getPiece(drag.button.dataset.pieceId);
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const target = boardCellRect(piece);
  const targetX = target.x + target.width / 2;
  const targetY = target.y + target.height / 2;
  const isNearTarget = Math.abs(centerX - targetX) <= target.width * 0.6 &&
    Math.abs(centerY - targetY) <= target.height * 0.6;
  const occupied = pieceAt(piece.row, piece.col)?.placed;
  if (isNearTarget && !occupied && !gameOver) {
    snapPiece(piece, drag.button);
  } else {
    wrongDrops += 1;
    restoreTrayPiece(drag.button);
    elements.message.textContent = "Not quite. Pieces snap into their matching artwork position. −10 points.";
    updateTimer();
  }
}

function onPiecePointerCancel(event) {
  if (!activeDrag || activeDrag.button !== event.currentTarget) return;
  activeDrag.floating.remove();
  activeDrag = null;
  restoreTrayPiece(event.currentTarget);
}

function snapPiece(piece, button) {
  piece.placed = true;
  button.classList.remove("dragging");
  button.classList.add("placed");
  button.removeAttribute("style");

  const cellWidth = 100 / boardSize;
  const cellHeight = 100 / boardSize;
  const tabPercentX = (Math.min(elements.boardCanvas.width / boardSize, elements.boardCanvas.height / boardSize) * 0.22) / elements.boardCanvas.width * 100;
  const tabPercentY = (Math.min(elements.boardCanvas.width / boardSize, elements.boardCanvas.height / boardSize) * 0.22) / elements.boardCanvas.height * 100;
  const canvas = button.querySelector("canvas");
  const placed = document.createElement("canvas");
  placed.className = "placed-piece";
  placed.width = canvas.width;
  placed.height = canvas.height;
  placed.getContext("2d").drawImage(canvas, 0, 0);
  placed.style.width = `${cellWidth + tabPercentX * 2}%`;
  placed.style.height = `${cellHeight + tabPercentY * 2}%`;
  placed.style.left = `${piece.col * cellWidth - tabPercentX}%`;
  placed.style.top = `${piece.row * cellHeight - tabPercentY}%`;
  placed.style.aspectRatio = `${(cellWidth + tabPercentX * 2) / (cellHeight + tabPercentY * 2)}`;
  placed.dataset.pieceId = piece.id;
  elements.placedLayer.append(placed);
  updateProgress();
  updateTimer();
  playTone(680, 0.075, "triangle");
  if (pieces.every((item) => item.placed)) endGame(true);
}

function showHint() {
  if (gameOver) return;
  const unplaced = pieces.filter((piece) => !piece.placed);
  if (!unplaced.length) return;
  const piece = unplaced[Math.floor(Math.random() * unplaced.length)];
  const rect = boardCellRect(piece);
  const boardRect = elements.boardStage.getBoundingClientRect();
  elements.hintMarker.style.left = `${((rect.x - boardRect.left) / boardRect.width) * 100}%`;
  elements.hintMarker.style.top = `${((rect.y - boardRect.top) / boardRect.height) * 100}%`;
  elements.hintMarker.style.width = `${(rect.width / boardRect.width) * 100}%`;
  elements.hintMarker.style.height = `${(rect.height / boardRect.height) * 100}%`;
  elements.hintMarker.hidden = false;
  hintsUsed += 1;
  elements.message.textContent = `The highlighted position is for piece ${piece.row + 1}, ${piece.col + 1}. −50 points.`;
  updateTimer();
  window.clearTimeout(hintTimeout);
  hintTimeout = window.setTimeout(() => {
    elements.hintMarker.hidden = true;
  }, 2000);
}

function resetGame() {
  if (gameOver) return;
  window.clearInterval(timerHandle);
  window.clearTimeout(hintTimeout);
  elements.hintMarker.hidden = true;
  elements.placedLayer.replaceChildren();
  hintsUsed = 0;
  wrongDrops = 0;
  secondsRemaining = MODES[selectedMode].seconds;
  timerDeadline = Date.now() + secondsRemaining * 1000;
  elements.message.textContent = "Board reshuffled. Timer restarted.";
  createPieceElements();
  updateTimer();
  timerHandle = window.setInterval(updateTimer, 200);
}

function readLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new TypeError("Leaderboard data is not a list.");
    return parsed.filter((record) =>
      record && typeof record.name === "string" && typeof record.poster === "string" &&
      typeof record.mode === "string" && Number.isFinite(record.score) && Number.isFinite(record.timeRemaining)
    );
  } catch (error) {
    console.error("Could not read the anime jigsaw leaderboard.", error);
    elements.message.textContent = "Saved leaderboard data could not be read. You can still play.";
    return [];
  }
}

function compareRecords(a, b) {
  return b.score - a.score || b.timeRemaining - a.timeRemaining || a.name.localeCompare(b.name);
}

function saveLeaderboard(record) {
  const records = [...readLeaderboard(), record].sort(compareRecords);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (error) {
    console.error("Could not save the anime jigsaw leaderboard.", error);
    elements.message.textContent = "Your score is ready, but this browser could not save it to the leaderboard.";
  }
  return records.findIndex((item) => item === record) + 1;
}

function renderLeaderboard() {
  const records = readLeaderboard().sort(compareRecords).slice(0, 10);
  elements.leaderboardList.replaceChildren();
  if (!records.length) {
    const empty = document.createElement("li");
    empty.className = "empty-records";
    empty.textContent = "No solvers yet. Be the first to complete the artwork.";
    elements.leaderboardList.append(empty);
    return;
  }
  records.forEach((record, index) => {
    const row = document.createElement("li");
    row.className = "leaderboard-row";
    const person = document.createElement("div");
    person.className = "leaderboard-person";
    const rank = document.createElement("span");
    rank.className = "rank-number";
    rank.textContent = `#${index + 1}`;
    const identity = document.createElement("span");
    identity.className = "leaderboard-name";
    identity.textContent = record.name;
    const mode = document.createElement("span");
    mode.className = "leaderboard-mode";
    mode.textContent = `${record.poster} · ${record.mode.toUpperCase()}`;
    identity.append(mode);
    person.append(rank, identity);
    const result = document.createElement("div");
    result.className = "leaderboard-result";
    const score = document.createElement("strong");
    score.textContent = String(record.score);
    const time = document.createElement("span");
    time.textContent = formatTime(record.timeRemaining);
    result.append(score, time);
    row.append(person, result);
    elements.leaderboardList.append(row);
  });
}

function playTone(frequency, duration = 0.16, type = "sine") {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  try {
    audioContext ||= new AudioContextClass();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.075, audioContext.currentTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration + 0.01);
  } catch (error) {
    console.warn("Audio feedback is unavailable in this browser.", error);
  }
}

function showResult(won, score, rank = null) {
  elements.resultCard.classList.toggle("loss", !won);
  const title = document.querySelector("#result-title");
  const player = document.querySelector("#result-player");
  title.firstChild.textContent = won ? "Brilliant work, " : "Time's up, ";
  player.textContent = playerName;
  const placedCount = pieces.filter((piece) => piece.placed).length;
  document.querySelector("#final-score").textContent = String(score);
  document.querySelector("#final-time").textContent = formatTime(secondsRemaining);
  document.querySelector("#final-rank-label").textContent = won ? "LEADERBOARD" : "PIECES PLACED";
  document.querySelector("#final-rank").textContent = rank ? `#${rank}` : `${placedCount} / ${pieces.length}`;
  document.querySelector("#fact-card").hidden = false;
  document.querySelector("#fact-text").textContent = FACTS[Math.floor(Math.random() * FACTS.length)];
  elements.resultModal.hidden = false;
  document.querySelector("#result-close").focus();
}

function endGame(won) {
  if (gameOver) return;
  gameOver = true;
  window.clearInterval(timerHandle);
  window.clearTimeout(hintTimeout);
  elements.hintMarker.hidden = true;
  if (activeDrag) {
    activeDrag.floating.remove();
    restoreTrayPiece(activeDrag.button);
    activeDrag = null;
  }
  const score = won ? scoreNow(true) : 0;
  let rank = null;
  if (won) {
    rank = saveLeaderboard({
      name: playerName,
      poster: selectedPoster.title,
      mode: `${selectedMode} ${boardSize}×${boardSize}`,
      timeRemaining: secondsRemaining,
      score
    });
    playTone(880, 0.34, "sine");
    const flash = document.createElement("div");
    flash.className = "completion-flash";
    document.body.append(flash);
    window.setTimeout(() => flash.remove(), 600);
  }
  renderLeaderboard();
  showResult(won, score, rank);
}

async function startGame(event) {
  event.preventDefault();
  playerName = String(new FormData(elements.form).get("playerName") || "").trim();
  if (!playerName) {
    elements.nameInput.focus();
    return;
  }
  selectedMode = String(new FormData(elements.form).get("difficulty") || "easy");
  if (!Object.hasOwn(MODES, selectedMode)) throw new Error(`Unsupported difficulty: ${selectedMode}`);
  const submit = elements.form.querySelector('button[type="submit"]');
  const posterForRun = selectedPoster;
  setFormDisabled(true);
  submit.querySelector("span").textContent = "Loading artwork…";
  elements.setupMessage.textContent = "";
  try {
    posterImage = await loadPoster(posterForRun);
  } catch (error) {
    console.error(error);
    elements.setupMessage.textContent = "The selected poster could not be loaded. Check that the local poster file is present.";
    setFormDisabled(false);
    submit.querySelector("span").textContent = "Start mission";
    return;
  }

  setFormDisabled(false);
  boardSize = MODES[selectedMode].size;
  secondsRemaining = MODES[selectedMode].seconds;
  hintsUsed = 0;
  wrongDrops = 0;
  gameOver = false;
  elements.currentPlayer.textContent = playerName;
  elements.currentMode.textContent = `${selectedMode.toUpperCase()} · ${boardSize}×${boardSize}`;
  elements.reference.src = posterPath(selectedPoster);
  elements.reference.alt = `${selectedPoster.title} reference poster`;
  elements.referenceZoomImage.src = posterPath(selectedPoster);
  elements.referenceZoomImage.alt = `${selectedPoster.title} full reference poster`;
  elements.referenceZoomTitle.textContent = selectedPoster.title;
  elements.posterTitle.textContent = `· ${selectedPoster.title.toUpperCase()}`;
  elements.boardAssist.textContent = selectedMode === "easy" ? "GHOST GUIDE ON" : "NO GHOST GUIDE";
  elements.boardStage.style.aspectRatio = `${posterImage.width} / ${posterImage.height}`;
  elements.boardCanvas.width = 600;
  elements.boardCanvas.height = Math.round(600 * posterImage.height / posterImage.width);
  elements.setup.hidden = true;
  elements.game.hidden = false;
  elements.message.textContent = "";
  elements.placedLayer.replaceChildren();
  drawBoard();
  createPieceElements();
  renderLeaderboard();
  timerDeadline = Date.now() + secondsRemaining * 1000;
  updateTimer();
  timerHandle = window.setInterval(updateTimer, 200);
  submit.disabled = false;
  submit.querySelector("span").textContent = "Start mission";
}

function openReferenceModal() {
  if (!selectedPoster) return;
  elements.referenceZoomImage.src = posterPath(selectedPoster);
  elements.referenceZoomImage.alt = `${selectedPoster.title} full reference poster`;
  elements.referenceZoomTitle.textContent = selectedPoster.title;
  elements.referenceModal.hidden = false;
  document.querySelector("#reference-close").focus();
}

function closeReferenceModal() {
  if (elements.referenceModal.hidden) return;
  elements.referenceModal.hidden = true;
  elements.referenceButton.focus();
}

function returnToSetup() {
  window.clearInterval(timerHandle);
  window.clearTimeout(hintTimeout);
  if (activeDrag) {
    activeDrag.floating.remove();
    restoreTrayPiece(activeDrag.button);
    activeDrag = null;
  }
  gameOver = false;
  elements.hintMarker.hidden = true;
  elements.message.textContent = "";
  elements.referenceModal.hidden = true;
  elements.resultModal.hidden = true;
  elements.game.hidden = true;
  elements.setup.hidden = false;
  elements.nameInput.value = "";
  elements.nameInput.focus();
}

createPosterOptions();

elements.form.addEventListener("submit", startGame);
document.querySelector("#randomize-button").addEventListener("click", randomizePoster);
document.querySelector("#hint-button").addEventListener("click", showHint);
document.querySelector("#reset-button").addEventListener("click", resetGame);
document.querySelector("#leaderboard-toggle").addEventListener("click", () => {
  const expanded = elements.leaderboardPanel.hidden;
  elements.leaderboardPanel.hidden = !expanded;
  document.querySelector("#leaderboard-toggle").setAttribute("aria-expanded", String(expanded));
  renderLeaderboard();
});
document.querySelector("#leaderboard-close").addEventListener("click", () => {
  elements.leaderboardPanel.hidden = true;
  document.querySelector("#leaderboard-toggle").setAttribute("aria-expanded", "false");
});
document.querySelector("#result-close").addEventListener("click", () => {
  elements.resultModal.hidden = true;
});
document.querySelector("#next-student").addEventListener("click", returnToSetup);
document.querySelector("#home-button").addEventListener("click", returnToSetup);
elements.referenceButton.addEventListener("click", openReferenceModal);
document.querySelector("#reference-close").addEventListener("click", closeReferenceModal);
elements.referenceModal.addEventListener("click", (event) => {
  if (event.target === elements.referenceModal) closeReferenceModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !elements.referenceModal.hidden) closeReferenceModal();
});
elements.resultModal.addEventListener("click", (event) => {
  if (event.target === elements.resultModal) elements.resultModal.hidden = true;
});

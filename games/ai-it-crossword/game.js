"use strict";

const PUZZLES = {
  easy: {
    size: 10,
    entries: [
      { answer: "ROBOTICS", direction: "across", row: 5, col: 1, clue: "The branch of technology that designs and builds programmable machines." },
      { answer: "BINARY", direction: "down", row: 4, col: 6, clue: "A number system that uses only 0 and 1." },
      { answer: "PYTHON", direction: "down", row: 1, col: 2, clue: "A popular programming language named after a comedy group." },
      { answer: "SERVER", direction: "down", row: 3, col: 1, clue: "A computer that provides data or services to other computers." },
      { answer: "ROUTER", direction: "down", row: 2, col: 5, clue: "A device that directs data between networks." },
      { answer: "CLOUD", direction: "down", row: 3, col: 4, clue: "A way to store and use computing services over the internet." },
      { answer: "PIXEL", direction: "across", row: 1, col: 2, clue: "The smallest addressable unit of a digital image." },
      { answer: "CACHE", direction: "down", row: 5, col: 7, clue: "A small, fast storage area that keeps frequently used data nearby." }
    ]
  },
  medium: {
    size: 12,
    entries: [
      { answer: "ENCRYPTION", direction: "across", row: 6, col: 1, clue: "The process of transforming information so only authorized people can read it." },
      { answer: "ALGORITHM", direction: "down", row: 2, col: 4, clue: "A finite set of steps used to solve a problem or complete a task." },
      { answer: "BANDWIDTH", direction: "down", row: 1, col: 8, clue: "The maximum data-carrying capacity of a network connection." },
      { answer: "FIREWALL", direction: "down", row: 3, col: 1, clue: "A security system that filters network traffic using rules." },
      { answer: "COMPILER", direction: "down", row: 3, col: 6, clue: "A program that translates source code into another form a computer can run." },
      { answer: "PROTOCOL", direction: "down", row: 1, col: 3, clue: "A shared set of rules that lets devices communicate." },
      { answer: "LATENCY", direction: "down", row: 2, col: 2, clue: "The delay between sending data and receiving a response." },
      { answer: "DATASET", direction: "down", row: 4, col: 7, clue: "An organized collection of data used for analysis or machine learning." },
      { answer: "NEURAL", direction: "down", row: 6, col: 10, clue: "Relating to a computing model inspired by connected brain cells." },
      { answer: "KERNEL", direction: "across", row: 11, col: 5, clue: "The central part of an operating system that manages hardware and software." }
    ]
  }
};

const FACTS = [
  "The first computer bug was an actual moth found in a relay of the Harvard Mark II in 1947.",
  "The word “robot” comes from the Czech word “robota,” meaning forced labor.",
  "A modern smartphone can perform billions of calculations each second.",
  "The first webcam watched a coffee pot at the University of Cambridge so researchers could check whether it was empty.",
  "The World Wide Web was proposed by Tim Berners-Lee in 1989 while he worked at CERN.",
  "A byte is commonly made of 8 bits, and each bit stores a 0 or a 1.",
  "The first known computer programmer was Ada Lovelace, who wrote an algorithm for Charles Babbage’s proposed machine.",
  "GPS works by comparing timing signals from several satellites.",
  "Machine learning systems find patterns in examples; they do not learn exactly like people do.",
  "The QWERTY keyboard layout was designed for early typewriters, long before computer keyboards.",
  "A neural network is inspired by the connected structure of neurons, but its artificial units are much simpler.",
  "The first gigabyte hard drive, released in 1980, weighed about as much as a refrigerator.",
  "The “@” symbol was chosen for email addresses by Ray Tomlinson in 1971.",
  "An algorithm is a precise sequence of steps; recipes and sorting instructions can both be algorithms.",
  "The first computer mouse was made of wood and had one button.",
  "The Linux kernel, first released in 1991, is used in systems ranging from phones to supercomputers.",
  "A QR code can still be read when part of it is damaged because it includes error-correction data."
];

const STORAGE_KEY = "collegeFest.aiItCrossword.leaderboard.v1";
const elements = {
  setup: document.querySelector("#setup-screen"),
  form: document.querySelector("#setup-form"),
  nameInput: document.querySelector("#player-name"),
  game: document.querySelector("#game-screen"),
  grid: document.querySelector("#crossword-grid"),
  acrossClues: document.querySelector("#across-clues"),
  downClues: document.querySelector("#down-clues"),
  acrossCount: document.querySelector("#across-count"),
  downCount: document.querySelector("#down-count"),
  wordBankSection: document.querySelector("#word-bank-section"),
  wordBank: document.querySelector("#word-bank"),
  currentPlayer: document.querySelector("#current-player"),
  currentMode: document.querySelector("#current-mode"),
  timer: document.querySelector("#timer"),
  score: document.querySelector("#score"),
  progress: document.querySelector("#progress-label"),
  message: document.querySelector("#live-message"),
  leaderboardPanel: document.querySelector("#leaderboard-panel"),
  leaderboardList: document.querySelector("#leaderboard-list"),
  victory: document.querySelector("#victory-modal")
};

let playerName = "";
let mode = "easy";
let puzzle = null;
let cellElements = new Map();
let activeEntry = null;
let elapsedSeconds = 0;
let hintsUsed = 0;
let timerHandle = null;
let gameFinished = false;
let answersChecked = false;

function cellKey(row, col) {
  return `${row},${col}`;
}

function entryCells(entry) {
  const vertical = entry.direction === "down";
  return [...entry.answer].map((letter, index) => ({
    row: entry.row + (vertical ? index : 0),
    col: entry.col + (vertical ? 0 : index),
    letter
  }));
}

function buildPuzzle(difficulty) {
  const source = PUZZLES[difficulty];
  const entries = source.entries.map((entry, index) => ({ ...entry, id: `${difficulty}-${index}` }));
  const cells = new Map();
  const starts = new Map();

  for (const entry of entries) {
    const key = cellKey(entry.row, entry.col);
    if (!starts.has(key)) starts.set(key, {});
    starts.get(key)[entry.direction] = entry;
    for (const cell of entryCells(entry)) {
      const current = cells.get(cellKey(cell.row, cell.col)) || { row: cell.row, col: cell.col, letter: cell.letter, entries: [] };
      if (current.letter !== cell.letter) throw new Error(`Puzzle layout conflict at ${cellKey(cell.row, cell.col)}`);
      current.entries.push(entry);
      cells.set(cellKey(cell.row, cell.col), current);
    }
  }

  const orderedStarts = [...starts.entries()].sort((a, b) => {
    const [ar, ac] = a[0].split(",").map(Number);
    const [br, bc] = b[0].split(",").map(Number);
    return ar - br || ac - bc;
  });
  let number = 0;
  const entryNumbers = new Map();
  for (const [key, directions] of orderedStarts) {
    number += 1;
    for (const entry of Object.values(directions)) entryNumbers.set(entry.id, number);
    cells.get(key).number = number;
  }

  return { size: source.size, entries, cells, entryNumbers };
}

function createGrid() {
  elements.grid.replaceChildren();
  elements.grid.style.gridTemplateColumns = `repeat(${puzzle.size}, minmax(0, 1fr))`;
  cellElements = new Map();

  for (let row = 0; row < puzzle.size; row += 1) {
    for (let col = 0; col < puzzle.size; col += 1) {
      const key = cellKey(row, col);
      const cellData = puzzle.cells.get(key);
      const cell = document.createElement("div");
      cell.className = cellData ? "grid-cell" : "grid-cell blocked";
      if (cellData) {
        if (cellData.number) {
          const number = document.createElement("span");
          number.className = "cell-number";
          number.textContent = String(cellData.number);
          cell.append(number);
        }
        const input = document.createElement("input");
        input.className = "grid-input";
        input.type = "text";
        input.maxLength = 1;
        input.autocomplete = "off";
        input.autocapitalize = "characters";
        input.spellcheck = false;
        input.dataset.row = String(row);
        input.dataset.col = String(col);
        input.setAttribute("aria-label", `Row ${row + 1}, column ${col + 1}`);
        input.disabled = true;
        cell.append(input);
        cellElements.set(key, { cell, input, data: cellData });
      }
      elements.grid.append(cell);
    }
  }

}

function createClues() {
  const across = puzzle.entries.filter((entry) => entry.direction === "across");
  const down = puzzle.entries.filter((entry) => entry.direction === "down");
  elements.acrossCount.textContent = String(across.length).padStart(2, "0");
  elements.downCount.textContent = String(down.length).padStart(2, "0");
  elements.acrossClues.replaceChildren(...across.map(createClueItem));
  elements.downClues.replaceChildren(...down.map(createClueItem));

  elements.wordBank.replaceChildren();
  elements.wordBankSection.hidden = mode !== "easy";
  if (mode === "easy") {
    for (const entry of puzzle.entries) {
      const pill = document.createElement("span");
      pill.className = "word-pill";
      pill.dataset.entryId = entry.id;
      pill.textContent = entry.answer;
      elements.wordBank.append(pill);
    }
  }
}

function createClueItem(entry) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.className = "clue-button";
  button.type = "button";
  button.dataset.entryId = entry.id;
  const number = document.createElement("span");
  number.className = "clue-number";
  number.textContent = String(puzzle.entryNumbers.get(entry.id));
  const clue = document.createElement("span");
  clue.textContent = entry.clue;
  button.append(number, clue);
  button.addEventListener("click", () => selectEntry(entry, true));
  item.append(button);
  return item;
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

function completedEntries() {
  return puzzle.entries.filter((entry) => entryCells(entry).every(({ row, col, letter }) => {
    const cell = cellElements.get(cellKey(row, col));
    return cell && cell.input.value === letter;
  }));
}

function calculateScore(correctCount = completedEntries().length) {
  const speedBonus = Math.max(0, 300 - 2 * elapsedSeconds);
  const unmultiplied = 100 * correctCount + speedBonus - 25 * hintsUsed;
  return Math.max(0, Math.floor(unmultiplied * (mode === "medium" ? 1.5 : 1)));
}

function updateTelemetry() {
  elements.timer.textContent = formatTime(elapsedSeconds);
  elements.score.textContent = String(calculateScore()).padStart(4, "0");
  const correctCount = completedEntries().length;
  elements.progress.textContent = `${correctCount} / ${puzzle.entries.length} SOLVED`;
  for (const entry of puzzle.entries) {
    const correct = entryCells(entry).every(({ row, col, letter }) => cellElements.get(cellKey(row, col)).input.value === letter);
    const clue = document.querySelector(`.clue-button[data-entry-id="${entry.id}"]`);
    if (clue) clue.classList.toggle("solved", correct);
    const pill = document.querySelector(`.word-pill[data-entry-id="${entry.id}"]`);
    if (pill) pill.classList.toggle("solved", correct);
  }
  updateCellHighlights();
}

function updateCellHighlights() {
  for (const { cell, input, data } of cellElements.values()) {
    cell.classList.toggle("active-word", Boolean(activeEntry && data.entries.includes(activeEntry)));
    cell.classList.remove("correct-cell", "wrong-cell");
    if (!answersChecked) continue;

    const incorrect = input.value && input.value !== data.letter;
    const isInCompleteCorrectWord = data.entries.some((entry) =>
      entryCells(entry).every(({ row, col, letter }) => cellElements.get(cellKey(row, col)).input.value === letter)
    );
    if (incorrect) cell.classList.add("wrong-cell");
    else if (isInCompleteCorrectWord) cell.classList.add("correct-cell");
  }
}

function focusCell(row, col) {
  const target = cellElements.get(cellKey(row, col));
  if (target && !target.input.disabled) target.input.focus();
}

function selectEntry(entry, focus = false) {
  activeEntry = entry;
  updateCellHighlights();
  document.querySelectorAll(".clue-button").forEach((button) => {
    button.classList.toggle("selected", button.dataset.entryId === entry.id);
  });
  if (focus) {
    const firstEmpty = entryCells(entry).find(({ row, col }) => !cellElements.get(cellKey(row, col)).input.value);
    const first = firstEmpty || entryCells(entry)[0];
    focusCell(first.row, first.col);
  }
}

function onGridClick(event) {
  const input = event.target.closest(".grid-input");
  if (!input) return;
  const cellData = puzzle.cells.get(cellKey(Number(input.dataset.row), Number(input.dataset.col)));
  if (!cellData || cellData.entries.length < 2) {
    if (cellData) {
      const matching = cellData.entries.find((entry) => entry === activeEntry);
      if (!matching) selectEntry(cellData.entries[0]);
    }
    return;
  }

  const currentIsHere = activeEntry && cellData.entries.includes(activeEntry);
  if (currentIsHere) {
    const alternate = cellData.entries.find((entry) => entry !== activeEntry);
    selectEntry(alternate);
  } else {
    const preferred = cellData.entries.find((entry) => entry.direction === (activeEntry ? activeEntry.direction : "across"));
    selectEntry(preferred || cellData.entries[0]);
  }
  input.focus();
}

function moveWithinEntry(input, delta) {
  if (!activeEntry) return;
  const cells = entryCells(activeEntry);
  const index = cells.findIndex(({ row, col }) => row === Number(input.dataset.row) && col === Number(input.dataset.col));
  const next = cells[index + delta];
  if (next) focusCell(next.row, next.col);
}

function onGridInput(event) {
  const input = event.target.closest(".grid-input");
  if (!input) return;
  const value = input.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
  input.value = value;
  answersChecked = false;
  updateTelemetry();
  if (value) moveWithinEntry(input, 1);
  if (completedEntries().length === puzzle.entries.length) finishGame();
}

function onGridKeydown(event) {
  const input = event.target.closest(".grid-input");
  if (!input) return;
  const row = Number(input.dataset.row);
  const col = Number(input.dataset.col);
  const arrows = {
    ArrowUp: [row - 1, col],
    ArrowDown: [row + 1, col],
    ArrowLeft: [row, col - 1],
    ArrowRight: [row, col + 1]
  };
  if (arrows[event.key]) {
    event.preventDefault();
    const [nextRow, nextCol] = arrows[event.key];
    const next = puzzle.cells.get(cellKey(nextRow, nextCol));
    if (next) {
      const preferred = next.entries.find((entry) => entry.direction === (event.key === "ArrowUp" || event.key === "ArrowDown" ? "down" : "across"));
      selectEntry(preferred || next.entries[0]);
      focusCell(nextRow, nextCol);
    }
    return;
  }
  if (event.key === "Backspace") {
    event.preventDefault();
    if (input.value) {
      input.value = "";
      answersChecked = false;
      updateTelemetry();
    }
    moveWithinEntry(input, -1);
  } else if (event.key === " " && puzzle.cells.get(cellKey(row, col)).entries.length > 1) {
    event.preventDefault();
    onGridClick({ target: input });
  }
}

function checkAnswers() {
  answersChecked = true;
  const correct = completedEntries().length;
  updateTelemetry();
  if (correct === puzzle.entries.length) {
    finishGame();
    return;
  }
  const incorrect = [...cellElements.values()].filter(({ input, data }) => input.value && input.value !== data.letter).length;
  elements.message.textContent = incorrect
    ? `${correct} of ${puzzle.entries.length} words are correct. Incorrect letters are marked in red.`
    : `${correct} of ${puzzle.entries.length} words are complete. Keep going.`;
}

function revealHint() {
  if (!activeEntry) {
    elements.message.textContent = "Select an Across or Down clue before asking for a hint.";
    return;
  }
  const candidates = entryCells(activeEntry).filter(({ row, col, letter }) => {
    const input = cellElements.get(cellKey(row, col)).input;
    return input.value !== letter;
  });
  if (!candidates.length) {
    elements.message.textContent = "That word is already correct.";
    return;
  }
  const hint = candidates[Math.floor(Math.random() * candidates.length)];
  const input = cellElements.get(cellKey(hint.row, hint.col)).input;
  input.value = hint.letter;
  hintsUsed += 1;
  answersChecked = false;
  updateTelemetry();
  focusCell(hint.row, hint.col);
  elements.message.textContent = `Hint revealed at row ${hint.row + 1}, column ${hint.col + 1}. −25 points.`;
  if (completedEntries().length === puzzle.entries.length) finishGame();
}

function resetBoard() {
  for (const { input } of cellElements.values()) input.value = "";
  answersChecked = false;
  elements.message.textContent = "Board cleared. Timer and hint penalties continue.";
  updateTelemetry();
  if (activeEntry) selectEntry(activeEntry, true);
}

function readLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new TypeError("Leaderboard data is not a list.");
    return parsed.filter((record) =>
      record && typeof record.name === "string" && Number.isFinite(record.score) &&
      Number.isFinite(record.seconds) && typeof record.mode === "string"
    );
  } catch (error) {
    console.error("Could not read the crossword leaderboard.", error);
    elements.message.textContent = "Saved leaderboard data could not be read. New results can still be played.";
    return [];
  }
}

function saveLeaderboard(record) {
  const records = [...readLeaderboard(), record];
  records.sort((a, b) => b.score - a.score || a.seconds - b.seconds || a.name.localeCompare(b.name));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (error) {
    console.error("Could not save the crossword leaderboard.", error);
    elements.message.textContent = "Your score is ready, but this browser could not save it to the leaderboard.";
  }
  return records.findIndex((item) => item === record) + 1;
}

function renderLeaderboard() {
  const records = readLeaderboard().sort((a, b) => b.score - a.score || a.seconds - b.seconds || a.name.localeCompare(b.name)).slice(0, 10);
  elements.leaderboardList.replaceChildren();
  if (!records.length) {
    const empty = document.createElement("li");
    empty.className = "empty-records";
    empty.textContent = "No solvers yet. Be the first to complete the grid.";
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
    const modeLabel = document.createElement("span");
    modeLabel.className = "leaderboard-mode";
    modeLabel.textContent = record.mode.toUpperCase();
    identity.append(modeLabel);
    person.append(rank, identity);
    const result = document.createElement("div");
    result.className = "leaderboard-result";
    const score = document.createElement("strong");
    score.textContent = String(record.score);
    const time = document.createElement("span");
    time.textContent = formatTime(record.seconds);
    result.append(score, time);
    row.append(person, result);
    elements.leaderboardList.append(row);
  });
}

function playVictorySound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const context = new AudioContextClass();
  const notes = [660, 880, 990];
  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, context.currentTime + index * 0.12);
    gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + index * 0.12 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + index * 0.12 + 0.22);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(context.currentTime + index * 0.12);
    oscillator.stop(context.currentTime + index * 0.12 + 0.24);
  });
  window.setTimeout(() => context.close(), 700);
}

function finishGame() {
  if (gameFinished) return;
  gameFinished = true;
  window.clearInterval(timerHandle);
  const finalScore = calculateScore(puzzle.entries.length);
  const record = { name: playerName, mode, seconds: elapsedSeconds, score: finalScore };
  const rank = saveLeaderboard(record);
  document.querySelector("#victory-player").textContent = playerName;
  document.querySelector("#final-score").textContent = String(finalScore);
  document.querySelector("#final-time").textContent = formatTime(elapsedSeconds);
  document.querySelector("#final-rank").textContent = `#${rank}`;
  document.querySelector("#fact-text").textContent = FACTS[Math.floor(Math.random() * FACTS.length)];
  renderLeaderboard();
  elements.victory.hidden = false;
  document.querySelector("#victory-close").focus();
  playVictorySound();
}

function startGame(event) {
  event.preventDefault();
  const formData = new FormData(elements.form);
  playerName = String(formData.get("playerName") || "").trim();
  if (!playerName) {
    elements.nameInput.focus();
    return;
  }
  mode = String(formData.get("difficulty") || "easy");
  if (!Object.hasOwn(PUZZLES, mode)) throw new Error(`Unsupported difficulty: ${mode}`);
  puzzle = buildPuzzle(mode);
  elapsedSeconds = 0;
  hintsUsed = 0;
  gameFinished = false;
  answersChecked = false;
  activeEntry = null;
  elements.currentPlayer.textContent = playerName;
  elements.currentMode.textContent = mode.toUpperCase();
  elements.setup.hidden = true;
  elements.game.hidden = false;
  elements.message.textContent = "";
  createGrid();
  createClues();
  selectEntry(puzzle.entries.find((entry) => entry.direction === "across") || puzzle.entries[0]);
  for (const { input } of cellElements.values()) input.disabled = false;
  renderLeaderboard();
  updateTelemetry();
  timerHandle = window.setInterval(() => {
    elapsedSeconds += 1;
    updateTelemetry();
  }, 1000);
}

function returnToSetup() {
  window.clearInterval(timerHandle);
  elements.victory.hidden = true;
  elements.game.hidden = true;
  elements.setup.hidden = false;
  elements.nameInput.value = "";
  elements.nameInput.focus();
}

elements.form.addEventListener("submit", startGame);
elements.grid.addEventListener("click", onGridClick);
elements.grid.addEventListener("input", onGridInput);
elements.grid.addEventListener("keydown", onGridKeydown);
document.querySelector("#check-button").addEventListener("click", checkAnswers);
document.querySelector("#hint-button").addEventListener("click", revealHint);
document.querySelector("#reset-button").addEventListener("click", resetBoard);
document.querySelector("#leaderboard-toggle").addEventListener("click", () => {
  const expanded = !elements.leaderboardPanel.hidden;
  elements.leaderboardPanel.hidden = expanded;
  document.querySelector("#leaderboard-toggle").setAttribute("aria-expanded", String(!expanded));
  renderLeaderboard();
});
document.querySelector("#leaderboard-close").addEventListener("click", () => {
  elements.leaderboardPanel.hidden = true;
  document.querySelector("#leaderboard-toggle").setAttribute("aria-expanded", "false");
});
document.querySelector("#victory-close").addEventListener("click", () => {
  elements.victory.hidden = true;
});
document.querySelector("#next-student").addEventListener("click", returnToSetup);
elements.victory.addEventListener("click", (event) => {
  if (event.target === elements.victory) elements.victory.hidden = true;
});

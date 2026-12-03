"use strict";

const PUZZLE_DURATION_SECONDS = 300;

const PUZZLES = {
  easy: {
    size: 11,
    entries: [
      { answer: "SMARTPHONE", direction: "across", row: 5, col: 0, clue: "A pocket touchscreen phone you use for calling, messaging, and apps." },
      { answer: "KEYBOARD", direction: "across", row: 1, col: 3, clue: "The panel of letter, number, and symbol keys used to type on a computer." },
      { answer: "WIFI", direction: "across", row: 3, col: 3, clue: "Wireless connection that lets your phone or laptop get online without cables." },
      { answer: "LAPTOP", direction: "across", row: 10, col: 1, clue: "A portable, foldable computer with a built-in screen and keyboard." },
      { answer: "PRINTER", direction: "down", row: 0, col: 9, clue: "A machine that prints documents or photos from your computer onto paper." },
      { answer: "INTERNET", direction: "down", row: 3, col: 4, clue: "The worldwide network that connects websites, videos, and online apps." },
      { answer: "MOUSE", direction: "down", row: 4, col: 7, clue: "A small hand-held device you move and click to control the pointer on screen." },
      { answer: "EMAIL", direction: "down", row: 4, col: 1, clue: "Digital mail sent from one inbox to another over the internet." }
    ]
  },
  medium: {
    size: 12,
    entries: [
      { answer: "DATASET", direction: "across", row: 0, col: 1, clue: "A collection of examples used to train and test an AI model." },
      { answer: "BINARY", direction: "across", row: 2, col: 1, clue: "The computer number system made up of only 0s and 1s." },
      { answer: "ALGORITHM", direction: "across", row: 5, col: 1, clue: "Step-by-step rules a computer follows to solve a problem or sort feeds." },
      { answer: "CHATBOT", direction: "across", row: 7, col: 3, clue: "An AI assistant you can message or ask questions to (like ChatGPT or Gemini)." },
      { answer: "ROBOTICS", direction: "across", row: 9, col: 0, clue: "The tech field focused on building and programming smart machines." },
      { answer: "SERVER", direction: "down", row: 0, col: 5, clue: "A powerful computer that hosts websites and sends data to other devices." },
      { answer: "PROMPT", direction: "down", row: 2, col: 9, clue: "The question or instruction you type to tell an AI what to generate." },
      { answer: "DATABASE", direction: "down", row: 3, col: 7, clue: "An organized system for storing records like usernames, scores, or grades." },
      { answer: "PASSWORD", direction: "down", row: 4, col: 1, clue: "A secret mix of letters and symbols used to lock and protect an account." },
      { answer: "CLOUD", direction: "down", row: 7, col: 3, clue: "Online storage (like Google Drive) where files are saved over the internet." }
    ]
  }
};

const FACTS = [
  "Your smartphone has millions of times more computing power than the NASA computers that landed astronauts on the Moon in 1969.",
  "The first computer “bug” was a real moth found stuck inside a giant computer in 1947 — engineers taped it into their logbook!",
  "Every time you search on Google or scroll a feed, AI algorithms sort through millions of options in less than a second.",
  "Every photo, song, and video game on your phone is stored as billions of tiny 0s and 1s called bits.",
  "The very first computer mouse, built in 1964, was carved out of wood and had only one button.",
  "You can still scan a slightly scratched QR code because extra backup data is hidden right inside the black-and-white squares.",
  "The word “robot” comes from the Czech word “robota,” meaning hard work — it first appeared in a sci-fi play in 1920.",
  "The first webcam was invented at Cambridge University just so scientists could check if the office coffee pot was empty without walking over.",
  "AI doesn't think like a human brain — it learns by spotting patterns across millions of example photos, words, and sounds.",
  "In 1980, a 1 GB hard drive weighed about 250 kg (like a fridge) and cost $40,000 — today a tiny SD card holds hundreds of times more.",
  "The “@” symbol in email addresses was chosen in 1971 to separate your username from your computer's network name.",
  "Your screen mixes just three tiny dots of light — red, green, and blue (RGB) — inside every pixel to create over 16 million colors.",
  "Phone GPS finds your exact spot on Earth by timing radio signals sent from at least four satellites orbiting in space.",
  "The very first video uploaded to YouTube was just 18 seconds long, filmed at a zoo in 2005.",
  "Long passphrase-style passwords are way harder for hackers to crack than short ones full of random symbols.",
  "Modern graphics cards (GPUs) were designed for fast 3D gaming, and that same speed now powers AI models like ChatGPT and Gemini."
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
  activeClueTag: document.querySelector("#active-clue-tag"),
  activeClueText: document.querySelector("#active-clue-text"),
  message: document.querySelector("#live-message"),
  leaderboardToggle: document.querySelector("#leaderboard-toggle"),
  leaderboardPanel: document.querySelector("#leaderboard-panel"),
  leaderboardList: document.querySelector("#leaderboard-list"),
  victory: document.querySelector("#victory-modal"),
  victoryCard: document.querySelector(".victory-card")
};

let playerName = "";
let mode = "easy";
let puzzle = null;
let cellElements = new Map();
let activeEntry = null;
let secondsRemaining = PUZZLE_DURATION_SECONDS;
let timerDeadline = 0;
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

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function createClues() {
  const byNumber = (a, b) => puzzle.entryNumbers.get(a.id) - puzzle.entryNumbers.get(b.id);
  const across = puzzle.entries.filter((entry) => entry.direction === "across").sort(byNumber);
  const down = puzzle.entries.filter((entry) => entry.direction === "down").sort(byNumber);
  elements.acrossCount.textContent = String(across.length).padStart(2, "0");
  elements.downCount.textContent = String(down.length).padStart(2, "0");
  elements.acrossClues.replaceChildren(...across.map(createClueItem));
  elements.downClues.replaceChildren(...down.map(createClueItem));

  elements.wordBank.replaceChildren();
  elements.wordBankSection.hidden = false;
  for (const entry of shuffle(puzzle.entries)) {
    const pill = document.createElement("span");
    pill.className = "word-pill";
    pill.dataset.entryId = entry.id;
    pill.textContent = entry.answer;
    elements.wordBank.append(pill);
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
  const length = document.createElement("span");
  length.className = "clue-length";
  length.textContent = `(${entry.answer.length})`;
  clue.append(length);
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
  const totalEntries = puzzle ? puzzle.entries.length : 0;
  const progressRatio = totalEntries ? correctCount / totalEntries : 0;
  const timeBonus = Math.round(2 * secondsRemaining * progressRatio);
  const unmultiplied = 100 * correctCount + timeBonus - 25 * hintsUsed;
  return Math.max(0, Math.floor(unmultiplied * (mode === "medium" ? 1.5 : 1)));
}

function updateTimer() {
  secondsRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
  elements.timer.textContent = formatTime(secondsRemaining);
  elements.timer.classList.toggle("warning", secondsRemaining <= 60 && secondsRemaining > 15);
  elements.timer.classList.toggle("critical", secondsRemaining <= 15);
  elements.score.textContent = String(calculateScore()).padStart(4, "0");
  if (secondsRemaining <= 0 && !gameFinished) finishGame(false);
}

function updateTelemetry() {
  elements.timer.textContent = formatTime(secondsRemaining);
  elements.timer.classList.toggle("warning", secondsRemaining <= 60 && secondsRemaining > 15);
  elements.timer.classList.toggle("critical", secondsRemaining <= 15);
  const correctCount = completedEntries().length;
  elements.score.textContent = String(calculateScore(correctCount)).padStart(4, "0");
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
  elements.activeClueTag.textContent = `${puzzle.entryNumbers.get(entry.id)} ${entry.direction.toUpperCase()} · ${entry.answer.length} LETTERS`;
  elements.activeClueText.textContent = entry.clue;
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
  if (gameFinished) return;
  const input = event.target.closest(".grid-input");
  if (!input) return;
  const value = input.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 1);
  input.value = value;
  answersChecked = false;
  updateTelemetry();
  if (value) moveWithinEntry(input, 1);
  if (completedEntries().length === puzzle.entries.length) finishGame(true);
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
  if (gameFinished) return;
  answersChecked = true;
  const correct = completedEntries().length;
  updateTelemetry();
  if (correct === puzzle.entries.length) {
    finishGame(true);
    return;
  }
  const incorrect = [...cellElements.values()].filter(({ input, data }) => input.value && input.value !== data.letter).length;
  elements.message.textContent = incorrect
    ? `${correct} of ${puzzle.entries.length} words are correct. Incorrect letters are marked in red.`
    : `${correct} of ${puzzle.entries.length} words are complete. Keep going!`;
}

function revealHint() {
  if (gameFinished) return;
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
  if (completedEntries().length === puzzle.entries.length) finishGame(true);
}

function resetBoard() {
  if (gameFinished) return;
  for (const { input } of cellElements.values()) input.value = "";
  answersChecked = false;
  elements.message.textContent = "Board cleared. Countdown and hint penalties continue.";
  updateTelemetry();
  if (activeEntry) selectEntry(activeEntry, true);
}

function readLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new TypeError("Leaderboard data is not a list.");
    return parsed
      .filter((record) =>
        record && typeof record.name === "string" && Number.isFinite(record.score) &&
        typeof record.mode === "string" &&
        (Number.isFinite(record.timeRemaining) || Number.isFinite(record.seconds))
      )
      .map((record) => ({
        name: record.name,
        mode: record.mode,
        score: record.score,
        timeRemaining: Number.isFinite(record.timeRemaining)
          ? record.timeRemaining
          : Math.max(0, PUZZLE_DURATION_SECONDS - record.seconds)
      }));
  } catch (error) {
    console.error("Could not read the crossword leaderboard.", error);
    elements.message.textContent = "Saved leaderboard data could not be read. New results can still be played.";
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
    console.error("Could not save the crossword leaderboard.", error);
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
    time.textContent = formatTime(record.timeRemaining);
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

function setLeaderboardOpen(open) {
  elements.leaderboardPanel.hidden = !open;
  elements.leaderboardToggle.setAttribute("aria-expanded", String(open));
  elements.leaderboardToggle.classList.toggle("is-active", open);
  if (open) renderLeaderboard();
}

function finishGame(won = true) {
  if (gameFinished) return;
  gameFinished = true;
  window.clearInterval(timerHandle);
  for (const { input } of cellElements.values()) input.disabled = true;

  const solvedCount = completedEntries().length;
  const finalScore = calculateScore(solvedCount);
  let rank = null;
  if (won) {
    const record = { name: playerName, mode, timeRemaining: secondsRemaining, score: finalScore };
    rank = saveLeaderboard(record);
    playVictorySound();
  }

  elements.victoryCard.classList.toggle("loss", !won);
  const title = document.querySelector("#victory-title");
  title.firstChild.textContent = won ? "Brilliant work," : "Time's up,";
  document.querySelector("#victory-player").textContent = playerName;

  document.querySelector("#final-score").textContent = String(finalScore);
  document.querySelector("#final-time").textContent = formatTime(secondsRemaining);
  document.querySelector("#final-rank-label").textContent = won ? "LEADERBOARD" : "WORDS SOLVED";
  document.querySelector("#final-rank").textContent = rank ? `#${rank}` : `${solvedCount} / ${puzzle.entries.length}`;
  document.querySelector("#fact-card").hidden = false;
  document.querySelector("#fact-text").textContent = FACTS[Math.floor(Math.random() * FACTS.length)];
  renderLeaderboard();
  elements.victory.hidden = false;
  document.querySelector("#victory-close").focus();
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
  secondsRemaining = PUZZLE_DURATION_SECONDS;
  timerDeadline = Date.now() + PUZZLE_DURATION_SECONDS * 1000;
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
  const firstEntry = puzzle.entries.find((entry) => entry.direction === "across") || puzzle.entries[0];
  selectEntry(firstEntry);
  for (const { input } of cellElements.values()) input.disabled = false;
  setLeaderboardOpen(true);
  updateTelemetry();
  window.clearInterval(timerHandle);
  timerHandle = window.setInterval(updateTimer, 200);
}

function returnToSetup() {
  window.clearInterval(timerHandle);
  gameFinished = false;
  activeEntry = null;
  elements.message.textContent = "";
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
elements.leaderboardToggle.addEventListener("click", () => {
  setLeaderboardOpen(elements.leaderboardPanel.hidden);
});
document.querySelector("#leaderboard-close").addEventListener("click", () => {
  setLeaderboardOpen(false);
});
document.querySelector("#victory-close").addEventListener("click", () => {
  elements.victory.hidden = true;
});
document.querySelector("#next-student").addEventListener("click", returnToSetup);
document.querySelector("#home-button").addEventListener("click", returnToSetup);
elements.victory.addEventListener("click", (event) => {
  if (event.target === elements.victory) elements.victory.hidden = true;
});

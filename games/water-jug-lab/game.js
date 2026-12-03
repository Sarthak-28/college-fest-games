"use strict";

const STORAGE_KEY = "collegeFest.waterJugLab.leaderboard.v1";

const MODES = {
  easy: {
    id: "easy",
    label: "EASY 1.0×",
    short: "Easy",
    seconds: 180,
    multiplier: 1.0,
    openTap: true,
    showTargetLine: true,
    stages: [
      { id: "E1", capacities: [5, 3], start: [0, 0], target: 4, requireSplit: false, goalText: "4L" },
      { id: "E2", capacities: [7, 4], start: [0, 0], target: 5, requireSplit: false, goalText: "5L" },
      { id: "E3", capacities: [9, 4], start: [0, 0], target: 6, requireSplit: false, goalText: "6L" }
    ]
  },
  medium: {
    id: "medium",
    label: "MEDIUM 1.5×",
    short: "Med",
    seconds: 300,
    multiplier: 1.5,
    openTap: false,
    showTargetLine: false,
    stages: [
      { id: "M1", capacities: [8, 5, 3], start: [8, 0, 0], target: 4, requireSplit: true, goalText: "4L + 4L Split" },
      { id: "M2", capacities: [10, 7, 3], start: [10, 0, 0], target: 5, requireSplit: false, goalText: "5L" },
      { id: "M3", capacities: [12, 8, 5], start: [12, 0, 0], target: 6, requireSplit: true, goalText: "6L + 6L Split" }
    ]
  }
};

const JUG_NAMES = ["A", "B", "C"];

const FACTS = [
  "Just like you tested different pours step by step, apps like Google Maps check thousands of turns in milliseconds to find the fastest route!",
  "Water jug puzzles have been brain-teasers for over 500 years — and computers solve them by keeping a checklist of setups they already tried so they never go in circles.",
  "In a 3-jug puzzle with no tap or drain, the total water never changes — that's the exact same conservation rule you learn in science class!",
  "Video game characters that chase you around walls use a shortest-path trick just like this puzzle to figure out where to go next.",
  "Your brain naturally works backwards from the target ('How do I make 4L?') — computer scientists actually call that smart trick 'backward chaining'!",
  "1 liter of water weighs almost exactly 1 kilogram, which made water jugs one of the oldest ways people measured weight and volume.",
  "Factory robots use sensors and step-by-step math like this to fill bottles accurately without spilling a single drop!",
  "A tough puzzle often hides a simple subtraction trick — like noticing that filling a 5L jug and pouring into a 3L jug leaves 2L behind.",
  "Self-driving cars solve mini logic puzzles every second to decide when to slow down, change lanes, or merge safely into traffic.",
  "If two jug sizes don't share a common factor (like 5L and 3L), you can actually measure every whole liter from 1L up to the big jug!",
  "Puzzle games like Water Sort and Sudoku build the exact same step-by-step problem-solving skills used in coding and engineering."
];

const elements = {
  bubbleCanvas: document.querySelector("#bubble-canvas"),
  setupOverlay: document.querySelector("#setup-overlay"),
  setupForm: document.querySelector("#setup-form"),
  handleInput: document.querySelector("#player-handle"),
  labShell: document.querySelector("#lab-shell"),
  hudHandle: document.querySelector("#hud-handle"),
  hudMode: document.querySelector("#hud-mode"),
  hudStage: document.querySelector("#hud-stage"),
  hudMoves: document.querySelector("#hud-moves"),
  hudTimer: document.querySelector("#hud-timer"),
  hudScore: document.querySelector("#hud-score"),
  muteBtn: document.querySelector("#mute-btn"),
  lbToggleBtn: document.querySelector("#lb-toggle-btn"),
  lbDrawer: document.querySelector("#lb-drawer"),
  lbList: document.querySelector("#lb-list"),
  stageBanner: document.querySelector("#stage-banner"),
  stageSystemLabel: document.querySelector("#stage-system-label"),
  targetGoalText: document.querySelector("#target-goal-text"),
  undoBtn: document.querySelector("#undo-btn"),
  resetBtn: document.querySelector("#reset-btn"),
  vesselsStage: document.querySelector("#vessels-stage"),
  vesselsRow: document.querySelector("#vessels-row"),
  streamLayer: document.querySelector("#stream-layer"),
  faucetRig: document.querySelector("#faucet-rig"),
  targetLegend: document.querySelector("#target-legend"),
  conservationNote: document.querySelector("#conservation-note"),
  hintBtn: document.querySelector("#hint-btn"),
  hintCallout: document.querySelector("#hint-callout"),
  stageModal: document.querySelector("#stage-modal"),
  stageClearPill: document.querySelector("#stage-clear-pill"),
  stageClearSub: document.querySelector("#stage-clear-sub"),
  stgScore: document.querySelector("#stg-score"),
  stgMoves: document.querySelector("#stg-moves"),
  nextStagePreview: document.querySelector("#next-stage-preview"),
  nextStageBtn: document.querySelector("#next-stage-btn"),
  nextStageBtnLabel: document.querySelector("#next-stage-btn-label"),
  clearanceModal: document.querySelector("#clearance-modal"),
  clearanceCard: document.querySelector(".clearance-card"),
  clrHandle: document.querySelector("#clr-handle"),
  clrFact: document.querySelector("#clr-fact"),
  clrScore: document.querySelector("#clr-score"),
  clrMoves: document.querySelector("#clr-moves"),
  clrTime: document.querySelector("#clr-time"),
  clrRankLabel: document.querySelector("#clr-rank-label"),
  clrRank: document.querySelector("#clr-rank")
};

let playerHandle = "";
let mode = "easy";
let stageIndex = 0;
let currentState = [];
let currentPar = 6;
let stageMoves = 0;
let stageHints = 0;
let totalMoves = 0;
let totalPar = 0;
let totalHints = 0;
let solvedStagesCount = 0;
let completedScore = 0;
let secondsRemaining = 180;
let timerDeadline = 0;
let pausedRemainingMs = 0;
let historyStack = [];
let highlightedActionKey = null;
let stageLocked = false;
let isAnimating = false;
let gameComplete = false;
let timerHandle = null;
let bannerTimeout = null;
let animTimers = [];
let sfxEnabled = true;
let audioCtx = null;
let activeTankDrag = null;

// Floating underwater bubbles
const bubbles = Array.from({ length: 24 }, (_, idx) => ({
  x: (idx * 73) % 1400,
  y: (idx * 97) % 900,
  r: 2 + (idx % 5) * 1.4,
  speed: 14 + (idx % 6) * 5,
  alpha: 0.08 + (idx % 4) * 0.04
}));
let lastBubbleTs = 0;

function playTone(freq, duration = 0.08, type = "sine", gainVal = 0.05) {
  if (!sfxEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  try {
    audioCtx ||= new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(gainVal, audioCtx.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration + 0.01);
  } catch (_) {
    // Audio unavailable
  }
}

function playPourSfx(rising = true) {
  if (!sfxEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  try {
    audioCtx ||= new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    const t = audioCtx.currentTime;
    osc.frequency.setValueAtTime(rising ? 290 : 540, t);
    osc.frequency.exponentialRampToValueAtTime(rising ? 580 : 240, t + 0.16);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.055, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  } catch (_) {
    // Audio unavailable
  }
}

function playStageLockSfx() {
  [523, 659, 784].forEach((f, i) => {
    window.setTimeout(() => playTone(f, 0.16, "triangle", 0.055), i * 70);
  });
}

function playClearanceSfx() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => {
    window.setTimeout(() => playTone(f, 0.22, "triangle", 0.06), i * 80);
  });
}

function stateKey(state) {
  return state.join(",");
}

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = Math.floor(secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function isStageGoal(state, stage) {
  if (stage.requireSplit) {
    return state.filter((v) => v === stage.target).length >= 2;
  }
  return state.includes(stage.target);
}

function neighborsOf(state, capacities, openTap) {
  const result = [];
  const n = capacities.length;
  if (openTap) {
    for (let i = 0; i < n; i += 1) {
      if (state[i] < capacities[i]) {
        const next = [...state];
        next[i] = capacities[i];
        result.push({
          state: next,
          actionKey: `fill-${i}`,
          label: `Fill Jug ${JUG_NAMES[i]} to ${capacities[i]}L`
        });
      }
      if (state[i] > 0) {
        const next = [...state];
        next[i] = 0;
        result.push({
          state: next,
          actionKey: `empty-${i}`,
          label: `Empty Jug ${JUG_NAMES[i]}`
        });
      }
    }
  }
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      if (i !== j && state[i] > 0 && state[j] < capacities[j]) {
        const amt = Math.min(state[i], capacities[j] - state[j]);
        const next = [...state];
        next[i] -= amt;
        next[j] += amt;
        result.push({
          state: next,
          actionKey: `pour-${i}-${j}`,
          label: `Pour Jug ${JUG_NAMES[i]} → Jug ${JUG_NAMES[j]} (${amt}L)`
        });
      }
    }
  }
  return result;
}

function solveBfs(startState, stage, openTap) {
  if (isStageGoal(startState, stage)) return { steps: 0, nextAction: null };
  const queue = [{ state: [...startState], firstAction: null, dist: 0 }];
  const visited = new Set([stateKey(startState)]);
  let head = 0;

  while (head < queue.length) {
    const node = queue[head];
    head += 1;
    for (const edge of neighborsOf(node.state, stage.capacities, openTap)) {
      const key = stateKey(edge.state);
      if (visited.has(key)) continue;
      visited.add(key);
      const firstAction = node.firstAction || edge;
      if (isStageGoal(edge.state, stage)) {
        return { steps: node.dist + 1, nextAction: firstAction };
      }
      queue.push({ state: edge.state, firstAction, dist: node.dist + 1 });
    }
  }
  return null;
}

function calculateStagePoints(moves, par, hints, multiplier) {
  const base = 300;
  let efficiency = 25;
  if (moves <= par) efficiency = 200;
  else if (moves <= par + 2) efficiency = 100;
  const raw = Math.max(0, base + efficiency - 40 * hints);
  return Math.round(raw * multiplier);
}

function liveProjectedScore() {
  const cfg = MODES[mode];
  const hintDeduction = Math.round(40 * stageHints * cfg.multiplier);
  const progressTimeBonus = solvedStagesCount > 0
    ? Math.round(secondsRemaining * 4 * (solvedStagesCount / cfg.stages.length) * cfg.multiplier)
    : 0;
  return Math.max(0, completedScore + progressTimeBonus - hintDeduction);
}

function getAiRank(movesSum, parSum, hintsSum) {
  if (movesSum <= parSum && hintsSum === 0) return "Water Master";
  if (movesSum <= parSum + 4) return "Hydro Tactician";
  return "Puzzle Explorer";
}

function readLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((r) => r && typeof r.handle === "string" && Number.isFinite(r.score));
  } catch (_) {
    return [];
  }
}

function saveLeaderboard(record) {
  const list = [...readLeaderboard(), record];
  list.sort((a, b) => b.score - a.score || (b.timeRemaining || 0) - (a.timeRemaining || 0) || a.moves - b.moves);
  const rank = list.findIndex((item) => item === record) + 1;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
  } catch (_) {
    // Storage unavailable
  }
  return rank;
}

function renderLeaderboard() {
  const records = readLeaderboard()
    .sort((a, b) => b.score - a.score || (b.timeRemaining || 0) - (a.timeRemaining || 0) || a.moves - b.moves)
    .slice(0, 10);
  elements.lbList.replaceChildren();
  if (!records.length) {
    const empty = document.createElement("li");
    empty.className = "lb-empty-row";
    empty.textContent = "No completions yet. Solve all 3 stages to claim #1!";
    elements.lbList.append(empty);
    return;
  }
  records.forEach((rec, idx) => {
    const li = document.createElement("li");
    li.className = "lb-row";

    const rank = document.createElement("span");
    rank.className = "lb-rank" + (idx < 3 ? ` r${idx + 1}` : "");
    rank.textContent = `#${idx + 1}`;

    const info = document.createElement("div");
    info.style.minWidth = "0";
    const name = document.createElement("div");
    name.className = "lb-name";
    name.textContent = rec.handle;
    const sub = document.createElement("div");
    sub.className = "lb-sub";
    sub.textContent = `${rec.tier} • ${rec.mode}`;
    info.append(name, sub);

    const right = document.createElement("div");
    right.className = "lb-right";
    const score = document.createElement("strong");
    score.textContent = String(rec.score);
    const moves = document.createElement("span");
    moves.textContent = `${rec.moves}/${rec.par} mv`;
    right.append(score, moves);

    li.append(rank, info, right);
    elements.lbList.append(li);
  });
}

function setLeaderboardOpen(open) {
  elements.lbDrawer.hidden = !open;
  elements.lbToggleBtn.setAttribute("aria-expanded", String(open));
  elements.lbToggleBtn.classList.toggle("is-active", open);
  if (open) renderLeaderboard();
}

function currentStage() {
  return MODES[mode].stages[stageIndex];
}

function updateHud() {
  const cfg = MODES[mode];
  elements.hudStage.textContent = `STAGE ${stageIndex + 1} / ${cfg.stages.length}`;
  elements.hudMoves.textContent = `${String(stageMoves).padStart(2, "0")} / ${String(currentPar).padStart(2, "0")}`;
  elements.hudTimer.textContent = formatTime(secondsRemaining);
  elements.hudTimer.classList.toggle("warning", secondsRemaining <= 45 && secondsRemaining > 15);
  elements.hudTimer.classList.toggle("critical", secondsRemaining <= 15);
  elements.hudScore.textContent = String(liveProjectedScore()).padStart(4, "0");
  elements.undoBtn.disabled = historyStack.length === 0 || stageLocked || isAnimating || gameComplete;
}

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function createPitcherSvg(idx, cap, val, pxHeight, stage, cfg) {
  const W = 130;
  const H = pxHeight;
  const bodyLeft = 22;
  const bodyRight = 98;
  const bodyTop = 20;
  const bodyBottom = H - 12;
  const bodyH = bodyBottom - bodyTop;
  const clipId = `jug-clip-${idx}-${stage.id}`;
  const gradId = `water-grad-${idx}-${stage.id}`;
  const goalGradId = `goal-grad-${idx}-${stage.id}`;

  const isGoalHit = stage.requireSplit
    ? val === stage.target && currentState.filter((v) => v === stage.target).length >= 2
    : val === stage.target;

  const svg = svgEl("svg", {
    class: "pitcher-svg",
    viewBox: `0 0 ${W} ${H}`,
    width: W,
    height: H,
    "aria-hidden": "true"
  });

  const defs = svgEl("defs");

  // Pitcher interior cavity clip path (flared rim -> curved body -> rounded base)
  const clipPath = svgEl("clipPath", { id: clipId });
  const innerPathD = [
    `M ${bodyLeft + 3} ${bodyTop + 2}`,
    `L ${bodyRight - 3} ${bodyTop + 2}`,
    `L ${bodyRight - 3} ${bodyBottom - 12}`,
    `Q ${bodyRight - 3} ${bodyBottom - 2} ${bodyRight - 14} ${bodyBottom - 2}`,
    `L ${bodyLeft + 14} ${bodyBottom - 2}`,
    `Q ${bodyLeft + 3} ${bodyBottom - 2} ${bodyLeft + 3} ${bodyBottom - 12}`,
    "Z"
  ].join(" ");
  clipPath.append(svgEl("path", { d: innerPathD }));
  defs.append(clipPath);

  const waterGrad = svgEl("linearGradient", { id: gradId, x1: "0", y1: "0", x2: "0", y2: "1" });
  waterGrad.append(
    svgEl("stop", { offset: "0%", "stop-color": "#67e8f9" }),
    svgEl("stop", { offset: "45%", "stop-color": "#38bdf8" }),
    svgEl("stop", { offset: "100%", "stop-color": "#0284c7" })
  );
  defs.append(waterGrad);

  const goalGrad = svgEl("linearGradient", { id: goalGradId, x1: "0", y1: "0", x2: "0", y2: "1" });
  goalGrad.append(
    svgEl("stop", { offset: "0%", "stop-color": "#6ee7b7" }),
    svgEl("stop", { offset: "100%", "stop-color": "#059669" })
  );
  defs.append(goalGrad);

  svg.append(defs);

  // Glass Handle on right side
  const handleTop = Math.max(bodyTop + 16, Math.round(H * 0.28));
  const handleBot = Math.min(bodyBottom - 18, Math.round(H * 0.74));
  const handlePath = `M ${bodyRight} ${handleTop} C ${bodyRight + 24} ${handleTop - 4}, ${bodyRight + 24} ${handleBot + 4}, ${bodyRight} ${handleBot}`;
  svg.append(svgEl("path", {
    d: handlePath,
    fill: "none",
    stroke: "rgba(186, 230, 253, 0.52)",
    "stroke-width": 7,
    "stroke-linecap": "round"
  }));
  svg.append(svgEl("path", {
    d: handlePath,
    fill: "none",
    stroke: "rgba(255, 255, 255, 0.2)",
    "stroke-width": 2.5,
    "stroke-linecap": "round"
  }));

  // Outer Glass Pitcher Back Fill
  const outerD = [
    `M ${bodyLeft - 7} ${bodyTop - 6}`, // flared left pouring spout
    `Q ${bodyLeft} ${bodyTop + 2} ${bodyLeft} ${bodyTop + 10}`,
    `L ${bodyLeft} ${bodyBottom - 12}`,
    `Q ${bodyLeft} ${bodyBottom} ${bodyLeft + 14} ${bodyBottom}`,
    `L ${bodyRight - 14} ${bodyBottom}`,
    `Q ${bodyRight} ${bodyBottom} ${bodyRight} ${bodyBottom - 12}`,
    `L ${bodyRight} ${bodyTop + 10}`,
    `Q ${bodyRight} ${bodyTop + 2} ${bodyRight + 7} ${bodyTop - 6}`, // flared right pouring spout
    `L ${bodyLeft - 7} ${bodyTop - 6}`,
    "Z"
  ].join(" ");

  svg.append(svgEl("path", {
    d: outerD,
    fill: "rgba(12, 42, 68, 0.42)",
    stroke: isGoalHit ? "#34d399" : "rgba(186, 230, 253, 0.68)",
    "stroke-width": isGoalHit ? 3 : 2.4,
    "stroke-linejoin": "round"
  }));

  // Water group clipped to interior
  const waterClipG = svgEl("g", { "clip-path": `url(#${clipId})` });
  const fillRatio = val / cap;
  const waterYOffset = val <= 0 ? bodyTop + bodyH + 8 : bodyTop + bodyH * (1 - fillRatio);

  const waterGroup = svgEl("g", {
    class: "pitcher-water-group",
    style: `transform: translateY(${waterYOffset}px)`
  });
  waterGroup.dataset.bodyTop = String(bodyTop);
  waterGroup.dataset.bodyH = String(bodyH);

  // Wave surface + solid water body below
  const wavePath = `M ${bodyLeft - 10} 4 Q ${bodyLeft + 12} -3 ${bodyLeft + 34} 4 T ${bodyLeft + 78} 4 T ${bodyLeft + 122} 4 T ${bodyLeft + 166} 4 L ${bodyLeft + 166} ${bodyH + 40} L ${bodyLeft - 10} ${bodyH + 40} Z`;
  const waveEl = svgEl("path", {
    class: "pitcher-wave",
    d: wavePath,
    fill: `url(#${isGoalHit ? goalGradId : gradId})`
  });
  waterGroup.append(waveEl);

  // Subtle surface highlight line
  waterGroup.append(svgEl("path", {
    class: "pitcher-wave",
    d: `M ${bodyLeft - 10} 4 Q ${bodyLeft + 12} -3 ${bodyLeft + 34} 4 T ${bodyLeft + 78} 4 T ${bodyLeft + 122} 4 T ${bodyLeft + 166} 4`,
    fill: "none",
    stroke: "rgba(224, 247, 255, 0.72)",
    "stroke-width": 2
  }));

  // Tiny decorative bubbles inside liquid
  [
    { cx: bodyLeft + 22, cy: 26, r: 2.2, delay: "0s" },
    { cx: bodyLeft + 46, cy: 36, r: 1.6, delay: "0.7s" },
    { cx: bodyLeft + 60, cy: 20, r: 2.4, delay: "1.3s" }
  ].forEach((b) => {
    waterGroup.append(svgEl("circle", {
      class: "jug-bubble",
      cx: b.cx,
      cy: b.cy,
      r: b.r,
      style: `animation-delay: ${b.delay}`
    }));
  });

  waterClipG.append(waterGroup);
  svg.append(waterClipG);

  // Measurement tick marks & labels
  for (let l = 1; l <= cap; l += 1) {
    const ty = bodyBottom - (l / cap) * bodyH;
    svg.append(svgEl("line", {
      x1: bodyRight - 11,
      y1: ty,
      x2: bodyRight - 1,
      y2: ty,
      stroke: "rgba(224, 247, 255, 0.55)",
      "stroke-width": l % 2 === 0 || l === cap ? 1.5 : 1
    }));
    if (cap <= 8 || l % 2 === 0 || l === cap) {
      const txt = svgEl("text", {
        x: bodyRight - 15,
        y: ty + 3,
        "text-anchor": "end",
        fill: "rgba(224, 247, 255, 0.78)",
        "font-family": "var(--mono)",
        "font-size": "9"
      });
      txt.textContent = `${l}L`;
      svg.append(txt);
    }
  }

  // Easy Mode Target Volume Marker
  if (cfg.showTargetLine && stage.target <= cap) {
    const goalY = bodyBottom - (stage.target / cap) * bodyH;
    svg.append(svgEl("line", {
      x1: bodyLeft + 2,
      y1: goalY,
      x2: bodyRight - 2,
      y2: goalY,
      stroke: "#34d399",
      "stroke-width": 2.2,
      "stroke-dasharray": "5 4"
    }));
    const badgeBg = svgEl("rect", {
      x: bodyLeft + 6,
      y: goalY - 14,
      width: 46,
      height: 12,
      rx: 3,
      fill: "rgba(6, 26, 42, 0.88)"
    });
    const badgeTxt = svgEl("text", {
      x: bodyLeft + 29,
      y: goalY - 5,
      "text-anchor": "middle",
      fill: "#34d399",
      "font-family": "var(--mono)",
      "font-size": "8.5",
      "font-weight": "700"
    });
    badgeTxt.textContent = `GOAL ${stage.target}L`;
    svg.append(badgeBg, badgeTxt);
  }

  // Glossy left glass shine strip
  svg.append(svgEl("rect", {
    x: bodyLeft + 7,
    y: bodyTop + 12,
    width: 6,
    height: Math.max(20, bodyH - 28),
    rx: 3,
    fill: "rgba(255, 255, 255, 0.22)"
  }));

  // Thick glass bottom highlight
  svg.append(svgEl("path", {
    d: `M ${bodyLeft + 14} ${bodyBottom - 3} L ${bodyRight - 14} ${bodyBottom - 3}`,
    stroke: "rgba(224, 247, 255, 0.35)",
    "stroke-width": 3,
    "stroke-linecap": "round"
  }));

  return svg;
}

function updateTankVisualWater(tankEl, val, cap) {
  const wg = tankEl.querySelector ? tankEl.querySelector(".pitcher-water-group") : null;
  if (!wg) return;
  const bodyTop = Number(wg.dataset.bodyTop);
  const bodyH = Number(wg.dataset.bodyH);
  const waterYOffset = val <= 0 ? bodyTop + bodyH + 8 : bodyTop + bodyH * (1 - val / cap);
  wg.style.transform = `translateY(${waterYOffset}px)`;
}

function renderVessels() {
  const cfg = MODES[mode];
  const stage = currentStage();
  const maxCap = Math.max(...stage.capacities);

  elements.stageSystemLabel.textContent = cfg.openTap
    ? "OPEN-TAP JUGS · FILL, EMPTY & POUR"
    : "CLOSED SYSTEM · POUR BETWEEN JUGS ONLY";
  elements.targetGoalText.textContent = stage.goalText;
  elements.targetLegend.hidden = !cfg.showTargetLine;
  if (!cfg.openTap) {
    const totalVol = stage.start.reduce((a, b) => a + b, 0);
    elements.conservationNote.hidden = false;
    elements.conservationNote.textContent = `TOTAL WATER IN SYSTEM: ${totalVol}L`;
  } else {
    elements.conservationNote.hidden = true;
  }

  elements.vesselsRow.replaceChildren();
  elements.streamLayer.replaceChildren();
  elements.faucetRig.hidden = true;

  stage.capacities.forEach((cap, idx) => {
    const val = currentState[idx];
    const unit = document.createElement("div");
    unit.className = "vessel-unit";

    const readout = document.createElement("div");
    readout.className = "vessel-readout";
    readout.innerHTML = `${String(val).padStart(2, "0")} L <span>/ ${cap} L</span>`;

    const tank = document.createElement("div");
    tank.className = "glass-tank";
    tank.dataset.jugIndex = String(idx);
    const pxHeight = Math.round((cap / maxCap) * 165) + 95;
    tank.style.height = `${pxHeight}px`;

    const isGoalVessel = stage.requireSplit
      ? val === stage.target && currentState.filter((v) => v === stage.target).length >= 2
      : val === stage.target;
    if (isGoalVessel) tank.classList.add("goal-hit");

    tank.append(createPitcherSvg(idx, cap, val, pxHeight, stage, cfg));

    tank.addEventListener("pointerdown", (event) => {
      if (stageLocked || isAnimating || gameComplete || currentState[idx] <= 0) return;
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      activeTankDrag = { sourceIdx: idx, pointerId: event.pointerId, tankEl: tank };
      tank.classList.add("drag-source");
      tank.setPointerCapture(event.pointerId);
    });

    tank.addEventListener("pointermove", (event) => {
      if (!activeTankDrag || activeTankDrag.sourceIdx !== idx || activeTankDrag.pointerId !== event.pointerId) return;
      document.querySelectorAll(".glass-tank").forEach((el) => el.classList.remove("drop-target"));
      const targetEl = findTankAtPoint(event.clientX, event.clientY);
      if (targetEl && Number(targetEl.dataset.jugIndex) !== idx) {
        targetEl.classList.add("drop-target");
      }
    });

    tank.addEventListener("pointerup", (event) => {
      if (!activeTankDrag || activeTankDrag.sourceIdx !== idx || activeTankDrag.pointerId !== event.pointerId) return;
      const drag = activeTankDrag;
      activeTankDrag = null;
      tank.classList.remove("drag-source");
      document.querySelectorAll(".glass-tank").forEach((el) => el.classList.remove("drop-target"));
      const targetEl = findTankAtPoint(event.clientX, event.clientY);
      if (targetEl) {
        const targetIdx = Number(targetEl.dataset.jugIndex);
        if (targetIdx !== drag.sourceIdx) {
          performAction(`pour-${drag.sourceIdx}-${targetIdx}`);
        }
      }
    });

    tank.addEventListener("pointercancel", () => {
      activeTankDrag = null;
      tank.classList.remove("drag-source");
      document.querySelectorAll(".glass-tank").forEach((el) => el.classList.remove("drop-target"));
    });

    const label = document.createElement("div");
    label.className = "vessel-label";
    label.textContent = `JUG ${JUG_NAMES[idx]}`;

    const actions = document.createElement("div");
    actions.className = "vessel-actions";

    if (cfg.openTap) {
      const fillBtn = createActionPill("FILL", `fill-${idx}`, val >= cap || stageLocked || isAnimating);
      const emptyBtn = createActionPill("EMPTY", `empty-${idx}`, val <= 0 || stageLocked || isAnimating);
      actions.append(fillBtn, emptyBtn);
    }

    stage.capacities.forEach((tCap, tIdx) => {
      if (tIdx === idx) return;
      const disabled = val <= 0 || currentState[tIdx] >= tCap || stageLocked || isAnimating;
      const pourBtn = createActionPill(`POUR → ${JUG_NAMES[tIdx]}`, `pour-${idx}-${tIdx}`, disabled);
      actions.append(pourBtn);
    });

    unit.append(readout, tank, label, actions);
    elements.vesselsRow.append(unit);
  });
}

function findTankAtPoint(x, y) {
  for (const el of document.querySelectorAll(".glass-tank")) {
    const r = el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
      return el;
    }
  }
  return null;
}

function createActionPill(text, actionKey, disabled) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "act-pill";
  if (highlightedActionKey === actionKey && !disabled) {
    btn.classList.add("hint-pulse");
  }
  btn.dataset.action = actionKey;
  btn.textContent = text;
  btn.disabled = disabled;
  btn.addEventListener("click", () => performAction(actionKey));
  return btn;
}

function clearAnimTimers() {
  for (const id of animTimers) window.clearTimeout(id);
  animTimers = [];
}

function drawStreamArc(x1, y1, x2, y2, withSplash = true) {
  elements.streamLayer.replaceChildren();
  const ctrlX = (x1 + x2) / 2;
  const ctrlY = Math.min(y1, y2) - 10;
  const d = `M ${x1} ${y1} Q ${ctrlX} ${ctrlY} ${x2} ${y2}`;
  elements.streamLayer.append(
    svgEl("path", { class: "water-stream-path", d }),
    svgEl("path", { class: "water-stream-core", d })
  );
  if (withSplash) {
    elements.streamLayer.append(svgEl("circle", { class: "splash-ring", cx: x2, cy: y2, r: 5 }));
  }
}

function finishActionVisuals() {
  isAnimating = false;
  elements.streamLayer.replaceChildren();
  elements.faucetRig.hidden = true;
  renderVessels();
  updateHud();
  if (isStageGoal(currentState, currentStage())) {
    handleStageSolved();
  }
}

function performAction(actionKey) {
  if (stageLocked || isAnimating || gameComplete) return;
  const cfg = MODES[mode];
  const stage = currentStage();
  const next = [...currentState];
  let kind = "";
  let srcIdx = -1;
  let dstIdx = -1;
  let risingSound = true;

  if (actionKey.startsWith("fill-") && cfg.openTap) {
    srcIdx = Number(actionKey.split("-")[1]);
    if (next[srcIdx] < stage.capacities[srcIdx]) {
      next[srcIdx] = stage.capacities[srcIdx];
      kind = "fill";
      risingSound = true;
    }
  } else if (actionKey.startsWith("empty-") && cfg.openTap) {
    srcIdx = Number(actionKey.split("-")[1]);
    if (next[srcIdx] > 0) {
      next[srcIdx] = 0;
      kind = "empty";
      risingSound = false;
    }
  } else if (actionKey.startsWith("pour-")) {
    const parts = actionKey.split("-");
    srcIdx = Number(parts[1]);
    dstIdx = Number(parts[2]);
    if (srcIdx !== dstIdx && next[srcIdx] > 0 && next[dstIdx] < stage.capacities[dstIdx]) {
      const amt = Math.min(next[srcIdx], stage.capacities[dstIdx] - next[dstIdx]);
      next[srcIdx] -= amt;
      next[dstIdx] += amt;
      kind = "pour";
      risingSound = true;
    }
  }

  if (!kind) return;

  historyStack.push([...currentState]);
  currentState = next;
  stageMoves += 1;
  highlightedActionKey = null;
  elements.hintCallout.hidden = true;

  playPourSfx(risingSound);

  // Check if live layout exists to run smooth lift/pour/fill/empty animations
  const stageRect = elements.vesselsStage.getBoundingClientRect
    ? elements.vesselsStage.getBoundingClientRect()
    : { width: 0 };

  if (!stageRect || stageRect.width <= 0) {
    renderVessels();
    updateHud();
    if (isStageGoal(currentState, stage)) {
      handleStageSolved();
    }
    return;
  }

  const tanks = [...document.querySelectorAll(".glass-tank")];
  const srcTank = tanks.find((el) => Number(el.dataset.jugIndex) === srcIdx);
  const dstTank = dstIdx >= 0 ? tanks.find((el) => Number(el.dataset.jugIndex) === dstIdx) : null;

  if (!srcTank || (kind === "pour" && !dstTank)) {
    renderVessels();
    updateHud();
    if (isStageGoal(currentState, stage)) handleStageSolved();
    return;
  }

  isAnimating = true;
  updateHud();
  document.querySelectorAll(".act-pill").forEach((b) => { b.disabled = true; });

  if (kind === "pour") {
    const sRect = srcTank.getBoundingClientRect();
    const dRect = dstTank.getBoundingClientRect();
    const pourRight = sRect.left < dRect.left;
    const tiltDeg = pourRight ? 38 : -38;
    const targetMouthX = dRect.left + dRect.width * 0.45 - stageRect.left;
    const targetMouthY = dRect.top + 18 - stageRect.top;

    // Move source jug up and beside target mouth
    const destCenterX = dRect.left + dRect.width * (pourRight ? -0.22 : 1.12);
    const dx = destCenterX - (sRect.left + sRect.width / 2);
    const dy = (dRect.top - 52) - sRect.top;

    srcTank.classList.add("is-pouring");
    srcTank.style.transform = `translate(${dx}px, ${dy}px) rotate(${tiltDeg}deg)`;

    animTimers.push(window.setTimeout(() => {
      const spoutX = targetMouthX + (pourRight ? -24 : 24);
      const spoutY = Math.max(22, targetMouthY - 56);
      drawStreamArc(spoutX, spoutY, targetMouthX, targetMouthY + 14, true);
      updateTankVisualWater(srcTank, currentState[srcIdx], stage.capacities[srcIdx]);
      updateTankVisualWater(dstTank, currentState[dstIdx], stage.capacities[dstIdx]);
    }, 230));

    animTimers.push(window.setTimeout(() => {
      elements.streamLayer.replaceChildren();
      srcTank.style.transform = "translate(0px, 0px) rotate(0deg)";
    }, 560));

    animTimers.push(window.setTimeout(() => {
      srcTank.classList.remove("is-pouring");
      finishActionVisuals();
    }, 780));
  } else if (kind === "fill") {
    const sRect = srcTank.getBoundingClientRect();
    const cx = sRect.left + sRect.width * 0.46 - stageRect.left;
    const mouthY = sRect.top + 26 - stageRect.top;

    elements.faucetRig.style.left = `${cx}px`;
    elements.faucetRig.hidden = false;

    animTimers.push(window.setTimeout(() => {
      drawStreamArc(cx, 30, cx, mouthY + 12, true);
      updateTankVisualWater(srcTank, currentState[srcIdx], stage.capacities[srcIdx]);
    }, 90));

    animTimers.push(window.setTimeout(() => {
      finishActionVisuals();
    }, 500));
  } else if (kind === "empty") {
    const sRect = srcTank.getBoundingClientRect();
    const spoutX = sRect.left + sRect.width * 0.1 - stageRect.left;
    const spoutY = sRect.top + sRect.height * 0.42 - stageRect.top;
    const drainY = stageRect.height - 6;

    srcTank.classList.add("is-pouring");
    srcTank.style.transform = "translate(-10px, -16px) rotate(-52deg)";

    animTimers.push(window.setTimeout(() => {
      drawStreamArc(spoutX, spoutY, spoutX - 18, drainY, true);
      updateTankVisualWater(srcTank, currentState[srcIdx], stage.capacities[srcIdx]);
    }, 160));

    animTimers.push(window.setTimeout(() => {
      elements.streamLayer.replaceChildren();
      srcTank.style.transform = "translate(0px, 0px) rotate(0deg)";
    }, 430));

    animTimers.push(window.setTimeout(() => {
      srcTank.classList.remove("is-pouring");
      finishActionVisuals();
    }, 640));
  }
}

function undoStep() {
  if (!historyStack.length || stageLocked || isAnimating || gameComplete) return;
  currentState = historyStack.pop();
  stageMoves = Math.max(0, stageMoves - 1);
  highlightedActionKey = null;
  elements.hintCallout.hidden = true;
  playTone(400, 0.05, "sine", 0.03);
  renderVessels();
  updateHud();
}

function loadStage(index) {
  clearAnimTimers();
  isAnimating = false;
  stageIndex = index;
  const cfg = MODES[mode];
  const stage = currentStage();
  currentState = [...stage.start];
  const bfsResult = solveBfs(currentState, stage, cfg.openTap);
  currentPar = bfsResult ? bfsResult.steps : 6;
  stageMoves = 0;
  stageHints = 0;
  historyStack = [];
  highlightedActionKey = null;
  stageLocked = false;
  elements.hintCallout.hidden = true;

  renderVessels();
  updateHud();
}

function handleStageSolved() {
  stageLocked = true;
  const cfg = MODES[mode];
  const stageScore = calculateStagePoints(stageMoves, currentPar, stageHints, cfg.multiplier);
  completedScore += stageScore;
  solvedStagesCount += 1;
  totalMoves += stageMoves;
  totalPar += currentPar;
  totalHints += stageHints;

  updateHud();
  renderVessels();
  playStageLockSfx();

  const parTag = stageMoves <= currentPar ? "OPTIMAL PAR!" : `${stageMoves} moves (Par ${currentPar})`;
  window.clearTimeout(bannerTimeout);
  elements.stageBanner.hidden = false;
  elements.stageBanner.textContent = `LEVEL ${stageIndex + 1} SOLVED! +${stageScore} pts · ${parTag}`;

  if (stageIndex + 1 < cfg.stages.length) {
    // Pause countdown while player views the Level Clear prompt
    pausedRemainingMs = Math.max(0, timerDeadline - Date.now());
    window.clearInterval(timerHandle);

    const nextStage = cfg.stages[stageIndex + 1];
    const jugSummary = nextStage.capacities.map((c) => `${c}L`).join(", ");
    elements.stageClearPill.textContent = `LEVEL ${stageIndex + 1} COMPLETE`;
    elements.stageClearSub.textContent = `Ready for Level ${stageIndex + 2}?`;
    elements.stgScore.textContent = `+${stageScore}`;
    elements.stgMoves.textContent = `${stageMoves} / ${currentPar}`;
    elements.nextStagePreview.textContent = `Level ${stageIndex + 2} of ${cfg.stages.length} — Measure ${nextStage.goalText} using ${jugSummary} jugs`;
    elements.nextStageBtnLabel.textContent = `Continue to Level ${stageIndex + 2}`;

    bannerTimeout = window.setTimeout(() => {
      elements.stageBanner.hidden = true;
      elements.stageModal.hidden = false;
      elements.nextStageBtn.focus();
    }, 450);
  } else {
    bannerTimeout = window.setTimeout(() => {
      elements.stageBanner.hidden = true;
      finishSimulation(true);
    }, 650);
  }
}

function advanceToNextStage() {
  if (elements.stageModal.hidden || gameComplete) return;
  elements.stageModal.hidden = true;
  elements.stageBanner.hidden = true;
  timerDeadline = Date.now() + pausedRemainingMs;
  window.clearInterval(timerHandle);
  timerHandle = window.setInterval(updateTimer, 200);
  loadStage(stageIndex + 1);
  playTone(620, 0.08, "triangle", 0.04);
}

function finishSimulation(won = true) {
  if (gameComplete) return;
  gameComplete = true;
  window.clearInterval(timerHandle);

  const cfg = MODES[mode];
  const timeBonus = won ? Math.round(secondsRemaining * 4 * cfg.multiplier) : 0;
  const finalScore = Math.max(0, completedScore + timeBonus);
  const tier = getAiRank(totalMoves, totalPar, totalHints);
  let rank = null;

  if (won) {
    rank = saveLeaderboard({
      handle: playerHandle,
      score: finalScore,
      moves: totalMoves,
      par: totalPar,
      timeRemaining: secondsRemaining,
      tier,
      mode: cfg.short
    });
    playClearanceSfx();
  }

  renderLeaderboard();
  elements.clearanceCard.classList.toggle("loss", !won);
  document.querySelector("#clearance-title").firstChild.textContent = won ? "Brilliant work," : "Time's up,";
  elements.clrHandle.textContent = playerHandle;
  elements.clrFact.textContent = FACTS[Math.floor(Math.random() * FACTS.length)];
  elements.clrScore.textContent = String(finalScore);
  elements.clrTime.textContent = formatTime(secondsRemaining);
  elements.clrMoves.textContent = won ? `${totalMoves} / ${totalPar}` : `${solvedStagesCount} / ${cfg.stages.length} stg`;
  elements.clrRankLabel.textContent = won ? "LEADERBOARD" : "STAGES";
  elements.clrRank.textContent = rank ? `#${rank}` : `${solvedStagesCount} / ${cfg.stages.length}`;
  elements.clearanceModal.hidden = false;
  document.querySelector("#next-student-btn").focus();
}

function triggerBfsHint() {
  if (stageLocked || isAnimating || gameComplete) return;
  const cfg = MODES[mode];
  const stage = currentStage();
  const solution = solveBfs(currentState, stage, cfg.openTap);
  if (!solution || !solution.nextAction) return;

  stageHints += 1;
  highlightedActionKey = solution.nextAction.actionKey;
  elements.hintCallout.hidden = false;
  elements.hintCallout.textContent = `Hint (${solution.steps} step${solution.steps === 1 ? "" : "s"} left): ${solution.nextAction.label}`;
  playTone(860, 0.08, "triangle", 0.045);
  renderVessels();
  updateHud();
}

function updateTimer() {
  secondsRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
  updateHud();
  if (secondsRemaining <= 0 && !gameComplete) {
    finishSimulation(false);
  }
}

function startSimulation(event) {
  event.preventDefault();
  const fd = new FormData(elements.setupForm);
  const handle = String(fd.get("playerHandle") || "").trim();
  if (!handle) {
    elements.handleInput.focus();
    return;
  }
  playerHandle = handle;
  const chosenMode = String(fd.get("difficulty") || "easy");
  mode = Object.hasOwn(MODES, chosenMode) ? chosenMode : "easy";
  const cfg = MODES[mode];

  totalMoves = 0;
  totalPar = 0;
  totalHints = 0;
  solvedStagesCount = 0;
  completedScore = 0;
  secondsRemaining = cfg.seconds;
  timerDeadline = Date.now() + cfg.seconds * 1000;
  gameComplete = false;

  elements.hudHandle.textContent = playerHandle;
  elements.hudMode.textContent = cfg.label;
  elements.hudMode.className = `mode-pill ${mode === "medium" ? "mint-pill" : "sky-pill"}`;
  elements.stageBanner.hidden = true;
  elements.stageModal.hidden = true;
  elements.setupOverlay.hidden = true;
  elements.clearanceModal.hidden = true;
  elements.labShell.hidden = false;

  setLeaderboardOpen(true);
  loadStage(0);

  window.clearInterval(timerHandle);
  timerHandle = window.setInterval(updateTimer, 200);
}

function returnToSetup() {
  clearAnimTimers();
  window.clearInterval(timerHandle);
  window.clearTimeout(bannerTimeout);
  activeTankDrag = null;
  isAnimating = false;
  gameComplete = false;
  elements.stageModal.hidden = true;
  elements.clearanceModal.hidden = true;
  elements.labShell.hidden = true;
  elements.setupOverlay.hidden = false;
  elements.handleInput.value = "";
  elements.handleInput.focus();
}

function renderBubbles(ts) {
  const canvas = elements.bubbleCanvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const dt = lastBubbleTs ? Math.min(0.05, (ts - lastBubbleTs) / 1000) : 0.016;
  lastBubbleTs = ts;

  ctx.clearRect(0, 0, w, h);

  // Soft sunlit underwater rays
  const ray = ctx.createRadialGradient(w * 0.5, -h * 0.1, 20, w * 0.5, 0, Math.max(w, h) * 0.75);
  ray.addColorStop(0, "rgba(125, 211, 252, 0.16)");
  ray.addColorStop(1, "rgba(125, 211, 252, 0)");
  ctx.fillStyle = ray;
  ctx.fillRect(0, 0, w, h);

  for (const b of bubbles) {
    b.y -= b.speed * dt;
    if (b.y < -20) {
      b.y = h + 20;
      b.x = (b.x + 137) % Math.max(300, w);
    }
    ctx.beginPath();
    ctx.arc(b.x % Math.max(300, w), b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(186, 230, 253, ${b.alpha})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(224, 247, 255, ${b.alpha * 1.4})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  window.requestAnimationFrame(renderBubbles);
}

// Event listeners
elements.setupForm.addEventListener("submit", startSimulation);
elements.undoBtn.addEventListener("click", undoStep);
elements.resetBtn.addEventListener("click", () => {
  if (stageLocked || gameComplete) return;
  loadStage(stageIndex);
  playTone(340, 0.06, "sine", 0.03);
});
elements.hintBtn.addEventListener("click", triggerBfsHint);
elements.muteBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  elements.muteBtn.textContent = sfxEnabled ? "🔊" : "🔇";
});
elements.lbToggleBtn.addEventListener("click", () => setLeaderboardOpen(elements.lbDrawer.hidden));
document.querySelector("#lb-close-btn").addEventListener("click", () => setLeaderboardOpen(false));
document.querySelector("#home-btn").addEventListener("click", returnToSetup);
document.querySelector("#next-stage-btn").addEventListener("click", advanceToNextStage);
document.querySelector("#clearance-close-x").addEventListener("click", () => {
  elements.clearanceModal.hidden = true;
});
document.querySelector("#next-student-btn").addEventListener("click", returnToSetup);

if (window.requestAnimationFrame) window.requestAnimationFrame(renderBubbles);

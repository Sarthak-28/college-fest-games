"use strict";

const STORAGE_KEY = "cipher_bastion_leaderboard_v1";

const MODES = {
  easy: {
    id: "easy",
    label: "EASY 1.0X",
    shortLabel: "Easy",
    minLength: 10,
    targetEntropy: 60,
    multiplier: 1.0,
    checkYear: false,
    blockRuns: false
  },
  medium: {
    id: "medium",
    label: "MEDIUM 1.5X",
    shortLabel: "Med",
    minLength: 14,
    targetEntropy: 85,
    multiplier: 1.5,
    checkYear: true,
    blockRuns: true
  }
};

const COMMON_THREATS = [
  "password", "passw0rd", "p@ssword", "p@ssw0rd",
  "1234", "12345", "123456", "qwerty", "qwert",
  "asdf", "zxcv", "admin", "letmein", "welcome",
  "monkey", "dragon", "iloveyou", "cipher", "bastion",
  "0000", "1111", "abcd"
];

const KEYBOARD_ROWS = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

const BONUS_MODIFIERS = [
  {
    id: "passphrase",
    title: "3+ Words & Symbols",
    shortRule: "Include 3+ distinct words (3+ letters each) and 2+ different symbols.",
    ruleHint: "Example structure: Mango#River!Falcon7 (3 distinct words + 2 different symbols).",
    check(pw) {
      const words = (pw.match(/[a-zA-Z]{3,}/g) || []).map((w) => w.toLowerCase());
      const distinctWords = new Set(words);
      const symbols = pw.match(/[^a-zA-Z0-9]/g) || [];
      const distinctSymbols = new Set(symbols);
      return distinctWords.size >= 3 && symbols.length >= 2 && distinctSymbols.size >= 2;
    }
  },
  {
    id: "anti_walk",
    title: "No Key Walks + Mixed Case",
    shortRule: "Avoid keyboard walks/sequences, use 2+ uppercase, 2+ lowercase, with uppercase inside.",
    ruleHint: "Put at least one UPPERCASE letter after the first character (not just at the start).",
    check(pw, info) {
      if (info.hasKeyboardWalk || info.hasSequentialRun) return false;
      const uppers = pw.match(/[A-Z]/g) || [];
      const lowers = pw.match(/[a-z]/g) || [];
      const interiorUpper = /[A-Z]/.test(pw.slice(1));
      return uppers.length >= 2 && lowers.length >= 2 && interiorUpper;
    }
  },
  {
    id: "inner_anchors",
    title: "Inside Numbers & Symbols",
    shortRule: "Place at least 1 number AND 1 symbol inside (not just at the start or end).",
    ruleHint: "Avoid putting digits/symbols only at the very end like Word123! — tuck them in the middle.",
    check(pw) {
      if (pw.length < 5) return false;
      const inner = pw.slice(1, -1);
      return /[0-9]/.test(inner) && /[^a-zA-Z0-9]/.test(inner);
    }
  }
];

const TAKEAWAYS = [
  "Length beats clever substitutions: a 4-word passphrase like 'Coral!Telescope7Drift' is way harder to crack than 'P@ssw0rd1'.",
  "Hackers use automated dictionaries that try '1234', your name, and common substitutions like '@' for 'a' in milliseconds.",
  "Never reuse the same password across sites — if one app leaks, attackers test that password everywhere else.",
  "A password manager lets you create unique 16+ character passphrases for every account without memorizing them all."
];

const elements = {
  ambientCanvas: document.querySelector("#ambient-canvas"),
  startOverlay: document.querySelector("#start-overlay"),
  startForm: document.querySelector("#start-form"),
  playerNameInput: document.querySelector("#player-name"),
  hudMode: document.querySelector("#hud-mode"),
  hudTimer: document.querySelector("#hud-timer"),
  hudScore: document.querySelector("#hud-score"),
  hudTier: document.querySelector("#hud-tier"),
  hudPlayer: document.querySelector("#hud-player"),
  muteBtn: document.querySelector("#mute-btn"),
  muteIcon: document.querySelector("#mute-icon"),
  lbCount: document.querySelector("#lb-count"),
  lbEmpty: document.querySelector(".lb-empty"),
  lbList: document.querySelector("#lb-list"),
  cleanPassStatus: document.querySelector("#clean-pass-status"),
  ringCounter: document.querySelector("#ring-counter"),
  rings: [
    document.querySelector("#ring-1"),
    document.querySelector("#ring-2"),
    document.querySelector("#ring-3"),
    document.querySelector("#ring-4")
  ],
  ringPills: [
    document.querySelector("#pill-ring-1"),
    document.querySelector("#pill-ring-2"),
    document.querySelector("#pill-ring-3"),
    document.querySelector("#pill-ring-4")
  ],
  vaultCoreHex: document.querySelector("#vault-core-hex"),
  vaultCoreDot: document.querySelector("#vault-core-dot"),
  vaultCoreStem: document.querySelector("#vault-core-stem"),
  entropyValue: document.querySelector("#entropy-value"),
  entropyTarget: document.querySelector("#entropy-target"),
  strengthLabel: document.querySelector("#strength-label"),
  crackTime: document.querySelector("#crack-time"),
  entropyBar: document.querySelector("#entropy-bar"),
  threatBanner: document.querySelector("#threat-banner"),
  threatText: document.querySelector("#threat-text"),
  charCount: document.querySelector("#char-count"),
  passphraseInput: document.querySelector("#passphrase-input"),
  toggleVisBtn: document.querySelector("#toggle-vis-btn"),
  clsUpper: document.querySelector("#cls-upper"),
  clsLower: document.querySelector("#cls-lower"),
  clsDigit: document.querySelector("#cls-digit"),
  clsSymbol: document.querySelector("#cls-symbol"),
  lockBtn: document.querySelector("#lock-btn"),
  checklistMode: document.querySelector("#checklist-mode"),
  ruleLength: document.querySelector("#rule-length"),
  ruleLenCount: document.querySelector("#rule-len-count"),
  ruleLenDetail: document.querySelector("#rule-len-detail"),
  ruleMix: document.querySelector("#rule-mix"),
  ruleMixCount: document.querySelector("#rule-mix-count"),
  ruleMixDetail: document.querySelector("#rule-mix-detail"),
  rulePatterns: document.querySelector("#rule-patterns"),
  rulePatTitle: document.querySelector("#rule-pat-title"),
  rulePatDetail: document.querySelector("#rule-pat-detail"),
  ruleEntropy: document.querySelector("#rule-entropy"),
  ruleEntVal: document.querySelector("#rule-ent-val"),
  ruleEntDetail: document.querySelector("#rule-ent-detail"),
  bonusRuleCard: document.querySelector("#bonus-rule-card"),
  bonusTitle: document.querySelector("#bonus-title"),
  bonusBadge: document.querySelector("#bonus-badge"),
  bonusDesc: document.querySelector("#bonus-desc"),
  smartTip: document.querySelector("#smart-tip"),
  tipLabel: document.querySelector("#tip-label"),
  tipText: document.querySelector("#tip-text"),
  howtoModal: document.querySelector("#howto-modal"),
  menuModal: document.querySelector("#menu-modal"),
  menuSfxBtn: document.querySelector("#menu-sfx-btn"),
  menuAssistBtn: document.querySelector("#menu-assist-btn"),
  victoryModal: document.querySelector("#victory-modal"),
  victoryPlayer: document.querySelector("#victory-player"),
  victoryTier: document.querySelector("#victory-tier"),
  victoryFact: document.querySelector("#victory-fact"),
  bdEntropy: document.querySelector("#bd-entropy"),
  bdBase: document.querySelector("#bd-base"),
  bdSpeed: document.querySelector("#bd-speed"),
  bdTotal: document.querySelector("#bd-total"),
  tryNextBtn: document.querySelector("#try-next-btn")
};

let status = "START"; // START | PLAYING | PAUSED | SEALING | VICTORY
let playerName = "Sentinel";
let mode = "easy";
let bonusRule = null;
let elapsedSeconds = 0;
let timerHandle = null;
let lastTickMs = 0;
let alertCount = 0;
let previousThreatIds = new Set();
let previousRingStates = [false, false, false, false];
let sfxEnabled = true;
let assistOn = false;
let showPassword = true;
let audioCtx = null;
let lastSavedRunId = null;

// Ambient background state
let scanY = 0;
let threatFlashAlpha = 0;
let lastAnimTime = 0;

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

function playRingLockSfx() {
  playTone(620, 0.09, "triangle", 0.06);
  window.setTimeout(() => playTone(880, 0.1, "sine", 0.05), 55);
}

function playAllLockedChime() {
  [523, 659, 784, 1046].forEach((f, idx) => {
    window.setTimeout(() => playTone(f, 0.14, "sine", 0.055), idx * 55);
  });
}

function playErrorBuzz() {
  playTone(150, 0.18, "sawtooth", 0.055);
}

function playVictoryFanfare() {
  [523, 659, 784, 1046, 1318].forEach((f, idx) => {
    window.setTimeout(() => playTone(f, 0.22, "triangle", 0.06), idx * 75);
  });
}

function detectSequentialRun(lower) {
  for (let i = 0; i <= lower.length - 3; i += 1) {
    const a = lower.charCodeAt(i);
    const b = lower.charCodeAt(i + 1);
    const c = lower.charCodeAt(i + 2);
    const allLowerAlpha = a >= 97 && a <= 122 && b >= 97 && b <= 122 && c >= 97 && c <= 122;
    const allDigits = a >= 48 && a <= 57 && b >= 48 && b <= 57 && c >= 48 && c <= 57;
    if ((allLowerAlpha || allDigits) && ((b - a === 1 && c - b === 1) || (a - b === 1 && b - c === 1))) {
      return true;
    }
  }
  return false;
}

function detectKeyboardWalk(lower) {
  for (const row of KEYBOARD_ROWS) {
    const rev = [...row].reverse().join("");
    for (let i = 0; i <= row.length - 3; i += 1) {
      const f = row.slice(i, i + 3);
      const r = rev.slice(i, i + 3);
      if (lower.includes(f) || lower.includes(r)) return true;
    }
  }
  return false;
}

function formatCrackTime(entropyBits) {
  if (entropyBits <= 1) return "Instant";
  const seconds = Math.pow(2, entropyBits - 1) / 1e11;
  if (seconds < 1) return "Instant";
  if (seconds < 60) {
    const n = Math.max(1, Math.round(seconds));
    return `${n} Second${n === 1 ? "" : "s"}`;
  }
  const minutes = seconds / 60;
  if (minutes < 60) {
    const n = Math.round(minutes);
    return `${n} Minute${n === 1 ? "" : "s"}`;
  }
  const hours = minutes / 60;
  if (hours < 24) {
    const n = Math.round(hours);
    return `${n} Hour${n === 1 ? "" : "s"}`;
  }
  const days = hours / 24;
  if (days < 365) {
    const n = Math.round(days);
    return `${n} Day${n === 1 ? "" : "s"}`;
  }
  const years = days / 365.25;
  if (years >= 10000) return "10,000+ Years";
  const n = Math.max(1, Math.round(years));
  return `${n.toLocaleString()} Year${n === 1 ? "" : "s"}`;
}

function analyzePassphrase(pw, modeId, playerHandle, activeBonusRule) {
  const cfg = MODES[modeId];
  const lower = pw.toLowerCase();
  const hasLower = /[a-z]/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasDigit = /[0-9]/.test(pw);
  const hasSymbol = /[^a-zA-Z0-9]/.test(pw);
  const classCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;

  const threats = [];
  for (const word of COMMON_THREATS) {
    if (lower.includes(word)) {
      threats.push({ id: `common:${word}`, label: `Common weak pattern "${word}"` });
    }
  }
  const cleanHandle = playerHandle.trim().toLowerCase();
  if (cleanHandle.length >= 3 && lower.includes(cleanHandle)) {
    threats.push({ id: `handle:${cleanHandle}`, label: `Contains your player name "${playerHandle.trim()}"` });
  }
  if (cfg.checkYear && lower.includes("2026")) {
    threats.push({ id: "year:2026", label: 'Contains current year "2026"' });
  }

  const hasRepeatedRun = /(.)\1\1/.test(pw);
  const hasSequentialRun = detectSequentialRun(lower);
  const hasKeyboardWalk = detectKeyboardWalk(lower);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 33;

  let entropyBits = 0;
  if (pw.length > 0 && poolSize > 1) {
    const counts = new Map();
    for (const ch of pw) counts.set(ch, (counts.get(ch) || 0) + 1);
    let shannon = 0;
    for (const c of counts.values()) {
      const p = c / pw.length;
      shannon -= p * Math.log2(p);
    }
    const uniqueRatio = Math.min(1, counts.size / Math.max(1, Math.min(pw.length, 10)));
    const diversityFactor = Math.min(1, 0.35 + 0.65 * Math.min(1, (shannon / 3.1) * 0.7 + uniqueRatio * 0.3));
    const rawBits = pw.length * Math.log2(poolSize) * diversityFactor;

    let penaltyBits = 0;
    if (threats.length > 0) penaltyBits += 24 + (threats.length - 1) * 10;
    if (hasRepeatedRun) penaltyBits += 14;
    if (hasSequentialRun) penaltyBits += 14;
    if (hasKeyboardWalk) penaltyBits += 12;
    entropyBits = Math.max(0, Math.round((rawBits - penaltyBits) * 10) / 10);
  }

  const ring1 = pw.length >= cfg.minLength;
  const ring2 = classCount === 4;
  const ring3 = pw.length > 0 && (cfg.blockRuns
    ? threats.length === 0 && !hasRepeatedRun && !hasSequentialRun && !hasKeyboardWalk
    : threats.length === 0);
  const bonusPassed = activeBonusRule ? activeBonusRule.check(pw, { hasRepeatedRun, hasSequentialRun, hasKeyboardWalk }) : true;
  const ring4 = entropyBits >= cfg.targetEntropy;
  const allLocked = ring1 && ring2 && ring3 && ring4 && bonusPassed;

  return {
    pw,
    hasLower,
    hasUpper,
    hasDigit,
    hasSymbol,
    classCount,
    threats,
    hasRepeatedRun,
    hasSequentialRun,
    hasKeyboardWalk,
    entropyBits,
    crackTime: formatCrackTime(entropyBits),
    rings: [ring1, ring2, ring3, ring4],
    bonusPassed,
    allLocked
  };
}

function getRankTier(entropyBits) {
  if (mode === "medium" && entropyBits >= 100 && alertCount === 0) return "Zero-Trust Elite";
  if (entropyBits >= 90) return "Quantum Warden";
  if (entropyBits >= 72) return "Cipher Sentinel";
  return "Bastion Defender";
}

function calculateScoreBreakdown(entropyBits) {
  const cfg = MODES[mode];
  const base = 400;
  const entropyBonus = Math.min(300, Math.max(0, Math.floor(entropyBits - cfg.targetEntropy)) * 5);
  const penaltyPerSec = assistOn ? 2.25 : 3;
  const speedBonus = Math.max(0, Math.round(250 - penaltyPerSec * elapsedSeconds));
  const cleanPassBonus = alertCount === 0 ? 100 : 0;
  const total = Math.round((base + entropyBonus + speedBonus + cleanPassBonus) * cfg.multiplier);
  return { base, entropyBonus, speedBonus, cleanPassBonus, total };
}

function formatTimer(secs) {
  const mins = Math.floor(secs / 60);
  const rem = Math.floor(secs % 60);
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function readLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((r) => r && typeof r.name === "string" && Number.isFinite(r.score));
  } catch (_) {
    return [];
  }
}

function saveLeaderboardRecord(record) {
  const list = [...readLeaderboard(), record];
  list.sort((a, b) => b.score - a.score || (b.entropyBits || 0) - (a.entropyBits || 0));
  const trimmed = list.slice(0, 20);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch (_) {
    // Storage unavailable
  }
}

function renderLeaderboard() {
  const records = readLeaderboard().sort((a, b) => b.score - a.score || (b.entropyBits || 0) - (a.entropyBits || 0));
  elements.lbCount.textContent = `${records.length} ${records.length === 1 ? "Run" : "Runs"}`;
  if (!records.length) {
    elements.lbEmpty.hidden = false;
    elements.lbList.hidden = true;
    elements.lbList.replaceChildren();
    return;
  }
  elements.lbEmpty.hidden = true;
  elements.lbList.hidden = false;
  elements.lbList.replaceChildren();

  records.forEach((rec, index) => {
    const li = document.createElement("li");
    li.className = "lb-item" + (rec.id && rec.id === lastSavedRunId ? " is-new" : "");

    const rank = document.createElement("span");
    rank.className = "lb-rank" + (index < 3 ? ` rank-${index + 1}` : "");
    rank.textContent = `#${index + 1}`;

    const info = document.createElement("div");
    info.style.minWidth = "0";
    const nameRow = document.createElement("div");
    nameRow.className = "lb-name-row";
    const name = document.createElement("span");
    name.className = "lb-name";
    name.textContent = rec.name;
    nameRow.append(name);
    if (rec.id && rec.id === lastSavedRunId) {
      const tag = document.createElement("span");
      tag.className = "lb-new-tag";
      tag.textContent = "NEW";
      nameRow.append(tag);
    }
    const tier = document.createElement("div");
    tier.className = "lb-tier-sub";
    tier.textContent = rec.tier || "Bastion Defender";
    info.append(nameRow, tier);

    const scoreCol = document.createElement("div");
    scoreCol.className = "lb-score-col";
    const score = document.createElement("div");
    score.className = "lb-score";
    score.textContent = String(rec.score);
    const meta = document.createElement("div");
    meta.className = "lb-meta";
    meta.textContent = `${Number(rec.entropyBits || 0).toFixed(1)}b • ${rec.modeLabel || "Easy"}`;
    scoreCol.append(score, meta);

    li.append(rank, info, scoreCol);
    elements.lbList.append(li);
  });
}

function updateUI() {
  const cfg = MODES[mode];
  const pw = elements.passphraseInput.value;
  const analysis = analyzePassphrase(pw, mode, playerName, bonusRule);

  // Detect newly triggered threats (edge-trigger)
  const currentThreatIds = new Set(analysis.threats.map((t) => t.id));
  let triggeredNewThreat = false;
  for (const id of currentThreatIds) {
    if (!previousThreatIds.has(id)) triggeredNewThreat = true;
  }
  previousThreatIds = currentThreatIds;

  if (triggeredNewThreat && status === "PLAYING") {
    alertCount += 1;
    threatFlashAlpha = 0.72;
    playErrorBuzz();
  }

  // Ring lock SFX edge-trigger
  const lockedCount = analysis.rings.filter(Boolean).length;
  const newlyLocked = analysis.rings.some((val, i) => val && !previousRingStates[i]);
  const justAllLocked = analysis.allLocked && !previousRingStates.every(Boolean);
  if (status === "PLAYING") {
    if (justAllLocked) playAllLockedChime();
    else if (newlyLocked) playRingLockSfx();
  }
  previousRingStates = [...analysis.rings];

  // Top HUD
  const breakdown = calculateScoreBreakdown(analysis.entropyBits);
  elements.hudTimer.textContent = formatTimer(elapsedSeconds);
  elements.hudScore.textContent = `Score: ${breakdown.total}`;
  elements.hudTier.textContent = getRankTier(analysis.entropyBits);
  elements.cleanPassStatus.textContent = alertCount === 0 ? "+100 pts" : `Lost (${alertCount} alert${alertCount === 1 ? "" : "s"})`;
  elements.cleanPassStatus.className = alertCount === 0 ? "emerald" : "crimson";

  // SVG Rings & Legend
  elements.ringCounter.textContent = analysis.allLocked ? "4/4 Locked" : `${lockedCount}/4 Rings`;
  const hasThreat = analysis.threats.length > 0;
  analysis.rings.forEach((passed, i) => {
    const ringEl = elements.rings[i];
    const pillEl = elements.ringPills[i];
    ringEl.classList.remove("locked", "locked-emerald", "threat");
    pillEl.classList.remove("passed", "passed-emerald", "threat");
    if (status === "SEALING" || (i === 3 && passed && analysis.allLocked)) {
      ringEl.classList.add("locked-emerald");
      pillEl.classList.add("passed-emerald");
    } else if (passed) {
      ringEl.classList.add(i === 3 ? "locked-emerald" : "locked");
      pillEl.classList.add(i === 3 ? "passed-emerald" : "passed");
    } else if (hasThreat) {
      ringEl.classList.add("threat");
      pillEl.classList.add("threat");
    }
  });

  const coreColor = analysis.allLocked ? "#10B981" : hasThreat ? "#FF2A5F" : "#00F0FF";
  elements.vaultCoreHex.setAttribute("stroke", coreColor);
  elements.vaultCoreDot.setAttribute("stroke", coreColor);
  elements.vaultCoreStem.setAttribute("stroke", coreColor);

  // Telemetry box
  const pct = Math.min(100, Math.round((analysis.entropyBits / cfg.targetEntropy) * 100));
  elements.entropyValue.textContent = analysis.entropyBits.toFixed(1);
  elements.entropyTarget.textContent = `/ ${cfg.targetEntropy} bits`;
  elements.crackTime.textContent = analysis.crackTime;
  elements.entropyBar.style.width = `${pct}%`;

  let tierKey = "critical";
  let tierText = "CRITICAL";
  let barColor = "var(--crimson)";
  if (pct >= 100 && !hasThreat) {
    tierKey = "fortress";
    tierText = "FORTRESS";
    barColor = "var(--emerald)";
  } else if (pct >= 72) {
    tierKey = "strong";
    tierText = "STRONG";
    barColor = "var(--cyan)";
  } else if (pct >= 42) {
    tierKey = "moderate";
    tierText = "MODERATE";
    barColor = "var(--amber)";
  }
  elements.strengthLabel.className = `strength-pill ${tierKey}`;
  elements.strengthLabel.textContent = tierText;
  elements.entropyBar.style.background = barColor;

  // Threat banner
  if (hasThreat) {
    elements.threatBanner.hidden = false;
    elements.threatText.textContent = `Threat Alert: ${analysis.threats[0].label}`;
  } else {
    elements.threatBanner.hidden = true;
  }

  // Input counters & class pills
  elements.charCount.textContent = `${pw.length} / ${cfg.minLength}+ chars`;
  const pillChecks = [
    [elements.clsUpper, analysis.hasUpper],
    [elements.clsLower, analysis.hasLower],
    [elements.clsDigit, analysis.hasDigit],
    [elements.clsSymbol, analysis.hasSymbol]
  ];
  for (const [el, ok] of pillChecks) {
    el.classList.toggle("passed", ok);
    el.firstElementChild.textContent = ok ? "✓" : "✕";
  }

  // Lock button
  if (status === "SEALING") {
    elements.lockBtn.disabled = true;
    elements.lockBtn.textContent = "SEALING VAULT...";
    elements.lockBtn.classList.add("ready");
  } else {
    elements.lockBtn.disabled = !analysis.allLocked;
    elements.lockBtn.textContent = analysis.allLocked ? "LOCK VAULT" : "LOCK ALL 4 RINGS";
    elements.lockBtn.classList.toggle("ready", analysis.allLocked);
  }

  // Checklist Rules
  const hidePassedDetail = mode === "medium" && !assistOn;

  // Rule 1: Length
  elements.ruleLength.classList.toggle("passed", analysis.rings[0]);
  elements.ruleLength.querySelector(".rule-status").textContent = analysis.rings[0] ? "✓" : "✕";
  elements.ruleLenCount.textContent = `${pw.length}/${cfg.minLength}`;
  elements.ruleLenDetail.hidden = analysis.rings[0] && hidePassedDetail;
  elements.ruleLenDetail.textContent = analysis.rings[0]
    ? "Minimum passphrase length met."
    : `Add ${cfg.minLength - pw.length} more character${cfg.minLength - pw.length === 1 ? "" : "s"}.`;

  // Rule 2: Mix
  elements.ruleMix.classList.toggle("passed", analysis.rings[1]);
  elements.ruleMix.querySelector(".rule-status").textContent = analysis.rings[1] ? "✓" : "✕";
  elements.ruleMixCount.textContent = `${analysis.classCount}/4`;
  const missing = [];
  if (!analysis.hasUpper) missing.push("Uppercase");
  if (!analysis.hasLower) missing.push("Lowercase");
  if (!analysis.hasDigit) missing.push("Number");
  if (!analysis.hasSymbol) missing.push("Symbol");
  elements.ruleMixDetail.hidden = analysis.rings[1] && hidePassedDetail;
  elements.ruleMixDetail.textContent = missing.length ? `Missing: ${missing.join(", ")}` : "All 4 character types included.";

  // Rule 3: Patterns
  elements.rulePatterns.classList.toggle("passed", analysis.rings[2]);
  elements.rulePatterns.querySelector(".rule-status").textContent = analysis.rings[2] ? "✓" : "✕";
  elements.rulePatTitle.textContent = cfg.blockRuns ? "No Patterns or Repeats" : "No Common Patterns";
  elements.rulePatDetail.hidden = analysis.rings[2] && hidePassedDetail;
  if (hasThreat) {
    elements.rulePatDetail.textContent = analysis.threats[0].label;
  } else if (cfg.blockRuns && (analysis.hasRepeatedRun || analysis.hasSequentialRun || analysis.hasKeyboardWalk)) {
    const reasons = [];
    if (analysis.hasRepeatedRun) reasons.push("3+ repeated characters (e.g. aaa)");
    if (analysis.hasSequentialRun) reasons.push("sequential run (e.g. 123 or abc)");
    if (analysis.hasKeyboardWalk) reasons.push("keyboard walk (e.g. qwe or asd)");
    elements.rulePatDetail.textContent = `Remove ${reasons[0]}.`;
  } else {
    elements.rulePatDetail.textContent = cfg.blockRuns
      ? "Clean — no common patterns, walks, or repeats."
      : "Clean — no weak words or personal name found.";
  }

  // Rule 4: Entropy
  elements.ruleEntropy.classList.toggle("passed", analysis.rings[3]);
  elements.ruleEntropy.querySelector(".rule-status").textContent = analysis.rings[3] ? "✓" : "✕";
  elements.ruleEntVal.textContent = `${analysis.entropyBits.toFixed(1)}/${cfg.targetEntropy}`;
  elements.ruleEntDetail.hidden = analysis.rings[3] && hidePassedDetail;
  elements.ruleEntDetail.textContent = analysis.rings[3]
    ? "Target entropy cleared."
    : `Need ${(cfg.targetEntropy - analysis.entropyBits).toFixed(1)} more bits (add varied words/symbols).`;

  // Bonus rule (Medium)
  if (bonusRule) {
    elements.bonusRuleCard.hidden = false;
    elements.bonusRuleCard.classList.toggle("passed", analysis.bonusPassed);
    elements.bonusTitle.textContent = `BONUS RULE: ${bonusRule.title.toUpperCase()}`;
    elements.bonusBadge.textContent = analysis.bonusPassed ? "✓ Pass" : "✕ Needed";
    elements.bonusDesc.textContent = assistOn ? bonusRule.ruleHint : bonusRule.shortRule;
  } else {
    elements.bonusRuleCard.hidden = true;
  }

  // Smart Tip
  elements.smartTip.classList.remove("is-threat", "is-ready");
  if (hasThreat) {
    elements.smartTip.classList.add("is-threat");
    elements.tipLabel.textContent = "FIX THIS FIRST";
    elements.tipText.textContent = `${analysis.threats[0].label}. Replace it with unrelated random words.`;
  } else if (analysis.allLocked) {
    elements.smartTip.classList.add("is-ready");
    elements.tipLabel.textContent = "VAULT READY";
    elements.tipText.textContent = "All rings locked! Click LOCK VAULT or press Enter to seal and save your score.";
  } else if (!analysis.rings[0]) {
    elements.tipLabel.textContent = "NEXT STEP TIP";
    elements.tipText.textContent = `Add ${cfg.minLength - pw.length} more characters — try combining 3 unrelated words.`;
  } else if (!analysis.rings[1]) {
    elements.tipLabel.textContent = "NEXT STEP TIP";
    elements.tipText.textContent = `Include ${missing[0]} characters to unlock Ring 2.`;
  } else if (!analysis.rings[2]) {
    elements.tipLabel.textContent = "NEXT STEP TIP";
    elements.tipText.textContent = "Remove repeated letters, number runs (123), or keyboard walks (qwe).";
  } else if (bonusRule && !analysis.bonusPassed) {
    elements.tipLabel.textContent = "BONUS RULE NEEDED";
    elements.tipText.textContent = bonusRule.shortRule;
  } else {
    elements.tipLabel.textContent = "NEXT STEP TIP";
    elements.tipText.textContent = "Almost there! Add a couple more unique characters or another word to reach the entropy target.";
  }
}

function startTimer() {
  window.clearInterval(timerHandle);
  lastTickMs = Date.now();
  timerHandle = window.setInterval(() => {
    if (status !== "PLAYING") return;
    const now = Date.now();
    elapsedSeconds += (now - lastTickMs) / 1000;
    lastTickMs = now;
    const analysis = analyzePassphrase(elements.passphraseInput.value, mode, playerName, bonusRule);
    const breakdown = calculateScoreBreakdown(analysis.entropyBits);
    elements.hudTimer.textContent = formatTimer(elapsedSeconds);
    elements.hudScore.textContent = `Score: ${breakdown.total}`;
  }, 250);
}

function startRun(selectedMode) {
  mode = selectedMode;
  const cfg = MODES[mode];
  bonusRule = mode === "medium"
    ? BONUS_MODIFIERS[Math.floor(Math.random() * BONUS_MODIFIERS.length)]
    : null;
  elapsedSeconds = 0;
  alertCount = 0;
  previousThreatIds = new Set();
  previousRingStates = [false, false, false, false];
  status = "PLAYING";

  elements.hudMode.textContent = cfg.label;
  elements.hudMode.className = `hud-badge ${mode === "medium" ? "badge-amber" : "badge-cyan"}`;
  elements.checklistMode.textContent = mode.toUpperCase();
  elements.hudPlayer.textContent = playerName;
  elements.passphraseInput.value = "";
  elements.passphraseInput.disabled = false;
  elements.startOverlay.hidden = true;
  elements.menuModal.hidden = true;
  elements.victoryModal.hidden = true;
  elements.howtoModal.hidden = true;

  renderLeaderboard();
  updateUI();
  startTimer();
  elements.passphraseInput.focus();
}

function lockVault() {
  if (status !== "PLAYING") return;
  const analysis = analyzePassphrase(elements.passphraseInput.value, mode, playerName, bonusRule);
  if (!analysis.allLocked) return;

  status = "SEALING";
  window.clearInterval(timerHandle);
  elements.passphraseInput.disabled = true;
  playTone(440, 0.14, "triangle", 0.06);
  updateUI();

  window.setTimeout(() => {
    status = "VICTORY";
    const breakdown = calculateScoreBreakdown(analysis.entropyBits);
    const tier = getRankTier(analysis.entropyBits);
    const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    lastSavedRunId = runId;

    saveLeaderboardRecord({
      id: runId,
      name: playerName,
      score: breakdown.total,
      entropyBits: analysis.entropyBits,
      tier,
      modeLabel: MODES[mode].shortLabel
    });
    renderLeaderboard();
    playVictoryFanfare();

    elements.victoryPlayer.textContent = playerName;
    elements.victoryTier.textContent = tier;
    elements.victoryFact.textContent = TAKEAWAYS[Math.floor(Math.random() * TAKEAWAYS.length)];
    elements.bdEntropy.textContent = `${analysis.entropyBits.toFixed(1)}b • ${analysis.crackTime}`;
    elements.bdBase.textContent = `${breakdown.base} + ${breakdown.entropyBonus}`;
    elements.bdSpeed.textContent = `${breakdown.speedBonus} + ${breakdown.cleanPassBonus}`;
    elements.bdTotal.textContent = `${breakdown.total} (${MODES[mode].multiplier.toFixed(1)}×)`;
    elements.tryNextBtn.textContent = mode === "easy" ? "TRY MEDIUM 1.5X" : "PLAY AGAIN";
    elements.victoryModal.hidden = false;
    elements.tryNextBtn.focus();
  }, 650);
}

function quitToHome() {
  window.clearInterval(timerHandle);
  status = "START";
  elements.passphraseInput.value = "";
  elements.menuModal.hidden = true;
  elements.victoryModal.hidden = true;
  elements.howtoModal.hidden = true;
  elements.startOverlay.hidden = false;
  elements.playerNameInput.focus();
}

function togglePauseMenu(open) {
  if (status === "START" || status === "SEALING" || status === "VICTORY") return;
  if (open) {
    status = "PAUSED";
    window.clearInterval(timerHandle);
    elements.menuModal.hidden = false;
    document.querySelector("#menu-resume-btn").focus();
  } else {
    elements.menuModal.hidden = true;
    status = "PLAYING";
    startTimer();
    elements.passphraseInput.focus();
  }
}

// Ambient background animation
function renderAmbient(ts) {
  const canvas = elements.ambientCanvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const dt = lastAnimTime ? Math.min(0.05, (ts - lastAnimTime) / 1000) : 0.016;
  lastAnimTime = ts;

  ctx.fillStyle = "#060911";
  ctx.fillRect(0, 0, w, h);

  // Faint vertical grid lines every 172px
  ctx.strokeStyle = "rgba(0, 240, 255, 0.045)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 172) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
    ctx.stroke();
  }

  // Sweeping scan line
  scanY = (scanY + 48 * dt) % (h + 80);
  const grad = ctx.createLinearGradient(0, scanY - 80, 0, scanY);
  grad.addColorStop(0, "rgba(0, 240, 255, 0)");
  grad.addColorStop(1, "rgba(0, 240, 255, 0.06)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, scanY - 80, w, 80);

  // Threat radial vignette flash
  if (threatFlashAlpha > 0.01) {
    const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.7);
    vig.addColorStop(0, "rgba(255, 42, 95, 0)");
    vig.addColorStop(1, `rgba(255, 42, 95, ${threatFlashAlpha * 0.45})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = `rgba(255, 42, 95, ${threatFlashAlpha})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    threatFlashAlpha = Math.max(0, threatFlashAlpha - dt * 1.3);
  }

  window.requestAnimationFrame(renderAmbient);
}

// Event wiring
elements.startForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fd = new FormData(elements.startForm);
  const name = String(fd.get("playerName") || "").trim();
  if (!name) {
    elements.playerNameInput.focus();
    return;
  }
  playerName = name;
  const chosenMode = String(fd.get("difficulty") || "easy");
  startRun(Object.hasOwn(MODES, chosenMode) ? chosenMode : "easy");
});

elements.passphraseInput.addEventListener("input", () => {
  playTone(720, 0.025, "sine", 0.018);
  updateUI();
});

elements.passphraseInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    lockVault();
  }
});

elements.toggleVisBtn.addEventListener("click", () => {
  showPassword = !showPassword;
  elements.passphraseInput.type = showPassword ? "text" : "password";
  elements.toggleVisBtn.textContent = showPassword ? "👁" : "🙈";
  elements.passphraseInput.focus();
});

document.querySelector("#clear-btn").addEventListener("click", () => {
  elements.passphraseInput.value = "";
  updateUI();
  elements.passphraseInput.focus();
});

elements.lockBtn.addEventListener("click", lockVault);

elements.muteBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  elements.muteIcon.textContent = sfxEnabled ? "🔊" : "🔇";
  elements.menuSfxBtn.textContent = `SFX: ${sfxEnabled ? "On" : "Off"}`;
});

document.querySelector("#menu-btn").addEventListener("click", () => togglePauseMenu(true));
document.querySelector("#home-btn").addEventListener("click", quitToHome);
document.querySelector("#menu-resume-btn").addEventListener("click", () => togglePauseMenu(false));
document.querySelector("#menu-close-x").addEventListener("click", () => togglePauseMenu(false));
document.querySelector("#menu-retry-btn").addEventListener("click", () => startRun(mode));
document.querySelector("#menu-quit-btn").addEventListener("click", quitToHome);

elements.menuSfxBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  elements.muteIcon.textContent = sfxEnabled ? "🔊" : "🔇";
  elements.menuSfxBtn.textContent = `SFX: ${sfxEnabled ? "On" : "Off"}`;
});

elements.menuAssistBtn.addEventListener("click", () => {
  assistOn = !assistOn;
  elements.menuAssistBtn.textContent = `Assist: ${assistOn ? "On" : "Off"}`;
  updateUI();
});

function openHowTo() {
  elements.howtoModal.hidden = false;
  document.querySelector("#howto-close-btn").focus();
}
function closeHowTo() {
  elements.howtoModal.hidden = true;
}

document.querySelector("#start-howto-btn").addEventListener("click", openHowTo);
document.querySelector("#menu-howto-btn").addEventListener("click", openHowTo);
document.querySelector("#howto-close-btn").addEventListener("click", closeHowTo);
document.querySelector("#howto-close-x").addEventListener("click", closeHowTo);
elements.howtoModal.addEventListener("click", (e) => {
  if (e.target === elements.howtoModal) closeHowTo();
});

document.querySelector("#victory-close-x").addEventListener("click", () => {
  elements.victoryModal.hidden = true;
});
document.querySelector("#next-player-btn").addEventListener("click", () => {
  lastSavedRunId = null;
  quitToHome();
});
elements.tryNextBtn.addEventListener("click", () => {
  startRun(mode === "easy" ? "medium" : "medium");
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!elements.howtoModal.hidden) {
    closeHowTo();
  } else if (status === "PAUSED") {
    togglePauseMenu(false);
  } else if (status === "PLAYING") {
    togglePauseMenu(true);
  }
});

renderLeaderboard();
if (window.requestAnimationFrame) window.requestAnimationFrame(renderAmbient);

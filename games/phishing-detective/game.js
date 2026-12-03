"use strict";

const STORAGE_KEY = "collegeFest.phishingDetective.leaderboard.v1";

const MODES = {
  easy: { id: "easy", label: "EASY 1.0×", short: "Easy", count: 6, seconds: 90, multiplier: 1.0 },
  medium: { id: "medium", label: "MEDIUM 1.5×", short: "Med", count: 8, seconds: 120, multiplier: 1.5 }
};

const SCENARIOS = [
  // ================= EASY MODE POOL (12) =================
  {
    id: "E01",
    difficulty: "easy",
    channel: "DISCORD DM",
    isPhish: true,
    senderName: "Discord Nitro GiftBot",
    senderAddr: "nitro-drop#8821 (unverified bot)",
    timestamp: "1 min ago",
    subject: "You received 3 Months FREE Discord Nitro!",
    replyTo: "claim@disc0rd-nitro-gift.com",
    spf: "FAIL (Unknown sender)",
    domainAge: "3 days old",
    urgency: "HURRY: Gift expires in 10 minutes! Claim before someone else takes it.",
    bodyParts: [
      ["Hey! A friend gifted you ", { text: "3 Months of Discord Nitro", href: "https://disc0rd-nitro-gift.com/free-claim" }, "."],
      ["Click the link and sign in with your Discord password to activate it right now!"]
    ],
    attachments: [],
    redFlagZones: ["sender", "header", "domainAge", "urgency", "link"],
    debrief: "Lookalike Domain (disc0rd with a zero) + fake giveaway urgency. Never enter your password for free Nitro."
  },
  {
    id: "E02",
    difficulty: "easy",
    channel: "EMAIL",
    isPhish: false,
    senderName: "GitHub Security",
    senderAddr: "noreply@github.com",
    timestamp: "4 mins ago",
    subject: "[GitHub] New sign-in from Chrome on Windows",
    replyTo: "noreply@github.com",
    spf: "PASS (SPF + DKIM verified)",
    domainAge: "16+ years",
    urgency: null,
    bodyParts: [
      ["Hi Analyst, a new login to your GitHub account was detected from Chrome on Windows."],
      ["If this was you, no action is needed. If not, review your active sessions at ", { text: "github.com/settings/security", href: "https://github.com/settings/security" }, "."]
    ],
    attachments: [],
    redFlagZones: [],
    debrief: "Authentic GitHub domain (github.com), verified SPF/DKIM, and does not ask for your password or OTP."
  },
  {
    id: "E03",
    difficulty: "easy",
    channel: "EMAIL",
    isPhish: true,
    senderName: "PayPal Support Team",
    senderAddr: "alert@paypa1-support.com",
    timestamp: "6 mins ago",
    subject: "URGENT: Your account is suspended!",
    replyTo: "billing@paypa1-support.com",
    spf: "FAIL (Spoofed brand)",
    domainAge: "5 days old",
    urgency: "FINAL WARNING: Verify within 2 hours or your balance will be permanently locked.",
    bodyParts: [
      ["Dear Customer, we noticed unusual activity on your account."],
      ["Click ", { text: "Verify PayPal Account Now", href: "https://paypa1-support.com/login-verify" }, " and enter your card PIN to unlock."]
    ],
    attachments: [],
    redFlagZones: ["sender", "header", "domainAge", "urgency", "link"],
    debrief: "Typosquatting domain: 'paypa1-support.com' uses the number '1' instead of 'l', plus fake urgency."
  },
  {
    id: "E04",
    difficulty: "easy",
    channel: "EMAIL",
    isPhish: false,
    senderName: "College Fest Helpdesk",
    senderAddr: "fest-desk@collegefest.edu",
    timestamp: "9 mins ago",
    subject: "Updated Tech Fest Coding Arena Schedule",
    replyTo: "fest-desk@collegefest.edu",
    spf: "PASS (SPF + DKIM verified)",
    domainAge: "8 years",
    urgency: null,
    bodyParts: [
      ["Hello students! Round 2 of the Coding & Cyber Fest starts at 2:00 PM in Lab 3."],
      ["Check the room map on the official portal: ", { text: "portal.collegefest.edu/schedule", href: "https://portal.collegefest.edu/schedule" }, "."]
    ],
    attachments: ["Fest_Map.pdf"],
    redFlagZones: [],
    debrief: "Legitimate .edu campus address with matching Reply-To, verified SPF/DKIM, and a safe PDF attachment."
  },
  {
    id: "E05",
    difficulty: "easy",
    channel: "SMS",
    isPhish: true,
    senderName: "BANK-ALERT-SMS",
    senderAddr: "+91-90001-44812",
    timestamp: "11 mins ago",
    subject: "KYC Expired — Account Freeze Notice",
    replyTo: "N/A (Unverified SMS gateway)",
    spf: "FAIL (Personal mobile number)",
    domainAge: "2 days old",
    urgency: "IMMEDIATE ACTION: Your bank account freezes tonight unless KYC is updated!",
    bodyParts: [
      ["Dear user, your KYC is pending. Update immediately at ", { text: "hdfc-kyc-update-alert.in/otp", href: "http://hdfc-kyc-update-alert.in/otp" }, " and submit your 6-digit OTP."]
    ],
    attachments: [],
    redFlagZones: ["sender", "header", "domainAge", "urgency", "link"],
    debrief: "Banks never send KYC links from random mobile numbers or ask for your OTP on an HTTP site."
  },
  {
    id: "E06",
    difficulty: "easy",
    channel: "EMAIL",
    isPhish: false,
    senderName: "Steam Support",
    senderAddr: "noreply@steampowered.com",
    timestamp: "14 mins ago",
    subject: "Thank you for your Steam purchase!",
    replyTo: "noreply@steampowered.com",
    spf: "PASS (SPF + DKIM verified)",
    domainAge: "21 years",
    urgency: null,
    bodyParts: [
      ["Your digital receipt for Hollow Knight (₹480) is ready."],
      ["View your purchase history anytime at ", { text: "store.steampowered.com/account/history", href: "https://store.steampowered.com/account/history" }, "."]
    ],
    attachments: [],
    redFlagZones: [],
    debrief: "Official steampowered.com domain, verified headers, and links directly to the real Steam account history page."
  },
  {
    id: "E07",
    difficulty: "easy",
    channel: "DISCORD DM",
    isPhish: true,
    senderName: "Mod-Rewards",
    senderAddr: "gift_drop#0420",
    timestamp: "17 mins ago",
    subject: "FREE 10,000 V-Bucks / Robux Generator",
    replyTo: "rewards@free-vbucks-claim.xyz",
    spf: "FAIL (Unknown .xyz domain)",
    domainAge: "1 day old",
    urgency: "Only 5 codes left today! Log in fast!",
    bodyParts: [
      ["Bro check this working promo tool: ", { text: "free-vbucks-claim.xyz/login", href: "https://free-vbucks-claim.xyz/login" }],
      ["Just enter your game username and password to receive 10,000 coins!"]
    ],
    attachments: [],
    redFlagZones: ["sender", "domainAge", "urgency", "link"],
    debrief: "Free currency generators asking for your password are always credential-stealing traps."
  },
  {
    id: "E08",
    difficulty: "easy",
    channel: "EMAIL",
    isPhish: false,
    senderName: "Google Classroom",
    senderAddr: "no-reply@classroom.google.com",
    timestamp: "21 mins ago",
    subject: "New assignment: Computer Science Worksheet 4",
    replyTo: "no-reply@classroom.google.com",
    spf: "PASS (SPF + DKIM verified)",
    domainAge: "26 years",
    urgency: null,
    bodyParts: [
      ["Ms. Sharma posted a new assignment in Grade 10 CS: 'Binary & Logic Gates'."],
      ["Open it directly on ", { text: "classroom.google.com", href: "https://classroom.google.com" }, "."]
    ],
    attachments: [],
    redFlagZones: [],
    debrief: "Authentic google.com subdomain, matching Reply-To, and verified Google DKIM signature."
  },
  {
    id: "E09",
    difficulty: "easy",
    channel: "EMAIL",
    isPhish: true,
    senderName: "Netflix Billing",
    senderAddr: "billing@netflix-billing-verify.net",
    timestamp: "25 mins ago",
    subject: "Payment Failed — Membership Paused",
    replyTo: "collect@netflix-billing-verify.net",
    spf: "FAIL (Unverified sender)",
    domainAge: "4 days old",
    urgency: "Update your payment details within 30 minutes to avoid cancellation.",
    bodyParts: [
      ["We couldn't process your monthly bill."],
      ["Please re-enter your credit card & CVV at ", { text: "My Netflix Billing", href: "https://netflix-billing-verify.net/card-update" }, "."]
    ],
    attachments: [],
    redFlagZones: ["sender", "header", "domainAge", "urgency", "link"],
    debrief: "Real Netflix emails come from netflix.com, never 'netflix-billing-verify.net'."
  },
  {
    id: "E10",
    difficulty: "easy",
    channel: "SMS",
    isPhish: true,
    senderName: "LUCKY-DRAW",
    senderAddr: "+44-7700-900412",
    timestamp: "29 mins ago",
    subject: "CONGRATS! You won an iPhone 16 Pro!",
    replyTo: "N/A (Foreign SMS relay)",
    spf: "FAIL (Unverified)",
    domainAge: "1 day old",
    urgency: "Pay ₹99 shipping fee in 15 mins to claim your prize!",
    bodyParts: [
      ["You were randomly selected! Claim here: ", { text: "claim-iphone16-fest.top", href: "http://claim-iphone16-fest.top/pay" }, " using your UPI PIN."]
    ],
    attachments: [],
    redFlagZones: ["sender", "domainAge", "urgency", "link"],
    debrief: "Fake prize scams use impossible luck + small fee/UPI PIN requests on shady .top links."
  },
  {
    id: "E11",
    difficulty: "easy",
    channel: "EMAIL",
    isPhish: false,
    senderName: "Spotify",
    senderAddr: "no-reply@spotify.com",
    timestamp: "33 mins ago",
    subject: "Did you just log in from a new phone?",
    replyTo: "no-reply@spotify.com",
    spf: "PASS (SPF + DKIM verified)",
    domainAge: "18 years",
    urgency: null,
    bodyParts: [
      ["We noticed a new login to your Spotify account from an Android device."],
      ["If this wasn't you, reset your password via ", { text: "accounts.spotify.com/recover", href: "https://accounts.spotify.com/recover" }, "."]
    ],
    attachments: [],
    redFlagZones: [],
    debrief: "Legitimate spotify.com sender and destination URL with valid authentication."
  },
  {
    id: "E12",
    difficulty: "easy",
    channel: "WEB PORTAL",
    isPhish: false,
    senderName: "School IT Helpdesk",
    senderAddr: "helpdesk@oakridge-school.edu",
    timestamp: "40 mins ago",
    subject: "Reminder: Lab Wi-Fi password rotation Friday",
    replyTo: "helpdesk@oakridge-school.edu",
    spf: "PASS (Internal portal verified)",
    domainAge: "12 years",
    urgency: null,
    bodyParts: [
      ["All student lab accounts will rotate passwords this Friday during homeroom."],
      ["Please visit the IT room or ", { text: "it.oakridge-school.edu", href: "https://it.oakridge-school.edu/guide" }, " — never share your password with anyone."]
    ],
    attachments: [],
    redFlagZones: [],
    debrief: "Official school domain, zero credential harvesting, and explicitly reminds students never to share passwords."
  },

  // ================= MEDIUM MODE POOL (12) =================
  {
    id: "M01",
    difficulty: "medium",
    channel: "WEB PORTAL",
    isPhish: true,
    senderName: "Microsoft 365 Security",
    senderAddr: "security@microsoft-alerts.com",
    timestamp: "2 mins ago",
    subject: "Action Required: Re-authenticate Campus SSO Session",
    replyTo: "helpdesk@micros0ft-auth.org",
    spf: "FAIL (DMARC mismatch)",
    domainAge: "6 days old",
    urgency: "Session expires in 15 minutes — unverified accounts will lose OneDrive access.",
    bodyParts: [
      ["Your campus Microsoft 365 session token has expired."],
      ["Sign in immediately at ", { text: "login.microsoft.com/campus-sso", href: "https://login.microsoft.com.verify-account.net/auth" }, " to keep your files synced."]
    ],
    attachments: [],
    redFlagZones: ["sender", "header", "auth", "domainAge", "urgency", "link"],
    debrief: "Subdomain Spoofing: 'login.microsoft.com.verify-account.net' actually goes to verify-account.net, not microsoft.com!"
  },
  {
    id: "M02",
    difficulty: "medium",
    channel: "EMAIL",
    isPhish: false,
    senderName: "GitHub Notifications",
    senderAddr: "notifications@github.com",
    timestamp: "5 mins ago",
    subject: "[college-fest/hackathon] You were added as a collaborator",
    replyTo: "noreply@github.com",
    spf: "PASS (SPF + DKIM verified)",
    domainAge: "16+ years",
    urgency: null,
    bodyParts: [
      ["@mentor-raj invited you to collaborate on college-fest/hackathon."],
      ["Accept or decline the invite on ", { text: "github.com/college-fest/hackathon", href: "https://github.com/college-fest/hackathon/invitations" }, "."]
    ],
    attachments: [],
    redFlagZones: [],
    debrief: "Real github.com domain, valid SPF/DKIM PASS, and the URL points straight to github.com."
  },
  {
    id: "M03",
    difficulty: "medium",
    channel: "EMAIL",
    isPhish: true,
    senderName: "Campus Vendor Accounts",
    senderAddr: "accounts@vendor-billing-desk.com",
    timestamp: "8 mins ago",
    subject: "Overdue Sponsorship Invoice #4082",
    replyTo: "dropper99@mail-fast.ru",
    spf: "FAIL (Reply-To domain mismatch)",
    domainAge: "2 days old",
    urgency: "URGENT: Open the attached invoice before 4:00 PM to avoid late penalties.",
    bodyParts: [
      ["Please review the attached sponsorship invoice for the College Tech Fest and confirm payment."],
      ["Reply to this email once processed."]
    ],
    attachments: ["Invoice_2026.pdf.exe"],
    redFlagZones: ["header", "auth", "domainAge", "urgency", "attachment"],
    debrief: "Malware Attachment: 'Invoice_2026.pdf.exe' uses a double extension (.pdf.exe) to disguise an executable program, plus a mismatched .ru Reply-To!"
  },
  {
    id: "M04",
    difficulty: "medium",
    channel: "EMAIL",
    isPhish: false,
    senderName: "Campus Events Office",
    senderAddr: "events@campus.edu",
    timestamp: "11 mins ago",
    subject: "Volunteer Shift Roster & Floor Map",
    replyTo: "events@campus.edu",
    spf: "PASS (SPF + DKIM verified)",
    domainAge: "14 years",
    urgency: null,
    bodyParts: [
      ["Thanks for volunteering at the AI & Cyber Expo! Attached is the final schedule PDF."],
      ["Questions? Check ", { text: "campus.edu/expo", href: "https://campus.edu/expo" }, "."]
    ],
    attachments: ["Fest_Schedule_2026.pdf"],
    redFlagZones: [],
    debrief: "Verified .edu sender, matching Reply-To, clean single .pdf attachment, and official campus.edu link."
  },
  {
    id: "M05",
    difficulty: "medium",
    channel: "EMAIL",
    isPhish: true,
    senderName: "Apple Account Security",
    senderAddr: "support@id-verify-apple.co",
    timestamp: "14 mins ago",
    subject: "Your Apple ID was locked for suspicious purchase",
    replyTo: "unlock@id-verify-apple.co",
    spf: "FAIL (Unverified .co domain)",
    domainAge: "3 days old",
    urgency: "Verify within 60 minutes or your iCloud backup will be erased!",
    bodyParts: [
      ["Someone tried to buy a MacBook using your Apple ID."],
      ["Cancel this charge immediately at ", { text: "apple.com/id-unlock", href: "https://appIe-security.com/unlock" }, "."]
    ],
    attachments: [],
    redFlagZones: ["sender", "header", "auth", "domainAge", "urgency", "link"],
    debrief: "Homograph / Lookalike Spoof: The link uses 'appIe-security.com' (capital 'I' instead of 'l') and threatens fake iCloud deletion."
  },
  {
    id: "M06",
    difficulty: "medium",
    channel: "SMS",
    isPhish: false,
    senderName: "SBI-ALERTS",
    senderAddr: "VK-SBIUPI (Verified Bank Header)",
    timestamp: "18 mins ago",
    subject: "UPI Debit Confirmation",
    replyTo: "alerts@sbi.co.in",
    spf: "PASS (Registered bank sender ID)",
    domainAge: "22 years",
    urgency: null,
    bodyParts: [
      ["Dear Customer, ₹150.00 debited via UPI Ref 431920118 to Campus Canteen."],
      ["If unauthorized, call official helpline 1800-1234 or visit ", { text: "sbi.co.in", href: "https://sbi.co.in" }, ". Never share OTP."]
    ],
    attachments: [],
    redFlagZones: [],
    debrief: "Legitimate info-only bank alert: verified header, official sbi.co.in domain, and does NOT ask for OTP or PIN."
  },
  {
    id: "M07",
    difficulty: "medium",
    channel: "EMAIL",
    isPhish: true,
    senderName: "Principal's Office",
    senderAddr: "principal.office@campus-drive-share.com",
    timestamp: "22 mins ago",
    subject: "Confidential: 2026 Merit Scholarship Winners List",
    replyTo: "admin@campus-drive-share.com",
    spf: "FAIL (External lookalike domain)",
    domainAge: "5 days old",
    urgency: "Enable Editing & Macros when opening to view your scholarship status.",
    bodyParts: [
      ["Congratulations! Review the attached spreadsheet to confirm if your name is on the scholarship list."],
      ["Open the file on a Windows PC and click 'Enable Content'."]
    ],
    attachments: ["Scholarship_List.xlsm"],
    redFlagZones: ["sender", "auth", "domainAge", "urgency", "attachment"],
    debrief: "Macro Malware Lure: '.xlsm' is a macro-enabled spreadsheet from a fake external domain asking you to 'Enable Content'."
  },
  {
    id: "M08",
    difficulty: "medium",
    channel: "DISCORD DM",
    isPhish: true,
    senderName: "MEE6 Security Bot",
    senderAddr: "Mee6-Verify#0000",
    timestamp: "25 mins ago",
    subject: "Server Anti-Raid Verification Required",
    replyTo: "auth@discord-oauth-check.com",
    spf: "FAIL (Fake bot domain)",
    domainAge: "2 days old",
    urgency: "Complete OAuth check in 5 minutes or you will be auto-kicked from the server.",
    bodyParts: [
      ["This server enabled anti-raid protection."],
      ["Authorize your account here: ", { text: "discord.com/oauth2/verify", href: "https://discord-oauth-check.com/authorize" }, "."]
    ],
    attachments: [],
    redFlagZones: ["sender", "header", "domainAge", "urgency", "link"],
    debrief: "Deceptive Link Text: The text says 'discord.com/oauth2/verify' but actually points to 'discord-oauth-check.com'."
  },
  {
    id: "M09",
    difficulty: "medium",
    channel: "EMAIL",
    isPhish: false,
    senderName: "Discord Trust & Safety",
    senderAddr: "noreply@discord.com",
    timestamp: "29 mins ago",
    subject: "Two-Factor Authentication Enabled",
    replyTo: "noreply@discord.com",
    spf: "PASS (SPF + DKIM verified)",
    domainAge: "11 years",
    urgency: null,
    bodyParts: [
      ["You just enabled app-based 2FA on your Discord account. Keep your backup codes safe offline."],
      ["Learn more at ", { text: "discord.com/safety", href: "https://discord.com/safety" }, "."]
    ],
    attachments: [],
    redFlagZones: [],
    debrief: "Genuine discord.com confirmation email with verified SPF/DKIM and safe discord.com link."
  },
  {
    id: "M10",
    difficulty: "medium",
    channel: "WEB PORTAL",
    isPhish: true,
    senderName: "Google Drive Share",
    senderAddr: "drive-share@cloud-relay.biz",
    timestamp: "32 mins ago",
    subject: "Shared with you: Final_Exam_Answers_2026",
    replyTo: "bounce@cloud-relay.biz",
    spf: "FAIL (Unverified .biz relay)",
    domainAge: "4 days old",
    urgency: "Link will be deleted by admin in 20 minutes!",
    bodyParts: [
      ["A classmate shared 'Final_Exam_Answers_2026' with you."],
      ["Preview document: ", { text: "docs.google.com/document/view", href: "https://docs.google.com.file-preview.co/signin" }, "."]
    ],
    attachments: [],
    redFlagZones: ["sender", "header", "auth", "domainAge", "urgency", "link"],
    debrief: "Curiosity Bait + Subdomain Spoof: 'docs.google.com.file-preview.co' goes to file-preview.co, not Google Docs!"
  },
  {
    id: "M11",
    difficulty: "medium",
    channel: "EMAIL",
    isPhish: false,
    senderName: "Campus Coding Club",
    senderAddr: "newsletter@codingclub.edu",
    timestamp: "36 mins ago",
    subject: "Weekly Python & Web Dev Cheat Sheet",
    replyTo: "newsletter@codingclub.edu",
    spf: "PASS (SPF + DKIM verified)",
    domainAge: "7 years",
    urgency: null,
    bodyParts: [
      ["Here are this week's practice problems and starter templates from our workshop."],
      ["Browse archive: ", { text: "codingclub.edu/resources", href: "https://codingclub.edu/resources" }, "."]
    ],
    attachments: ["Club_Notes.pdf"],
    redFlagZones: [],
    debrief: "Verified .edu sender, matching Reply-To, safe .pdf notes, and clean codingclub.edu link."
  },
  {
    id: "M12",
    difficulty: "medium",
    channel: "WEB PORTAL",
    isPhish: true,
    senderName: "Student Fee Refund Desk",
    senderAddr: "refunds@ugc-refund-claim.org",
    timestamp: "41 mins ago",
    subject: "Pending Exam Fee Refund: ₹2,400",
    replyTo: "payouts@ugc-refund-claim.org",
    spf: "FAIL (DMARC fail)",
    domainAge: "4 days old",
    urgency: "Claim before midnight today or refund expires permanently.",
    bodyParts: [
      ["Your exam fee refund of ₹2,400 is approved."],
      ["Enter your debit card number, expiry, and ATM PIN on ", { text: "portal.ugc-refund-claim.org", href: "https://portal.ugc-refund-claim.org/refund" }, " to receive funds."]
    ],
    attachments: [],
    redFlagZones: ["sender", "auth", "domainAge", "urgency", "link"],
    debrief: "No real refund portal ever asks for your ATM PIN or card details on a 4-day-old domain."
  }
];

const ZONE_LABELS = {
  sender: "Spoofed Sender",
  header: "Mismatched Header",
  auth: "SPF/DKIM Fail",
  domainAge: "New Domain",
  urgency: "Fake Urgency",
  link: "Malicious URL",
  attachment: "Dangerous File"
};

const elements = {
  radarCanvas: document.querySelector("#radar-canvas"),
  setupOverlay: document.querySelector("#setup-overlay"),
  setupForm: document.querySelector("#setup-form"),
  handleInput: document.querySelector("#player-handle"),
  socShell: document.querySelector("#soc-shell"),
  hudHandle: document.querySelector("#hud-handle"),
  hudMode: document.querySelector("#hud-mode"),
  hudTimer: document.querySelector("#hud-timer"),
  hudStreak: document.querySelector("#hud-streak"),
  hudScore: document.querySelector("#hud-score"),
  muteBtn: document.querySelector("#mute-btn"),
  lbToggleBtn: document.querySelector("#lb-toggle-btn"),
  lbDrawer: document.querySelector("#lb-drawer"),
  lbList: document.querySelector("#lb-list"),
  debriefBanner: document.querySelector("#debrief-banner"),
  queueProgress: document.querySelector("#queue-progress"),
  ticketList: document.querySelector("#ticket-list"),
  inspectorPanel: document.querySelector(".inspector-panel"),
  msgTicketId: document.querySelector("#msg-ticket-id"),
  msgChannel: document.querySelector("#msg-channel"),
  xrayBtn: document.querySelector("#xray-btn"),
  scannerHint: document.querySelector("#scanner-hint"),
  msgSenderName: document.querySelector("#msg-sender-name"),
  msgSenderAddr: document.querySelector("#msg-sender-addr"),
  msgTimestamp: document.querySelector("#msg-timestamp"),
  msgSubject: document.querySelector("#msg-subject"),
  rawHeaders: document.querySelector("#raw-headers"),
  hdrReplyto: document.querySelector("#hdr-replyto"),
  hdrSpf: document.querySelector("#hdr-spf"),
  hdrAge: document.querySelector("#hdr-age"),
  msgUrgencyWrap: document.querySelector("#msg-urgency-wrap"),
  msgUrgency: document.querySelector("#msg-urgency"),
  msgBody: document.querySelector("#msg-body"),
  msgAttachmentsWrap: document.querySelector("#msg-attachments-wrap"),
  msgAttachments: document.querySelector("#msg-attachments"),
  taggedBar: document.querySelector("#tagged-bar"),
  taggedChips: document.querySelector("#tagged-chips"),
  btnSafe: document.querySelector("#btn-safe"),
  btnPhish: document.querySelector("#btn-phish"),
  actionWarning: document.querySelector("#action-warning"),
  urlTooltip: document.querySelector("#url-tooltip"),
  reportModal: document.querySelector("#report-modal"),
  reportHandle: document.querySelector("#report-handle"),
  reportTier: document.querySelector("#report-tier"),
  repScore: document.querySelector("#rep-score"),
  repAccuracy: document.querySelector("#rep-accuracy"),
  repStreak: document.querySelector("#rep-streak"),
  repRank: document.querySelector("#rep-rank"),
  missedList: document.querySelector("#missed-list")
};

let playerHandle = "";
let mode = "easy";
let tickets = [];
let activeIndex = 0;
let rawPoints = 0;
let streak = 0;
let maxStreak = 0;
let correctCount = 0;
let secondsRemaining = 90;
let timerDeadline = 0;
let timerHandle = null;
let debriefTimeout = null;
let shiftFinished = false;
let sfxEnabled = true;
let audioCtx = null;

// Radar animation state
let radarSweepY = 0;
let lastRadarTs = 0;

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

function playVerifiedSfx() {
  playTone(640, 0.09, "triangle", 0.055);
  window.setTimeout(() => playTone(920, 0.12, "sine", 0.055), 60);
}

function playBreachSfx() {
  playTone(170, 0.2, "sawtooth", 0.06);
}

function playShiftCompleteSfx() {
  [523, 659, 784, 1046].forEach((f, i) => {
    window.setTimeout(() => playTone(f, 0.18, "triangle", 0.055), i * 75);
  });
}

function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function streakMultiplier(curStreak = streak) {
  if (curStreak >= 5) return 1.5;
  if (curStreak >= 3) return 1.25;
  return 1;
}

function currentLiveScore(includeTimeBonus = false) {
  const timeBonus = includeTimeBonus ? secondsRemaining * 5 : 0;
  return Math.max(0, Math.round((rawPoints + timeBonus) * MODES[mode].multiplier));
}

function getSocTier(accuracyPct, isMedium) {
  if (accuracyPct === 100 && isMedium) return "Zero-Day Sentinel";
  if (accuracyPct >= 85) return "Threat Hunter";
  if (accuracyPct >= 65) return "SOC Analyst";
  return "Junior Responder";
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
  list.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy || a.handle.localeCompare(b.handle));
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
    .sort((a, b) => b.score - a.score || b.accuracy - a.accuracy || a.handle.localeCompare(b.handle))
    .slice(0, 10);
  elements.lbList.replaceChildren();
  if (!records.length) {
    const empty = document.createElement("li");
    empty.className = "lb-empty-row";
    empty.textContent = "No shifts recorded yet. Finish triage to claim #1!";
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
    const acc = document.createElement("span");
    acc.textContent = `${rec.accuracy}% acc`;
    right.append(score, acc);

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

function updateHud() {
  elements.hudTimer.textContent = formatTime(secondsRemaining);
  elements.hudTimer.classList.toggle("warning", secondsRemaining <= 30 && secondsRemaining > 15);
  elements.hudTimer.classList.toggle("critical", secondsRemaining <= 15);
  const mult = streakMultiplier();
  elements.hudStreak.textContent = `${mult}× (${streak})`;
  elements.hudScore.textContent = String(currentLiveScore(false)).padStart(4, "0");
  const resolved = tickets.filter((t) => t.status !== "PENDING").length;
  elements.queueProgress.textContent = `${resolved} / ${tickets.length}`;
}

function renderQueue() {
  elements.ticketList.replaceChildren();
  tickets.forEach((ticket, index) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ticket-btn";
    if (index === activeIndex) btn.classList.add("active");
    if (ticket.status === "VERIFIED") btn.classList.add("verified");
    if (ticket.status === "BREACHED") btn.classList.add("breached");

    const top = document.createElement("div");
    top.className = "ticket-top";
    const idSpan = document.createElement("span");
    idSpan.className = "ticket-id";
    idSpan.textContent = ticket.code;
    const statusSpan = document.createElement("span");
    statusSpan.className = `ticket-status status-${ticket.status.toLowerCase()}`;
    statusSpan.textContent = ticket.status;
    top.append(idSpan, statusSpan);

    const chan = document.createElement("div");
    chan.className = "ticket-channel";
    chan.textContent = `${ticket.scenario.channel} • ${ticket.scenario.senderName}`;

    const subj = document.createElement("div");
    subj.className = "ticket-preview";
    subj.textContent = ticket.scenario.subject;

    btn.append(top, chan, subj);
    btn.addEventListener("click", () => {
      activeIndex = index;
      playTone(520, 0.04, "sine", 0.025);
      renderQueue();
      renderInspector();
    });
    li.append(btn);
    elements.ticketList.append(li);
  });
}

function toggleZoneTag(zoneKey) {
  const ticket = tickets[activeIndex];
  if (!ticket || ticket.status !== "PENDING" || shiftFinished) return;
  if (mode !== "medium") return;
  if (ticket.taggedZones.has(zoneKey)) {
    ticket.taggedZones.delete(zoneKey);
  } else {
    ticket.taggedZones.add(zoneKey);
  }
  playTone(760, 0.045, "sine", 0.03);
  elements.actionWarning.hidden = true;
  renderInspector();
}

function applyZoneState(el, zoneKey, ticket) {
  el.classList.toggle("is-tagged", ticket.taggedZones.has(zoneKey));
  el.onclick = (event) => {
    if (mode === "medium" && ticket.status === "PENDING") {
      event.preventDefault();
      toggleZoneTag(zoneKey);
    }
  };
}

function showTooltip(text, x, y) {
  elements.urlTooltip.textContent = `Destination: ${text}`;
  elements.urlTooltip.hidden = false;
  const maxX = Math.max(12, window.innerWidth - 430);
  elements.urlTooltip.style.left = `${Math.min(x + 12, maxX)}px`;
  elements.urlTooltip.style.top = `${Math.max(12, y - 38)}px`;
}

function hideTooltip() {
  elements.urlTooltip.hidden = true;
}

function renderInspector() {
  const ticket = tickets[activeIndex];
  if (!ticket) return;
  const sc = ticket.scenario;
  const isMedium = mode === "medium";
  const isPending = ticket.status === "PENDING";

  elements.inspectorPanel.classList.toggle("scanner-mode", isMedium && isPending);
  elements.scannerHint.hidden = !(isMedium && isPending);
  elements.actionWarning.hidden = true;
  hideTooltip();

  elements.msgTicketId.textContent = ticket.code;
  elements.msgChannel.textContent = sc.channel;
  elements.msgSenderName.textContent = sc.senderName;
  elements.msgSenderAddr.textContent = `<${sc.senderAddr}>`;
  elements.msgTimestamp.textContent = sc.timestamp;
  elements.msgSubject.textContent = sc.subject;

  // X-Ray Headers
  elements.rawHeaders.hidden = !ticket.xrayOpen;
  elements.xrayBtn.classList.toggle("active", ticket.xrayOpen);
  elements.xrayBtn.setAttribute("aria-pressed", String(ticket.xrayOpen));
  elements.hdrReplyto.textContent = sc.replyTo;
  elements.hdrSpf.textContent = sc.spf;
  elements.hdrAge.textContent = sc.domainAge;

  applyZoneState(elements.msgSenderAddr, "sender", ticket);
  applyZoneState(elements.hdrReplyto, "header", ticket);
  applyZoneState(elements.hdrSpf, "auth", ticket);
  applyZoneState(elements.hdrAge, "domainAge", ticket);

  if (sc.urgency) {
    elements.msgUrgencyWrap.hidden = false;
    elements.msgUrgency.textContent = sc.urgency;
    applyZoneState(elements.msgUrgency, "urgency", ticket);
  } else {
    elements.msgUrgencyWrap.hidden = true;
  }

  // Body with interactive hover-links
  elements.msgBody.replaceChildren();
  sc.bodyParts.forEach((parts) => {
    const p = document.createElement("p");
    parts.forEach((part) => {
      if (typeof part === "string") {
        p.append(document.createTextNode(part));
      } else {
        const link = document.createElement("a");
        link.href = "#";
        link.className = "phish-link forensic-zone";
        link.dataset.zone = "link";
        link.textContent = part.text;
        link.addEventListener("mouseenter", (e) => showTooltip(part.href, e.clientX, e.clientY));
        link.addEventListener("mousemove", (e) => showTooltip(part.href, e.clientX, e.clientY));
        link.addEventListener("mouseleave", hideTooltip);
        link.addEventListener("focus", (e) => {
          const rect = e.target.getBoundingClientRect();
          showTooltip(part.href, rect.left, rect.top);
        });
        link.addEventListener("blur", hideTooltip);
        link.addEventListener("click", (e) => {
          e.preventDefault();
          if (isMedium && isPending) toggleZoneTag("link");
        });
        link.classList.toggle("is-tagged", ticket.taggedZones.has("link"));
        p.append(link);
      }
    });
    elements.msgBody.append(p);
  });

  // Attachments
  if (sc.attachments.length) {
    elements.msgAttachmentsWrap.hidden = false;
    elements.msgAttachments.replaceChildren();
    sc.attachments.forEach((file) => {
      const chip = document.createElement("span");
      chip.className = "attach-chip forensic-zone";
      chip.dataset.zone = "attachment";
      chip.textContent = `📎 ${file}`;
      applyZoneState(chip, "attachment", ticket);
      elements.msgAttachments.append(chip);
    });
  } else {
    elements.msgAttachmentsWrap.hidden = true;
    elements.msgAttachments.replaceChildren();
  }

  // Tagged evidence summary
  if (ticket.taggedZones.size > 0) {
    elements.taggedBar.hidden = false;
    elements.taggedChips.replaceChildren();
    for (const z of ticket.taggedZones) {
      const tag = document.createElement("span");
      tag.className = "tagged-chip";
      tag.textContent = ZONE_LABELS[z] || z;
      elements.taggedChips.append(tag);
    }
  } else {
    elements.taggedBar.hidden = true;
    elements.taggedChips.replaceChildren();
  }

  elements.btnSafe.disabled = !isPending || shiftFinished;
  elements.btnPhish.disabled = !isPending || shiftFinished;
}

function showMicroDebrief(caught, text) {
  window.clearTimeout(debriefTimeout);
  elements.debriefBanner.hidden = false;
  elements.debriefBanner.className = `debrief-banner ${caught ? "is-caught" : "is-breach"}`;
  elements.debriefBanner.textContent = text;
  debriefTimeout = window.setTimeout(() => {
    elements.debriefBanner.hidden = true;
  }, 2500);
}

function classifyActiveTicket(claimPhish) {
  if (shiftFinished) return;
  const ticket = tickets[activeIndex];
  if (!ticket || ticket.status !== "PENDING") return;

  // Medium Mode requires tagging at least 1 forensic red-flag before quarantining
  if (mode === "medium" && claimPhish && ticket.taggedZones.size === 0) {
    elements.actionWarning.hidden = false;
    elements.actionWarning.textContent = "Forensic Scanner: Click at least 1 suspicious element (sender, header, link, urgency, or attachment) before quarantining!";
    playTone(220, 0.08, "square", 0.03);
    return;
  }

  const sc = ticket.scenario;
  const isCorrect = claimPhish === sc.isPhish;
  ticket.userChoice = claimPhish ? "PHISH" : "SAFE";
  ticket.correct = isCorrect;
  ticket.status = isCorrect ? "VERIFIED" : "BREACHED";

  if (isCorrect) {
    correctCount += 1;
    streak += 1;
    maxStreak = Math.max(maxStreak, streak);

    let earned = 150;
    const hitRealRedFlag = sc.isPhish && [...ticket.taggedZones].some((z) => sc.redFlagZones.includes(z));
    const headerRedFlagChecked = sc.isPhish && ticket.xrayOpen && sc.redFlagZones.some((z) => z === "header" || z === "auth" || z === "domainAge");
    const safeXrayVerified = !sc.isPhish && ticket.xrayOpen;
    let forensicBonus = 0;
    if ((mode === "medium" && hitRealRedFlag) || headerRedFlagChecked || safeXrayVerified) {
      forensicBonus = 50;
    }

    const mult = streakMultiplier(streak);
    const totalTicketPts = Math.round((earned + forensicBonus) * mult);
    rawPoints += totalTicketPts;

    playVerifiedSfx();
    const prefix = sc.isPhish ? "[CAUGHT]" : "[VERIFIED]";
    const bonusNote = forensicBonus ? ` (+${forensicBonus} Forensic)` : "";
    showMicroDebrief(true, `${prefix} +${Math.round(totalTicketPts * MODES[mode].multiplier)} pts${bonusNote} — ${sc.debrief}`);
  } else {
    streak = 0;
    rawPoints = Math.max(0, rawPoints - 75);
    playBreachSfx();
    const prefix = sc.isPhish ? "[BREACH]" : "[FALSE POSITIVE]";
    showMicroDebrief(false, `${prefix} −${Math.round(75 * MODES[mode].multiplier)} pts — ${sc.debrief}`);
  }

  updateHud();
  renderQueue();

  const nextPending = tickets.findIndex((t) => t.status === "PENDING");
  if (nextPending === -1) {
    finishShift(true);
  } else {
    activeIndex = nextPending;
    renderQueue();
    renderInspector();
  }
}

function finishShift(completedAll) {
  if (shiftFinished) return;
  shiftFinished = true;
  window.clearInterval(timerHandle);
  hideTooltip();

  const resolvedCount = tickets.filter((t) => t.status !== "PENDING").length;
  const accuracy = tickets.length ? Math.round((correctCount / tickets.length) * 100) : 0;
  const finalScore = currentLiveScore(completedAll);
  const tier = getSocTier(accuracy, mode === "medium");
  const rank = saveLeaderboard({
    handle: playerHandle,
    score: finalScore,
    accuracy,
    tier,
    mode: MODES[mode].short
  });

  renderLeaderboard();
  playShiftCompleteSfx();

  document.querySelector("#report-title").firstChild.textContent = completedAll ? "Shift Complete," : "Shift Time Expired,";
  elements.reportHandle.textContent = playerHandle;
  elements.reportTier.textContent = tier;
  elements.repScore.textContent = String(finalScore);
  elements.repAccuracy.textContent = `${accuracy}%`;
  elements.repStreak.textContent = String(maxStreak);
  elements.repRank.textContent = `#${rank}`;

  const missed = tickets.filter((t) => t.status !== "VERIFIED");
  elements.missedList.replaceChildren();
  if (!missed.length && resolvedCount === tickets.length) {
    const clean = document.createElement("div");
    clean.className = "clean-sweep";
    clean.textContent = "Zero misses — 100% clean SOC triage across all incoming threats!";
    elements.missedList.append(clean);
  } else {
    missed.forEach((t) => {
      const item = document.createElement("div");
      item.className = "missed-item";
      const label = document.createElement("strong");
      label.textContent = `${t.code} (${t.scenario.channel} · ${t.scenario.isPhish ? "PHISHING" : "SAFE"}): `;
      const desc = document.createTextNode(`${t.scenario.subject} — ${t.scenario.debrief}`);
      item.append(label, desc);
      elements.missedList.append(item);
    });
  }

  elements.reportModal.hidden = false;
  document.querySelector("#next-analyst-btn").focus();
}

function updateTimer() {
  secondsRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
  updateHud();
  if (secondsRemaining <= 0 && !shiftFinished) {
    finishShift(false);
  }
}

function startShift(event) {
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

  const pool = SCENARIOS.filter((s) => s.difficulty === mode);
  const picked = shuffle(pool).slice(0, cfg.count);
  tickets = picked.map((scenario, idx) => ({
    code: `MSG-${String(idx + 1).padStart(2, "0")}`,
    scenario,
    status: "PENDING",
    xrayOpen: false,
    taggedZones: new Set(),
    correct: null
  }));

  activeIndex = 0;
  rawPoints = 0;
  streak = 0;
  maxStreak = 0;
  correctCount = 0;
  secondsRemaining = cfg.seconds;
  timerDeadline = Date.now() + cfg.seconds * 1000;
  shiftFinished = false;

  elements.hudHandle.textContent = playerHandle;
  elements.hudMode.textContent = cfg.label;
  elements.hudMode.className = `mode-pill ${mode === "medium" ? "amber-pill" : "cyan-pill"}`;
  elements.debriefBanner.hidden = true;
  elements.setupOverlay.hidden = true;
  elements.reportModal.hidden = true;
  elements.socShell.hidden = false;

  setLeaderboardOpen(true);
  renderQueue();
  renderInspector();
  updateHud();

  playTone(540, 0.08, "sine", 0.04);
  window.clearInterval(timerHandle);
  timerHandle = window.setInterval(updateTimer, 200);
}

function returnToSetup() {
  window.clearInterval(timerHandle);
  window.clearTimeout(debriefTimeout);
  hideTooltip();
  shiftFinished = false;
  elements.reportModal.hidden = true;
  elements.socShell.hidden = true;
  elements.setupOverlay.hidden = false;
  elements.handleInput.value = "";
  elements.handleInput.focus();
}

function renderRadar(ts) {
  const canvas = elements.radarCanvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const dt = lastRadarTs ? Math.min(0.05, (ts - lastRadarTs) / 1000) : 0.016;
  lastRadarTs = ts;

  ctx.fillStyle = "#060911";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(0, 240, 255, 0.04)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 140) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 140) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
    ctx.stroke();
  }

  radarSweepY = (radarSweepY + 52 * dt) % (h + 70);
  const grad = ctx.createLinearGradient(0, radarSweepY - 70, 0, radarSweepY);
  grad.addColorStop(0, "rgba(0, 240, 255, 0)");
  grad.addColorStop(1, "rgba(0, 240, 255, 0.055)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, radarSweepY - 70, w, 70);

  window.requestAnimationFrame(renderRadar);
}

// Event listeners
elements.setupForm.addEventListener("submit", startShift);
elements.xrayBtn.addEventListener("click", () => {
  const ticket = tickets[activeIndex];
  if (!ticket || shiftFinished) return;
  ticket.xrayOpen = !ticket.xrayOpen;
  playTone(840, 0.05, "sine", 0.03);
  renderInspector();
});
elements.btnSafe.addEventListener("click", () => classifyActiveTicket(false));
elements.btnPhish.addEventListener("click", () => classifyActiveTicket(true));
elements.muteBtn.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  elements.muteBtn.textContent = sfxEnabled ? "🔊" : "🔇";
});
elements.lbToggleBtn.addEventListener("click", () => setLeaderboardOpen(elements.lbDrawer.hidden));
document.querySelector("#lb-close-btn").addEventListener("click", () => setLeaderboardOpen(false));
document.querySelector("#home-btn").addEventListener("click", returnToSetup);
document.querySelector("#report-close-x").addEventListener("click", () => {
  elements.reportModal.hidden = true;
});
document.querySelector("#next-analyst-btn").addEventListener("click", returnToSetup);

if (window.requestAnimationFrame) window.requestAnimationFrame(renderRadar);

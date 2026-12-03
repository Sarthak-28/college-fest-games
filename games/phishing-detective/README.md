# Phishing Detective — Threat Inbox Arena

An offline-ready SOC (Security Operations Center) threat-hunting game for Grades
8–12. Built with HTML, CSS, JavaScript, inline SVG, Canvas, browser
`localStorage`, and optional Web Audio API effects.

## Launch

Open `index.html` directly in a modern browser, or serve the repository root
with a local web server and visit `/games/phishing-detective/`.

## Gameplay

- **Easy Mode (1.0×):** 6 incoming messages, 90 seconds (`01:30`). Inspect
  senders, hover links for destination previews, and classify each message as
  **Verify Safe** or **Quarantine Phish**.
- **Medium Mode (1.5×):** 8 nuanced messages, 120 seconds (`02:00`). Before
  quarantining a phishing message, click at least one suspicious zone (sender,
  headers, link, urgency banner, or attachment) using the Forensic Scanner.
- **Inspect Headers (X-Ray):** Reveals `Reply-To`, `SPF/DKIM`, and `Domain Age`
  for extra forensic points (`+50`).
- **Scoring:** `+150` per correct decision, `+50` forensic bonus, streak
  multipliers (`3+` = `1.25×`, `5+` = `1.5×`), `−75` on breaches/false positives,
  `+5` per second remaining, multiplied by mode (`1.0×` Easy, `1.5×` Medium).

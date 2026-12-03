# Cipher Bastion

An offline-ready cyber-vault passphrase defense game for Grades 8–12, built with
HTML, CSS, SVG, Canvas, JavaScript, browser `localStorage`, and optional Web
Audio sound effects.

## Launch

Open `index.html` directly in a modern browser, or serve the repository root
with a local web server and visit `/games/cipher-bastion/`.

## Gameplay

- Enter a player name and choose **Easy (1.0×)** (`60+ bits`, `10+ chars`) or
  **Medium (1.5×)** (`85+ bits`, `14+ chars`, plus a random bonus rule).
- Type a strong passphrase to lock all 4 concentric security rings:
  1. **Length** (`10+` Easy, `14+` Medium)
  2. **Character Mix** (Uppercase, Lowercase, Number, Symbol)
  3. **Pattern Safety** (no common passwords, player name, or in Medium,
     year `2026`, keyboard walks, or repeated/sequential runs)
  4. **Entropy Target** (`60+` bits Easy, `85+` bits Medium)
- Avoid triggering **Threat Alerts** to preserve the **+100 Clean-Pass Bonus**,
  then click **LOCK VAULT** (or press `Enter`) to seal the vault and save your
  score to the local station leaderboard.

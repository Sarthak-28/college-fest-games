# AI & IT Crossword

A standalone, offline-ready crossword game for Grades 8–12. It uses only
HTML, CSS, JavaScript, system fonts, inline SVG, browser local storage, and
the Web Audio API.

## Launch

Open `index.html` directly in a modern browser, or serve the repository root
with a local web server and visit `/games/ai-it-crossword/`.

## Gameplay

- Enter a player name and choose Easy (8 words) or Medium (10 words) before starting.
- Both Easy and Medium include a shuffled word bank alongside the Across and Down clues.
- Solve the grid before the 5-minute countdown (`05:00`) reaches zero.
- Select a grid cell and type; use arrows to navigate, and Backspace to clear
  and move backward. Click a crossing cell (or press Space) to switch directions.
- Check answers to highlight solved words and incorrect letters. Hints reveal
  a letter and apply a 25-point penalty.
- Reset clears the board but leaves the countdown and hint penalties unchanged.
- The leaderboard is open by default on the local browser/computer and is not
  shared across devices.

Scores are `(100 × correct words + round(2 × seconds remaining × (correct words / total words)) − 25 × hints used) × difficulty multiplier`, floored at zero. Medium uses a 1.5× multiplier; Easy uses 1×.

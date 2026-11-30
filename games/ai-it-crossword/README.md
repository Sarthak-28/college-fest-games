# AI & IT Crossword

A standalone, offline-ready crossword game for Grades 8–12. It uses only
HTML, CSS, JavaScript, system fonts, inline SVG, browser local storage, and
the Web Audio API.

## Launch

Open `index.html` directly in a modern browser, or serve the repository root
with a local web server and visit `/games/ai-it-crossword/`.

## Gameplay

- Enter a player name and choose Easy or Medium before starting.
- Easy shows a word bank; Medium presents clues only.
- Select a grid cell and type; use arrows to navigate, and Backspace to clear
  and move backward. Click a crossing cell to switch directions.
- Check answers to highlight solved words and incorrect letters. Hints reveal
  a letter and apply a 25-point penalty.
- Reset clears the board but leaves the timer and hint penalties unchanged.
- The leaderboard is local to this browser and computer; it is not shared
  across devices.

Scores are `(100 × correct words + max(0, 300 − 2 × elapsed seconds) − 25 ×
hints used) × difficulty multiplier`, floored at zero. Medium uses a 1.5×
multiplier; Easy uses 1×.

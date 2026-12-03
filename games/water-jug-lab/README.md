# Water Jug Puzzle

An interactive water-measuring puzzle game for Grades 8–12 with an under-the-hood
Breadth-First Search (BFS) shortest-path solver. Built with HTML, CSS,
JavaScript, Canvas, browser `localStorage`, and Web Audio API with zero external
dependencies.

## Launch

Open `index.html` directly in a modern browser, or serve the repository root
with a local web server and visit `/games/water-jug-lab/`.

## Gameplay

- **Easy Mode (1.0×):** 3 open-tap 2-jug stages in **03:00** (Fill, Empty, Pour)
  with target volume markers on the glass (`5L & 3L → 4L`, `7L & 4L → 5L`,
  `9L & 4L → 6L`).
- **Medium Mode (1.5×):** 3 closed-system 3-jug stages in **05:00** (Pour only:
  `8L/5L/3L → 4L+4L`, `10L/7L/3L → 5L`, `12L/8L/5L → 6L+6L`).
- **Hint (`−40`):** Uses BFS from your current jug levels to highlight the best
  next move.
- **Scoring:** `+300` stage base, `+200` / `+100` / `+25` efficiency bonus vs.
  optimal Par, `−40` per hint, plus `+4 × seconds remaining` upon completing all
  3 stages, multiplied by difficulty (`1.0×` Easy, `1.5×` Medium).

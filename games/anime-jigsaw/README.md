# Anime Interlocking Jigsaw

A standalone, offline-ready puzzle game for Grades 8–12. It uses local JPEG
posters, HTML Canvas, pointer events, system fonts, browser local storage, and
the Web Audio API. The poster files in `posters/` were supplied for this game.

## Launch

Open `index.html` directly in a modern browser, or serve the repository root
with a local web server and visit `/games/anime-jigsaw/`.

## Gameplay

- Enter a player name, choose a poster, and select Easy (5×5, 120 seconds) or
  Medium (6×6, 300 seconds). Randomize picks another local poster.
- Drag pieces from the tray onto their matching board positions. Tabs and
  blanks use paired Bézier curves. Easy includes a faint board watermark;
  Medium has a blank board. Click the reference poster in the top bar anytime
  to zoom it full-size, or use **← Home** to quit and return to setup.
- Hint briefly marks an unplaced piece's destination. A wrong drop costs
  10 points; a hint costs 50 points. Reset reshuffles and restarts the timer.
- Completing the puzzle earns `(600 + 8 × seconds remaining − 10 × wrong
  drops − 50 × hints) × difficulty multiplier`, floored at zero. Medium uses
  1.5×; Easy uses 1×.
- The leaderboard is stored in this game's browser-local storage and is not
  shared across devices.
- A win reveals one of 22 built-in AI, computer-vision, and computing facts.

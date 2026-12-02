# College Fest Games

Five independent, offline-ready browser games for a college fest. Each game is
self-contained in its own folder and can be launched without installing
dependencies or loading assets from a CDN.

## Games

| Game | Location | Status |
| --- | --- | --- |
| AI & IT Crossword | [`games/ai-it-crossword`](games/ai-it-crossword/) | Ready |
| Anime Interlocking Jigsaw | [`games/game-02`](games/game-02/) | Ready |
| Game 3 | [`games/game-03`](games/game-03/) | Awaiting specification |
| Game 4 | [`games/game-04`](games/game-04/) | Awaiting specification |
| Game 5 | [`games/game-05`](games/game-05/) | Awaiting specification |

## Run a game

Open the game's `index.html` directly in a modern browser, or serve this
repository locally and open the corresponding game folder. For example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000/games/ai-it-crossword/` for the crossword or
`http://localhost:8000/games/game-02/` for the anime jigsaw. Both games use
local assets only, with no external runtime dependencies. Each game's
leaderboard is stored separately in that browser's local storage on the
current computer.

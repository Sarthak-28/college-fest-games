# College Fest Games

Five independent, offline-ready browser games for a college fest. Each game is
self-contained in its own folder and can be launched without installing
dependencies or loading assets from a CDN.

## Games

| Game | Location | Status |
| --- | --- | --- |
| AI & IT Crossword | [`games/ai-it-crossword`](games/ai-it-crossword/) | Ready |
| Anime Interlocking Jigsaw | [`games/anime-jigsaw`](games/anime-jigsaw/) | Ready |
| Cipher Bastion | [`games/cipher-bastion`](games/cipher-bastion/) | Ready |
| Phishing Detective | [`games/phishing-detective`](games/phishing-detective/) | Ready |
| Water Jug State-Space Lab | [`games/water-jug-lab`](games/water-jug-lab/) | Ready |

## Run a game

Open the game's `index.html` directly in a modern browser, or serve this
repository locally and open the corresponding game folder. For example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000/games/ai-it-crossword/`, `http://localhost:8000/games/anime-jigsaw/`, `http://localhost:8000/games/cipher-bastion/`, `http://localhost:8000/games/phishing-detective/`, or `http://localhost:8000/games/water-jug-lab/`. These games use local assets only, with no external runtime dependencies. Each game's leaderboard is stored separately in that browser's local storage on the current computer.

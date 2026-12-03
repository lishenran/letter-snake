# Letter Snake — a snake that spells words

A small, complete word game that runs in a desktop browser from its own files, with no
install and no network. Open `game/index.html` (or run `node serve.ts` and visit
http://localhost:8080).

## The twist

A clue names a word. Its letters are scattered on the board — but they only count **in
order**. Eat the gold letter next: it is the next letter of the word. A red letter is
rotten: eat it and you lose a life and shrink. Spell the whole word before the clock runs
out; each finished word brings a longer word and a faster snake. Three lives.

## Controls

- Arrow keys or WASD to steer, Space to pause
- Tap the on-screen arrows to steer by mouse; click anywhere else to start

## Files

- `game/index.html` — the page; `game/src/` — the game, one job per file
- `main.ts` — hands the game in (copies `game/` and `screenshots/`, writes `dossier.json`)
- `screenshots/` — three real renders: the how-to screen, a round in progress, game over

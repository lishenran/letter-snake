// The game state and its rules: a snake that eats the letters of a target word in order.
// The next letter of the word glows gold on the board; any other letter is rotten and costs
// a life. Eating the right letter grows the snake and scores; finishing the word scores a
// bonus, speeds the snake up and brings a longer word.

import { GRID, LIVES, LETTERS, SNAKE, WORD_CLOCK, WORD_TIERS } from './config.js';
import { pickWord } from './words.js';

export const EVENT_NONE = 0;
export const EVENT_EAT = 1;
export const EVENT_WRONG = 2;
export const EVENT_WORD = 4;
export const EVENT_HIT = 8;
export const EVENT_OVER = 16;

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function cellKey(x, y) {
  return y * GRID.cols + x;
}

/** A fresh snake in the middle of the board, three cells long, heading right. */
function freshSnake() {
  const cy = Math.floor(GRID.rows / 2);
  const cx = Math.floor(GRID.cols / 2);
  return [
    { x: cx, y: cy },
    { x: cx - 1, y: cy },
    { x: cx - 2, y: cy },
  ];
}

export function createWorld(random) {
  const state = {
    snake: freshSnake(),
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    letters: [],
    word: '',
    clue: '',
    collected: 0,
    score: 0,
    lives: LIVES,
    streak: 0,
    bestStreak: 0,
    wordsDone: 0,
    clock: 0,
    clockMax: 1,
    tickMs: SNAKE.tickStart,
    elapsed: 0,
    frozen: 0,
    message: '',
  };
  const usedWords = new Set();
  let accumulator = 0;

  /** A random empty cell: not on the snake, not on a letter tile. */
  function emptyCell() {
    const busy = new Set(state.snake.map((cell) => cellKey(cell.x, cell.y)));
    for (const tile of state.letters) busy.add(cellKey(tile.x, tile.y));
    for (let tries = 0; tries < 400; tries += 1) {
      const x = Math.floor(random() * GRID.cols);
      const y = Math.floor(random() * GRID.rows);
      if (!busy.has(cellKey(x, y))) return { x, y };
    }
    return null;
  }

  /** The gold tile: the next letter the word needs, on a free cell. */
  function spawnNext() {
    const cell = emptyCell();
    if (cell === null) return;
    state.letters.push({ x: cell.x, y: cell.y, ch: state.word[state.collected], kind: 'next' });
  }

  /** Rotten tiles: letters that are not the next one. One of them is a later letter of the
   * word when the word still has letters ahead — the trap is eating it too early. */
  function spawnRotten() {
    const later = state.word.slice(state.collected + 1).split('');
    const rotten = [];
    while (rotten.length < LETTERS.rotten) {
      let ch;
      if (later.length > 0 && random() < 0.5) ch = later.splice(Math.floor(random() * later.length), 1)[0];
      else {
        do {
          ch = String.fromCharCode(65 + Math.floor(random() * 26));
        } while (ch === state.word[state.collected] || state.word.includes(ch));
      }
      rotten.push(ch);
    }
    for (const ch of rotten) {
      const cell = emptyCell();
      if (cell === null) return;
      state.letters.push({ x: cell.x, y: cell.y, ch, kind: 'rotten' });
    }
  }

  function startWord() {
    const tier = WORD_TIERS[Math.min(state.wordsDone, WORD_TIERS.length - 1)];
    const entry = pickWord(tier, random, usedWords);
    state.word = entry.word;
    state.clue = entry.clue;
    state.collected = 0;
    state.clockMax = WORD_CLOCK.base + WORD_CLOCK.perLetter * entry.word.length;
    state.clock = state.clockMax;
    state.letters = [];
    spawnNext();
    spawnRotten();
  }

  function loseLife(reason) {
    state.lives -= 1;
    state.message = reason;
    if (state.lives <= 0) return EVENT_OVER;
    state.snake = freshSnake();
    state.dir = { x: 1, y: 0 };
    state.nextDir = { x: 1, y: 0 };
    state.frozen = 0.9;
    accumulator = 0;
    return EVENT_HIT;
  }

  function reset() {
    state.snake = freshSnake();
    state.dir = { x: 1, y: 0 };
    state.nextDir = { x: 1, y: 0 };
    state.letters = [];
    state.score = 0;
    state.lives = LIVES;
    state.streak = 0;
    state.bestStreak = 0;
    state.wordsDone = 0;
    state.tickMs = SNAKE.tickStart;
    state.elapsed = 0;
    state.frozen = 0;
    state.message = '';
    usedWords.clear();
    accumulator = 0;
    startWord();
  }

  /**
   * Advance the world by `dt` seconds. `direction` is one of up/down/left/right or null.
   * In attract mode the snake wanders without eating, dying or scoring, for the title screen.
   * Returns a bitmask of EVENT_* flags for what happened this step.
   */
  function step(dt, direction, attract) {
    state.elapsed += dt;
    if (direction && DIRECTIONS[direction]) {
      const want = DIRECTIONS[direction];
      if (!(want.x === -state.dir.x && want.y === -state.dir.y)) state.nextDir = want;
    }
    if (state.frozen > 0) {
      state.frozen -= dt;
      return EVENT_NONE;
    }
    if (attract) {
      accumulator += dt;
      if (accumulator < state.tickMs) return EVENT_NONE;
      accumulator = 0;
      const head = state.snake[0];
      const ahead = { x: head.x + state.dir.x, y: head.y + state.dir.y };
      const blocked =
        ahead.x < 0 || ahead.x >= GRID.cols || ahead.y < 0 || ahead.y >= GRID.rows ||
        state.snake.some((cell) => cell.x === ahead.x && cell.y === ahead.y);
      if (blocked) {
        const turns = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }]
          .filter((d) => !(d.x === -state.dir.x && d.y === -state.dir.y));
        for (const turn of turns) {
          const cell = { x: head.x + turn.x, y: head.y + turn.y };
          if (cell.x >= 0 && cell.x < GRID.cols && cell.y >= 0 && cell.y < GRID.rows &&
              !state.snake.some((part) => part.x === cell.x && part.y === cell.y)) {
            state.dir = turn;
            break;
          }
        }
      }
      const next = { x: head.x + state.dir.x, y: head.y + state.dir.y };
      state.snake.unshift(next);
      state.snake.pop();
      return EVENT_NONE;
    }

    state.clock -= dt;
    if (state.clock <= 0) {
      startWord();
      return loseLife('Time ran out on that word.');
    }
    accumulator += dt;
    if (accumulator < state.tickMs) return EVENT_NONE;
    accumulator = 0;
    state.dir = state.nextDir;
    const head = state.snake[0];
    const next = { x: head.x + state.dir.x, y: head.y + state.dir.y };
    if (next.x < 0 || next.x >= GRID.cols || next.y < 0 || next.y >= GRID.rows ||
        state.snake.some((cell) => cell.x === next.x && cell.y === next.y)) {
      return loseLife('The snake crashed.');
    }
    state.snake.unshift(next);
    const tileIndex = state.letters.findIndex((tile) => tile.x === next.x && tile.y === next.y);
    if (tileIndex === -1) {
      state.snake.pop();
      return EVENT_NONE;
    }
    const tile = state.letters[tileIndex];
    state.letters.splice(tileIndex, 1);
    if (tile.kind === 'next') {
      state.collected += 1;
      const gained = LETTERS.eatPoints + state.streak * LETTERS.streakPoints;
      state.score += gained;
      if (state.collected >= state.word.length) {
        const bonus = LETTERS.wordPoints + Math.ceil(state.clock) * LETTERS.timePoints;
        state.score += bonus;
        state.wordsDone += 1;
        state.streak += 1;
        state.bestStreak = Math.max(state.bestStreak, state.streak);
        state.tickMs = Math.max(SNAKE.tickMin, SNAKE.tickStart - state.wordsDone * SNAKE.tickPerWord);
        state.message = `“${state.word}” spelled! +${bonus} bonus`;
        startWord();
        return EVENT_EAT | EVENT_WORD;
      }
      spawnNext();
      return EVENT_EAT;
    }
    state.streak = 0;
    // A rotten bite shrinks the snake by one segment (never below two).
    state.snake.pop();
    if (state.snake.length > 2) state.snake.pop();
    spawnRotten();
    return loseLife('A rotten letter! That one was not next.') | EVENT_WRONG;
  }

  reset();
  return { state, step, reset, loseLife };
}

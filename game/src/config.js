// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };
export const HUD_HEIGHT = 118;
export const GRID = { x: 20, y: 132, cols: 27, rows: 14, cell: 40 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const SNAKE = {
  startLength: 3,
  /** Seconds between moves at the start of a game. */
  tickStart: 0.17,
  /** Seconds shaved off the tick each word the player finishes. */
  tickPerWord: 0.006,
  /** Fastest the snake ever moves. */
  tickMin: 0.095,
};

export const LIVES = 3;

export const LETTERS = {
  /** Rotten (wrong) letter tiles on the board at once. */
  rotten: 3,
  /** Points for eating the next letter of the word, before the streak bonus. */
  eatPoints: 10,
  /** Points for finishing a word, before the time bonus. */
  wordPoints: 50,
  /** Points per second left on the word clock when a word is finished. */
  timePoints: 2,
  /** Extra points per streak step on a correct bite. */
  streakPoints: 5,
};

/** Seconds on the clock for a word: a base plus a little per letter. */
export const WORD_CLOCK = { base: 18, perLetter: 3 };

/** Words get longer as the player finishes them: two words of each length, 3 to 9. */
export const WORD_TIERS = [3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9];

export const PALETTE = {
  backdrop: '#0e1a12',
  panel: '#16241a',
  panelEdge: '#2c4a34',
  gridLine: '#1b2f21',
  text: '#eef5ea',
  muted: '#93a894',
  accent: '#7ee787',
  gold: '#f2c94c',
  goldDim: '#8a7433',
  rotten: '#e5534b',
  rottenDim: '#5c2622',
  snake: '#4ade80',
  snakeBelly: '#22a85c',
  snakeHead: '#86efac',
  danger: '#ff7b72',
  timer: '#f2c94c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letter-snake.best';

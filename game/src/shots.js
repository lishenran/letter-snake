// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world for a fixed number of steps, steered by a simple autopilot, so the frame
// is what a short game really looks like and the same seed always gives the same frame.
import { GRID, STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 22;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Manhattan distance between two cells. */
function distance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/** The cell one step from `head` in `dir`, or null when it leaves the board. */
function stepFrom(head, dir) {
  const cell = { x: head.x + dir.x, y: head.y + dir.y };
  if (cell.x < 0 || cell.x >= GRID.cols || cell.y < 0 || cell.y >= GRID.rows) return null;
  return cell;
}

/** Whether the snake's body already occupies `cell`. */
function onSnake(state, cell) {
  return state.snake.some((part) => part.x === cell.x && part.y === cell.y);
}

/** The letter tile the pilot wants: the next letter of the word, or the nearest tile at all. */
function targetTile(state, anyKind) {
  let best = null;
  let bestDistance = Infinity;
  for (const tile of state.letters) {
    if (!anyKind && tile.kind !== 'next') continue;
    const d = distance(state.snake[0], tile);
    if (d < bestDistance) {
      bestDistance = d;
      best = tile;
    }
  }
  return best;
}

/**
 * Pick a direction: the one that gets closest to the target tile without running into a wall,
 * the snake's own body, or (for the careful pilot) a rotten tile. Never reverses.
 */
function autopilot(state, reckless) {
  const head = state.snake[0];
  const dirs = [
    { name: 'up', x: 0, y: -1 },
    { name: 'down', x: 0, y: 1 },
    { name: 'left', x: -1, y: 0 },
    { name: 'right', x: 1, y: 0 },
  ].filter((d) => !(d.x === -state.dir.x && d.y === -state.dir.y));
  const target = targetTile(state, reckless);
  let best = null;
  let bestScore = Infinity;
  for (const dir of dirs) {
    const cell = stepFrom(head, dir);
    if (cell === null || onSnake(state, cell)) continue;
    const tile = state.letters.find((item) => item.x === cell.x && item.y === cell.y);
    let score = target === null ? 0 : distance(cell, target);
    if (tile && tile.kind === 'rotten') score += reckless ? 0 : 1000;
    if (tile && tile.kind === 'next') score -= 5;
    if (score < bestScore) {
      bestScore = score;
      best = dir.name;
    }
  }
  return best;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, null, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const reckless = name === 'end';
  // The end scene plays well first (so the frame shows a game that was really played),
  // then turns reckless and dies, as a hurried player does.
  const CARELESS_AFTER_SECONDS = 14;
  for (let index = 0; index < limit / STEP; index += 1) {
    const elapsed = index * STEP;
    const events = world.step(STEP, autopilot(world.state, reckless && elapsed > CARELESS_AFTER_SECONDS), false);
    if (events & EVENT_OVER) break;
  }
  const over = world.state.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}

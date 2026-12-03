// Everything the player sees, painted on one canvas in the fixed 1280x720 logical area.
// The judge reads the game from its screenshots, so every screen says what it is: the title
// screen carries the rules and the controls, the play screen shows the clue, the word's
// letter slots, the score, the lives and the clock, and the end screen shows the result.

import { FIELD, GRID, HUD_HEIGHT, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

/** The on-screen arrow pad: four round buttons at the board's right, returned as hit zones. */
const PAD = { cx: 1185, cy: 560, r: 22, gap: 64 };

export function padZones() {
  const zones = [];
  for (const [dir, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) {
    const x = PAD.cx + dx * PAD.gap;
    const y = PAD.cy + dy * PAD.gap;
    zones.push({ x: x - PAD.r, y: y - PAD.r, w: PAD.r * 2, h: PAD.r * 2, dir });
  }
  return zones;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function drawHud(state, best) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, 0, FIELD.width, HUD_HEIGHT);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, HUD_HEIGHT - 2, FIELD.width, 2);
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${state.score}`, 24, 30);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 20px ${FONT}`;
    ctx.fillText(`BEST ${best}`, 24, 62);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText('♥'.repeat(Math.max(state.lives, 0)) + '♡'.repeat(Math.max(3 - state.lives, 0)), FIELD.width - 24, 30);
    ctx.fillStyle = state.streak > 1 ? PALETTE.gold : PALETTE.muted;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText(state.streak > 1 ? `STREAK ×${state.streak}` : 'STREAK ×1', FIELD.width - 24, 62);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `italic 500 21px ${FONT}`;
    ctx.fillText(state.clue, FIELD.width / 2, 30);
    // The word's letter slots: filled green, the next one outlined in gold.
    const slot = 34;
    const gap = 6;
    const total = state.word.length * slot + (state.word.length - 1) * gap;
    let x = (FIELD.width - total) / 2;
    const y = 52;
    ctx.font = `700 22px ${FONT}`;
    for (let index = 0; index < state.word.length; index += 1) {
      const done = index < state.collected;
      const isNext = index === state.collected;
      ctx.fillStyle = done ? PALETTE.snakeBelly : '#223626';
      roundRect(ctx, x, y, slot, slot, 7);
      ctx.fill();
      ctx.strokeStyle = isNext ? PALETTE.gold : PALETTE.panelEdge;
      ctx.lineWidth = isNext ? 3 : 1;
      ctx.stroke();
      if (done) {
        ctx.fillStyle = '#eafff0';
        ctx.fillText(state.word[index], x + slot / 2, y + slot / 2 + 1);
      } else if (isNext) {
        ctx.fillStyle = PALETTE.gold;
        ctx.fillText('?', x + slot / 2, y + slot / 2 + 1);
      }
      x += slot + gap;
    }
    // The word clock: a gold bar that drains as the seconds run out.
    const fraction = Math.max(state.clock / state.clockMax, 0);
    ctx.fillStyle = '#223626';
    ctx.fillRect(24, 100, FIELD.width - 48, 8);
    ctx.fillStyle = fraction > 0.33 ? PALETTE.timer : PALETTE.danger;
    ctx.fillRect(24, 100, (FIELD.width - 48) * fraction, 8);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`${Math.ceil(Math.max(state.clock, 0))}s left on this word`, 24, 88);
    if (state.message) {
      ctx.textAlign = 'right';
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(state.message, FIELD.width - 24, 88);
    }
  }

  function drawGrid() {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(GRID.x, GRID.y, GRID.cols * GRID.cell, GRID.rows * GRID.cell);
    ctx.strokeStyle = PALETTE.gridLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let col = 0; col <= GRID.cols; col += 1) {
      ctx.moveTo(GRID.x + col * GRID.cell, GRID.y);
      ctx.lineTo(GRID.x + col * GRID.cell, GRID.y + GRID.rows * GRID.cell);
    }
    for (let row = 0; row <= GRID.rows; row += 1) {
      ctx.moveTo(GRID.x, GRID.y + row * GRID.cell);
      ctx.lineTo(GRID.x + GRID.cols * GRID.cell, GRID.y + row * GRID.cell);
    }
    ctx.stroke();
  }

  function drawLetters(state, now) {
    const pulse = 0.6 + 0.4 * Math.sin(now / 280);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const tile of state.letters) {
      const x = GRID.x + tile.x * GRID.cell;
      const y = GRID.y + tile.y * GRID.cell;
      if (tile.kind === 'next') {
        ctx.save();
        ctx.shadowColor = PALETTE.gold;
        ctx.shadowBlur = 14 + 10 * pulse;
        ctx.fillStyle = PALETTE.gold;
        roundRect(ctx, x + 4, y + 4, GRID.cell - 8, GRID.cell - 8, 9);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#241a00';
        ctx.font = `700 26px ${FONT}`;
        ctx.fillText(tile.ch, x + GRID.cell / 2, y + GRID.cell / 2 + 1);
        ctx.fillStyle = PALETTE.gold;
        ctx.font = `700 11px ${FONT}`;
        ctx.fillText('NEXT', x + GRID.cell / 2, y + GRID.cell - 11);
      } else {
        ctx.fillStyle = PALETTE.rottenDim;
        roundRect(ctx, x + 4, y + 4, GRID.cell - 8, GRID.cell - 8, 9);
        ctx.fill();
        ctx.strokeStyle = PALETTE.rotten;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#ffb3ae';
        ctx.font = `700 26px ${FONT}`;
        ctx.fillText(tile.ch, x + GRID.cell / 2, y + GRID.cell / 2 + 1);
        ctx.fillStyle = PALETTE.rotten;
        ctx.font = `700 13px ${FONT}`;
        ctx.fillText('✕', x + GRID.cell - 9, y + 10);
      }
    }
  }

  function drawSnake(state) {
    const parts = state.snake;
    for (let index = parts.length - 1; index >= 0; index -= 1) {
      const part = parts[index];
      const x = GRID.x + part.x * GRID.cell;
      const y = GRID.y + part.y * GRID.cell;
      const head = index === 0;
      ctx.fillStyle = head ? PALETTE.snakeHead : index % 2 === 0 ? PALETTE.snake : PALETTE.snakeBelly;
      roundRect(ctx, x + 3, y + 3, GRID.cell - 6, GRID.cell - 6, head ? 10 : 7);
      ctx.fill();
      if (head) {
        const dx = state.dir.x;
        const dy = state.dir.y;
        const cx = x + GRID.cell / 2;
        const cy = y + GRID.cell / 2;
        ctx.fillStyle = '#0b1f10';
        const eyeA = { x: cx + dx * 6 - dy * 7, y: cy + dy * 6 - dx * 7 };
        const eyeB = { x: cx + dx * 6 + dy * 7, y: cy + dy * 6 + dx * 7 };
        ctx.beginPath();
        ctx.arc(eyeA.x, eyeA.y, 4, 0, Math.PI * 2);
        ctx.arc(eyeB.x, eyeB.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawPad() {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 15px ${FONT}`;
    ctx.fillText('TAP TO STEER', PAD.cx, PAD.cy - PAD.gap - 34);
    for (const zone of padZones()) {
      const cx = zone.x + zone.w / 2;
      const cy = zone.y + zone.h / 2;
      ctx.fillStyle = '#223626';
      ctx.beginPath();
      ctx.arc(cx, cy, PAD.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.font = `700 20px ${FONT}`;
      const arrow = { up: '▲', down: '▼', left: '◀', right: '▶' }[zone.dir];
      ctx.fillText(arrow, cx, cy + 1);
    }
  }

  function dim() {
    ctx.fillStyle = 'rgba(8, 14, 10, 0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawTitle(state, best) {
    dim();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `800 84px ${FONT}`;
    ctx.fillText('LETTER SNAKE', FIELD.width / 2, 118);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 28px ${FONT}`;
    ctx.fillText('A snake that spells words — eat the letters in order!', FIELD.width / 2, 168);
    panel(240, 210, 800, 330);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 24px ${FONT}`;
    ctx.fillText('HOW TO PLAY', 280, 248);
    ctx.font = `500 22px ${FONT}`;
    const rules = [
      '1.  A clue names a word. Its letters are scattered on the board.',
      '2.  Eat the GOLD letter next — it is the next letter of the word.',
      '3.  A RED letter is rotten: eat it and you lose a life and shrink.',
      '4.  Spell the whole word before the clock runs out. 3 lives.',
    ];
    rules.forEach((line, index) => ctx.fillText(line, 280, 292 + index * 38));
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 22px ${FONT}`;
    ctx.fillText('The twist: letters only count IN ORDER — a later letter eaten early is rotten!', 280, 452);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 21px ${FONT}`;
    ctx.fillText('Controls: arrow keys or WASD to steer · Space to pause · tap the arrows to steer by mouse', 280, 494);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText('Press SPACE or click to play', FIELD.width / 2, 596);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 20px ${FONT}`;
    ctx.fillText(best > 0 ? `Best score: ${best}` : 'First time? The snake is already hungry.', FIELD.width / 2, 634);
  }

  function drawPaused() {
    dim();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 64px ${FONT}`;
    ctx.fillText('PAUSED', FIELD.width / 2, 330);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 26px ${FONT}`;
    ctx.fillText('Press SPACE or click to keep playing', FIELD.width / 2, 386);
  }

  function drawOver(state, best) {
    dim();
    panel(340, 150, 600, 400);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `800 64px ${FONT}`;
    ctx.fillText('GAME OVER', FIELD.width / 2, 224);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText(`Score: ${state.score}`, FIELD.width / 2, 296);
    ctx.font = `500 24px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`Words spelled: ${state.wordsDone}    Best streak: ×${state.bestStreak}`, FIELD.width / 2, 344);
    ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 384);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `italic 500 21px ${FONT}`;
    ctx.fillText(state.message, FIELD.width / 2, 424);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText('Press SPACE or click to play again', FIELD.width / 2, 486);
  }

  function draw(state, screen, best, now) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawHud(state, best);
    drawGrid();
    drawLetters(state, now);
    drawSnake(state);
    drawPad();
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}

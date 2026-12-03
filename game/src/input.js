// Keyboard and mouse input. Arrow keys or WASD steer the snake; Space or Enter confirms
// (start, pause, resume, play again); P pauses. Clicking the on-screen arrow pad steers
// too, and clicking anywhere else confirms — so the game plays with mouse alone as well.

export const ACTION_NONE = 0;
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const KEY_DIRECTION = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

export function createInput(canvas, padZones) {
  let direction = null;
  let actions = ACTION_NONE;

  function steer(name) {
    if (name) direction = name;
  }

  function onKeyDown(event) {
    if (KEY_DIRECTION[event.code]) {
      steer(KEY_DIRECTION[event.code]);
      event.preventDefault();
      return;
    }
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyP') {
      actions |= ACTION_PAUSE;
    }
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    for (const zone of padZones()) {
      if (x >= zone.x && x < zone.x + zone.w && y >= zone.y && y < zone.y + zone.h) {
        steer(zone.dir);
        return;
      }
    }
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** The newest steered direction since the last read, or null. */
    direction() {
      const value = direction;
      direction = null;
      return value;
    },
    /** The actions queued since the last read, as a bitmask. */
    takeActions() {
      const value = actions;
      actions = ACTION_NONE;
      return value;
    },
  };
}

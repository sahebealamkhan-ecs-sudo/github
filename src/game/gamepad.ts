import { EMPTY_INPUT, InputState } from './engine';
import { GameMode } from './roster';

export interface ConnectedGamepadInfo {
  index: number;
  label: string;
}

export type GamepadAssignment = 'auto' | 'p1' | 'p2';

function formatGamepadLabel(rawId: string, index: number): string {
  const lower = rawId.toLowerCase();
  if (lower.includes('xbox') || lower.includes('xinput') || lower.includes('045e')) {
    return `Xbox Controller #${index + 1}`;
  }
  if (
    lower.includes('dualsense') ||
    lower.includes('dualshock') ||
    lower.includes('playstation') ||
    lower.includes('wireless controller') ||
    lower.includes('054c')
  ) {
    return `PlayStation Controller #${index + 1}`;
  }
  if (lower.includes('nintendo') || lower.includes('pro controller') || lower.includes('057e')) {
    return `Nintendo Controller #${index + 1}`;
  }
  const clean = rawId.split('(')[0]?.trim();
  return clean && clean.length > 0 ? `${clean.slice(0, 22)} #${index + 1}` : `Joystick #${index + 1}`;
}

export function getConnectedGamepads(): ConnectedGamepadInfo[] {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return [];
  }
  const list = navigator.getGamepads();
  const result: ConnectedGamepadInfo[] = [];
  for (let i = 0; i < list.length; i++) {
    const gp = list[i];
    if (gp && gp.connected) {
      result.push({
        index: gp.index,
        label: formatGamepadLabel(gp.id || '', result.length),
      });
    }
  }
  return result;
}

interface PadPrevState {
  left: boolean;
  right: boolean;
  up: boolean;
  jab: boolean;
  kick: boolean;
  special: boolean;
  rage: boolean;
  taunt: boolean;
  pause: boolean;
  lastTapDir: 'left' | 'right' | null;
  lastTapTime: number;
}

export class GamepadPoller {
  private prevByIndex = new Map<number, PadPrevState>();

  public reset() {
    this.prevByIndex.clear();
  }

  public pollSlot(
    gamepadIndex: number | null,
    nowMs: number
  ): { input: InputState; pausePressed: boolean } {
    if (
      gamepadIndex === null ||
      typeof navigator === 'undefined' ||
      typeof navigator.getGamepads !== 'function'
    ) {
      return { input: { ...EMPTY_INPUT }, pausePressed: false };
    }

    const pads = navigator.getGamepads();
    const gp = pads[gamepadIndex];
    if (!gp || !gp.connected) {
      return { input: { ...EMPTY_INPUT }, pausePressed: false };
    }

    const prev: PadPrevState = this.prevByIndex.get(gamepadIndex) ?? {
      left: false,
      right: false,
      up: false,
      jab: false,
      kick: false,
      special: false,
      rage: false,
      taunt: false,
      pause: false,
      lastTapDir: null,
      lastTapTime: 0,
    };

    const btn = (i: number) =>
      Boolean(gp.buttons[i]?.pressed || (gp.buttons[i]?.value ?? 0) > 0.42);
    const axisX = gp.axes[0] ?? 0;
    const axisY = gp.axes[1] ?? 0;

    // Secondary D-Pad axis support (axes[6]/axes[7] on Linux/DirectInput, POV hat on axes[9])
    const dpadAxisX = gp.axes[6] ?? 0;
    const dpadAxisY = gp.axes[7] ?? 0;
    const hat = gp.axes[9];
    let hatLeft = false;
    let hatRight = false;
    let hatUp = false;
    let hatDown = false;
    if (typeof hat === 'number' && hat >= -1.08 && hat <= 1.08) {
      // Standard Chromium 8-way POV hat mapping (-1.0=U, -0.43=R, 0.14=D, 0.71=L)
      hatUp = Math.abs(hat - -1.0) < 0.14 || Math.abs(hat - -0.714) < 0.14 || Math.abs(hat - 1.0) < 0.14;
      hatRight = Math.abs(hat - -0.428) < 0.14 || Math.abs(hat - -0.714) < 0.14 || Math.abs(hat - -0.143) < 0.14;
      hatDown = Math.abs(hat - 0.143) < 0.14 || Math.abs(hat - -0.143) < 0.14 || Math.abs(hat - 0.428) < 0.14;
      hatLeft = Math.abs(hat - 0.714) < 0.14 || Math.abs(hat - 0.428) < 0.14 || Math.abs(hat - 1.0) < 0.14;
    }

    // Standard Gamepad layout + USB joystick axis/D-pad/POV support
    const dpadLeft = btn(14) || dpadAxisX < -0.5 || hatLeft;
    const dpadRight = btn(15) || dpadAxisX > 0.5 || hatRight;
    const dpadUp = btn(12) || dpadAxisY < -0.5 || hatUp;
    const dpadDown = btn(13) || dpadAxisY > 0.5 || hatDown;

    const left = axisX < -0.30 || dpadLeft;
    const right = axisX > 0.30 || dpadRight;
    const up = (axisY < -0.48 && Math.abs(axisX) < 0.75) || dpadUp;
    // Prevent diagonal horizontal thumbstick tilts from locking the player in Guard
    const stickGuard = axisY > 0.65 && Math.abs(axisX) < 0.52;
    const down = stickGuard || dpadDown || btn(1); // Down or Circle (B) = Guard

    const jab = btn(2); // Square / X = Attack
    const kick = btn(3); // Triangle / Y = Kick
    const special = btn(0); // Cross / A = Special
    const rage = btn(5) || btn(7) || btn(6); // R1 / R2 / L2 = Max Final Power
    const taunt = btn(4) || btn(8) || btn(10); // L1 / Select / L3 = Taunt
    const pause = btn(9) || btn(16); // Start / Guide = Pause

    let dashLeft = false;
    let dashRight = false;
    let nextTapDir = prev.lastTapDir;
    let nextTapTime = prev.lastTapTime;

    if (left && !prev.left) {
      if (nextTapDir === 'left' && nowMs - nextTapTime < 260) {
        dashLeft = true;
        nextTapDir = null;
      } else {
        nextTapDir = 'left';
        nextTapTime = nowMs;
      }
    }
    if (right && !prev.right) {
      if (nextTapDir === 'right' && nowMs - nextTapTime < 260) {
        dashRight = true;
        nextTapDir = null;
      } else {
        nextTapDir = 'right';
        nextTapTime = nowMs;
      }
    }

    const input: InputState = {
      left,
      right,
      up,
      down,
      justJab: jab && !prev.jab,
      justKick: kick && !prev.kick,
      justSpecial: special && !prev.special,
      justRage: rage && !prev.rage,
      justJump: up && !prev.up,
      justTaunt: taunt && !prev.taunt,
      dashLeft,
      dashRight,
    };

    const pausePressed = pause && !prev.pause;

    this.prevByIndex.set(gamepadIndex, {
      left,
      right,
      up,
      jab,
      kick,
      special,
      rage,
      taunt,
      pause,
      lastTapDir: nextTapDir,
      lastTapTime: nextTapTime,
    });

    return { input, pausePressed };
  }
}

export function mergeInputs(a: InputState, b: InputState): InputState {
  return {
    left: a.left || b.left,
    right: a.right || b.right,
    up: a.up || b.up,
    down: a.down || b.down,
    justJab: a.justJab || b.justJab,
    justKick: a.justKick || b.justKick,
    justSpecial: a.justSpecial || b.justSpecial,
    justRage: a.justRage || b.justRage,
    justJump: a.justJump || b.justJump,
    justTaunt: a.justTaunt || b.justTaunt,
    dashLeft: a.dashLeft || b.dashLeft,
    dashRight: a.dashRight || b.dashRight,
  };
}

export function resolveGamepadIndices(
  gamepads: ConnectedGamepadInfo[],
  mode: GameMode,
  assignment: GamepadAssignment
): { p1GamepadIndex: number | null; p2GamepadIndex: number | null } {
  if (gamepads.length === 0) {
    return { p1GamepadIndex: null, p2GamepadIndex: null };
  }
  if (mode !== 'VS_P2') {
    return { p1GamepadIndex: gamepads[0].index, p2GamepadIndex: null };
  }
  if (gamepads.length >= 2) {
    return {
      p1GamepadIndex: gamepads[0].index,
      p2GamepadIndex: gamepads[1].index,
    };
  }
  // Exactly 1 Joystick connected in 2P Friend mode:
  // Default ('auto' or 'p2') assigns Joystick to P2 (Friend) so P1 uses Keyboard!
  if (assignment === 'p1') {
    return { p1GamepadIndex: gamepads[0].index, p2GamepadIndex: null };
  }
  return { p1GamepadIndex: null, p2GamepadIndex: gamepads[0].index };
}

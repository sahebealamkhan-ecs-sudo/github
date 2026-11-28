import { GROUND_Y, WORLD_H, WORLD_W } from './engine';
import { StageThemeId } from './stageThemes';

export type WeatherKind = 'rain' | 'snow' | 'sandstorm' | 'clear';
export type WeatherSelectionMode = 'auto' | WeatherKind;

export interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  length: number;
  alpha: number;
  depth: number; // 0.35 (far) .. 1.0 (near)
  phase: number;
}

export interface WeatherSplash {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface WeatherState {
  mode: WeatherSelectionMode;
  kind: WeatherKind;
  intensity: number; // 0.0 .. 1.0 real-time varying intensity
  baseIntensity: number;
  windX: number;
  gustTimer: number;
  cycleTimer: number;
  cycleDuration: number;
  particles: WeatherParticle[];
  splashes: WeatherSplash[];
}

const STAGE_WEATHER_POOL: Record<StageThemeId, readonly WeatherKind[]> = {
  rocky_wasteland: ['sandstorm', 'sandstorm', 'clear'],
  walled_fortress: ['rain', 'snow', 'sandstorm'],
  ruined_city: ['rain', 'rain', 'snow'],
  cairo_night: ['sandstorm', 'rain', 'clear'],
  dojo: ['rain', 'snow', 'clear'],
  training_dojo: ['snow', 'rain', 'clear'],
  astral_citadel: ['snow', 'rain', 'sandstorm'],
  shadow_dungeon: ['rain', 'snow', 'clear'],
  cosmic_arena: ['snow', 'sandstorm', 'rain'],
  arena: ['rain', 'sandstorm', 'snow'],
  tournament_of_power: ['sandstorm', 'rain', 'snow'],
};

const MAX_WEATHER_PARTICLES = 150;

export function pickWeatherForStage(
  theme: StageThemeId,
  roundNumber: 1 | 2 | 3,
  excludeKind?: WeatherKind
): WeatherKind {
  const pool = STAGE_WEATHER_POOL[theme] ?? ['rain', 'snow', 'sandstorm'];
  const filtered =
    excludeKind && pool.some((k) => k !== excludeKind)
      ? pool.filter((k) => k !== excludeKind)
      : pool;
  if (roundNumber >= 2) {
    const stormOnly = filtered.filter((k) => k !== 'clear');
    if (stormOnly.length > 0) {
      return stormOnly[Math.floor(Math.random() * stormOnly.length)];
    }
  }
  return filtered[Math.floor(Math.random() * filtered.length)] ?? 'rain';
}

function makeWeatherParticle(kind: WeatherKind, spawnAnywhereY: boolean): WeatherParticle {
  const depth = 0.35 + Math.random() * 0.65;
  const x = Math.random() * (WORLD_W + 260) - 130;
  const y = spawnAnywhereY ? Math.random() * WORLD_H : -25 - Math.random() * 80;

  if (kind === 'rain') {
    return {
      x,
      y,
      vx: -180 - depth * 120,
      vy: 690 + depth * 420,
      size: 1.0 + depth * 1.1,
      length: 16 + depth * 22,
      alpha: 0.24 + depth * 0.42,
      depth,
      phase: Math.random() * Math.PI * 2,
    };
  }

  if (kind === 'snow') {
    return {
      x,
      y,
      vx: -24 - Math.random() * 44,
      vy: 56 + depth * 88,
      size: 1.6 + depth * 3.1,
      length: 0,
      alpha: 0.32 + depth * 0.56,
      depth,
      phase: Math.random() * Math.PI * 2,
    };
  }

  if (kind === 'sandstorm') {
    return {
      x: spawnAnywhereY ? Math.random() * WORLD_W : WORLD_W + 40 + Math.random() * 140,
      y: Math.random() * (WORLD_H - 30),
      vx: -(480 + depth * 560),
      vy: 18 + Math.random() * 55,
      size: 1.4 + depth * 2.4,
      length: 12 + depth * 32,
      alpha: 0.22 + depth * 0.44,
      depth,
      phase: Math.random() * Math.PI * 2,
    };
  }

  return {
    x,
    y: Math.random() * WORLD_H,
    vx: -14 - Math.random() * 20,
    vy: 8 + Math.random() * 14,
    size: 1.2 + depth * 1.4,
    length: 0,
    alpha: 0.14 + depth * 0.18,
    depth,
    phase: Math.random() * Math.PI * 2,
  };
}

export function createWeatherState(
  theme: StageThemeId,
  roundNumber: 1 | 2 | 3,
  mode: WeatherSelectionMode = 'auto'
): WeatherState {
  const kind = mode === 'auto' ? pickWeatherForStage(theme, roundNumber) : mode;
  const baseIntensity =
    kind === 'clear'
      ? 0.1
      : roundNumber === 3
      ? 0.72
      : roundNumber === 2
      ? 0.56
      : 0.44;

  const particles: WeatherParticle[] = [];
  for (let i = 0; i < MAX_WEATHER_PARTICLES; i++) {
    particles.push(makeWeatherParticle(kind, true));
  }

  return {
    mode,
    kind,
    intensity: baseIntensity,
    baseIntensity,
    windX: kind === 'sandstorm' ? -1.4 : kind === 'rain' ? -0.65 : -0.35,
    gustTimer: 0,
    cycleTimer: 0,
    cycleDuration: 15 + Math.random() * 8,
    particles,
    splashes: [],
  };
}

export function reseedWeatherKind(
  state: WeatherState,
  nextKind: WeatherKind,
  roundNumber: 1 | 2 | 3
) {
  state.kind = nextKind;
  state.baseIntensity =
    nextKind === 'clear'
      ? 0.08
      : roundNumber === 3
      ? 0.74
      : roundNumber === 2
      ? 0.58
      : 0.46;
  state.intensity = state.baseIntensity;
  state.splashes = [];
  for (let i = 0; i < state.particles.length; i++) {
    state.particles[i] = makeWeatherParticle(nextKind, true);
  }
}

export function updateWeatherState(
  state: WeatherState,
  dt: number,
  elapsedTime: number,
  theme: StageThemeId,
  roundNumber: 1 | 2 | 3
) {
  state.gustTimer += dt;
  state.cycleTimer += dt;

  // In Auto mode, smoothly shift weather type or storm intensity mid-battle
  if (state.mode === 'auto' && state.cycleTimer >= state.cycleDuration) {
    state.cycleTimer = 0;
    state.cycleDuration = 14 + Math.random() * 9;
    const nextKind = pickWeatherForStage(theme, roundNumber, state.kind);
    if (nextKind !== state.kind) {
      reseedWeatherKind(state, nextKind, roundNumber);
    }
  }

  if (state.kind === 'clear') {
    state.intensity = 0.08 + Math.sin(elapsedTime * 0.5) * 0.04;
    state.windX = -0.2;
  } else {
    // Organic intensity swells (drizzle -> downpour -> lull, breeze -> blizzard/sandstorm surge)
    const waveA = Math.sin(elapsedTime * 0.38) * 0.2;
    const waveB = Math.sin(elapsedTime * 0.87 + 1.3) * 0.11;
    const target = Math.max(0.24, Math.min(1.0, state.baseIntensity + waveA + waveB));
    state.intensity += (target - state.intensity) * Math.min(1, dt * 1.4);

    const gust = Math.sin(elapsedTime * 0.65) * 0.45 + Math.cos(elapsedTime * 1.4) * 0.25;
    if (state.kind === 'sandstorm') {
      state.windX = -1.2 - state.intensity * 0.9 + gust * 0.35;
    } else if (state.kind === 'rain') {
      state.windX = -0.45 - state.intensity * 0.65 + gust * 0.3;
    } else {
      state.windX = -0.3 + gust * 0.85;
    }
  }

  const activeCount =
    state.kind === 'clear'
      ? 18
      : Math.max(24, Math.round(MAX_WEATHER_PARTICLES * (0.28 + state.intensity * 0.72)));

  const speedScale = 0.72 + state.intensity * 0.65;

  for (let i = 0; i < activeCount; i++) {
    const p = state.particles[i];
    if (state.kind === 'rain') {
      p.x += (p.vx * speedScale + state.windX * 145) * dt;
      p.y += p.vy * speedScale * dt;
      if (p.y >= GROUND_Y + 8) {
        if (state.splashes.length < 48 && Math.random() < 0.28 + state.intensity * 0.38) {
          state.splashes.push({
            x: Math.max(20, Math.min(WORLD_W - 20, p.x)),
            y: GROUND_Y + 4 + Math.random() * 24,
            radius: 2,
            maxRadius: 9 + Math.random() * 11,
            alpha: 0.45 + state.intensity * 0.35,
            life: 0.26,
            maxLife: 0.26,
          });
        }
        p.x = Math.random() * (WORLD_W + 320) - 80;
        p.y = -20 - Math.random() * 90;
      }
      if (p.x < -160) p.x = WORLD_W + 120;
    } else if (state.kind === 'snow') {
      const flutter = Math.sin(elapsedTime * 2.2 + p.phase) * (36 + state.intensity * 42);
      p.x += (p.vx + state.windX * 95 + flutter) * dt;
      p.y += p.vy * (0.75 + state.intensity * 0.55) * dt;
      if (p.y > WORLD_H + 15) {
        p.y = -15 - Math.random() * 40;
        p.x = Math.random() * (WORLD_W + 220) - 110;
      }
      if (p.x < -140) p.x = WORLD_W + 120;
      if (p.x > WORLD_W + 140) p.x = -120;
    } else if (state.kind === 'sandstorm') {
      const swirl = Math.sin(elapsedTime * 3.1 + p.phase) * (28 + state.intensity * 55);
      p.x += p.vx * speedScale * (0.85 + Math.abs(state.windX) * 0.35) * dt;
      p.y += (p.vy + swirl) * dt;
      if (p.x < -160) {
        p.x = WORLD_W + 40 + Math.random() * 140;
        p.y = Math.random() * (WORLD_H - 20);
      }
      if (p.y > WORLD_H + 10) p.y = -10;
      if (p.y < -20) p.y = WORLD_H - 20;
    } else {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < -20 || p.y > WORLD_H + 20) {
        p.x = Math.random() * (WORLD_W + 80);
        p.y = -10;
      }
    }
  }

  for (let i = state.splashes.length - 1; i >= 0; i--) {
    const s = state.splashes[i];
    s.life -= dt;
    if (s.life <= 0) {
      state.splashes.splice(i, 1);
      continue;
    }
    const progress = 1 - s.life / s.maxLife;
    s.radius = 2 + progress * s.maxRadius;
    s.alpha = (s.life / s.maxLife) * 0.55;
  }
}

let rainHazeCanvas: HTMLCanvasElement | null = null;
let snowHazeCanvas: HTMLCanvasElement | null = null;
let sandHazeCanvas: HTMLCanvasElement | null = null;
let rainMistCanvas: HTMLCanvasElement | null = null;
let snowFrostCanvas: HTMLCanvasElement | null = null;
let sandBandCanvas: HTMLCanvasElement | null = null;

function getRainMistCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (rainMistCanvas) return rainMistCanvas;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 360;
  const g = c.getContext('2d');
  if (g) {
    const mist = g.createLinearGradient(0, 0, 0, 360);
    mist.addColorStop(0, 'rgba(15, 23, 42, 0)');
    mist.addColorStop(0.6, 'rgba(56, 189, 248, 0.14)');
    mist.addColorStop(1, 'rgba(15, 23, 42, 0)');
    g.fillStyle = mist;
    g.fillRect(0, 0, 4, 360);
  }
  rainMistCanvas = c;
  return c;
}

function getSnowFrostCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (snowFrostCanvas) return snowFrostCanvas;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 380;
  const g = c.getContext('2d');
  if (g) {
    const frost = g.createLinearGradient(0, 0, 0, 380);
    frost.addColorStop(0, 'rgba(224, 242, 254, 0)');
    frost.addColorStop(0.55, 'rgba(224, 242, 254, 0.16)');
    frost.addColorStop(1, 'rgba(186, 230, 253, 0.08)');
    g.fillStyle = frost;
    g.fillRect(0, 0, 4, 380);
  }
  snowFrostCanvas = c;
  return c;
}

function getSandBandCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (sandBandCanvas) return sandBandCanvas;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 110;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 110);
    grad.addColorStop(0, 'rgba(180, 95, 28, 0)');
    grad.addColorStop(0.5, 'rgba(217, 119, 6, 0.22)');
    grad.addColorStop(1, 'rgba(146, 64, 14, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 110);
  }
  sandBandCanvas = c;
  return c;
}

function getWeatherFrontHaze(kind: 'rain' | 'snow' | 'sandstorm'): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (kind === 'rain') {
    if (rainHazeCanvas) return rainHazeCanvas;
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 256;
    const g = c.getContext('2d');
    if (g) {
      const haze = g.createLinearGradient(0, 0, 0, 256);
      haze.addColorStop(0, 'rgba(12, 24, 44, 0.22)');
      haze.addColorStop(0.6, 'rgba(18, 34, 58, 0.14)');
      haze.addColorStop(1, 'rgba(10, 18, 32, 0.22)');
      g.fillStyle = haze;
      g.fillRect(0, 0, 16, 256);
    }
    rainHazeCanvas = c;
    return c;
  }
  if (kind === 'snow') {
    if (snowHazeCanvas) return snowHazeCanvas;
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 180;
    const g = c.getContext('2d');
    if (g) {
      const haze = g.createRadialGradient(160, 81, 58, 160, 90, 230);
      haze.addColorStop(0, 'rgba(226, 240, 255, 0.08)');
      haze.addColorStop(1, 'rgba(210, 232, 255, 0.22)');
      g.fillStyle = haze;
      g.fillRect(0, 0, 320, 180);
    }
    snowHazeCanvas = c;
    return c;
  }
  if (sandHazeCanvas) return sandHazeCanvas;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 144;
  const g = c.getContext('2d');
  if (g) {
    const haze = g.createLinearGradient(256, 0, 0, 144);
    haze.addColorStop(0, 'rgba(180, 98, 28, 0.28)');
    haze.addColorStop(0.55, 'rgba(154, 82, 24, 0.2)');
    haze.addColorStop(1, 'rgba(120, 56, 16, 0.26)');
    g.fillStyle = haze;
    g.fillRect(0, 0, 256, 144);
  }
  sandHazeCanvas = c;
  return c;
}

export function drawWeatherBackLayer(
  ctx: CanvasRenderingContext2D,
  state: WeatherState,
  elapsedTime: number
) {
  if (state.kind === 'clear') return;

  ctx.save();
  const t = state.intensity;

  if (state.kind === 'sandstorm') {
    const band = getSandBandCanvas();
    if (band) {
      ctx.globalAlpha = 0.35 + t * 0.55;
      for (let i = 0; i < 3; i++) {
        const bandY = 390 + i * 74 + Math.sin(elapsedTime * 1.1 + i) * 14;
        ctx.drawImage(band, -100, bandY - 55, WORLD_W + 200, 110);
      }
    }
  } else if (state.kind === 'rain') {
    const mist = getRainMistCanvas();
    if (mist) {
      ctx.globalAlpha = 0.3 + t * 0.65;
      ctx.drawImage(mist, -100, 260, WORLD_W + 200, GROUND_Y - 220);
    }
  } else if (state.kind === 'snow') {
    const frost = getSnowFrostCanvas();
    if (frost) {
      ctx.globalAlpha = 0.35 + t * 0.6;
      ctx.drawImage(frost, -100, 340, WORLD_W + 200, WORLD_H - 340);
    }
  }

  // Ground rain splash ripples (batched into a single stroke)
  if (state.kind === 'rain' && state.splashes.length > 0) {
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    for (let i = 0; i < state.splashes.length; i++) {
      const s = state.splashes[i];
      ctx.moveTo(s.x + s.radius, s.y);
      ctx.ellipse(s.x, s.y, s.radius, s.radius * 0.3, 0, 0, Math.PI * 2);
    }
    ctx.stroke();
  }

  ctx.restore();
}

export function drawWeatherFrontLayer(
  ctx: CanvasRenderingContext2D,
  state: WeatherState,
  elapsedTime: number
) {
  ctx.save();
  const t = state.intensity;

  // 1. Cached screen-space atmospheric clarity veil (scales alpha with intensity)
  if (state.kind === 'rain' || state.kind === 'snow' || state.kind === 'sandstorm') {
    const hazeCanvas = getWeatherFrontHaze(state.kind);
    if (hazeCanvas) {
      const pulse = state.kind === 'sandstorm' ? 0.06 * Math.sin(elapsedTime * 1.9) : 0;
      ctx.globalAlpha = Math.max(0.18, Math.min(0.95, 0.32 + t * 0.58 + pulse));
      ctx.drawImage(hazeCanvas, 0, 0, WORLD_W, WORLD_H);
    }
  }

  // 2. Active Weather Particles (batched into 2-3 draw calls instead of 150)
  const activeCount =
    state.kind === 'clear'
      ? 14
      : Math.max(24, Math.round(MAX_WEATHER_PARTICLES * (0.28 + t * 0.72)));

  if (state.kind === 'rain') {
    ctx.lineCap = 'round';
    const windDx = state.windX * 145;
    // Far rain streaks
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.45;
    ctx.globalAlpha = 0.38 + t * 0.24;
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      if (p.depth > 0.75) continue;
      const dx = (p.vx + windDx) * 0.022;
      const dy = p.vy * 0.022;
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - dx, p.y - dy);
    }
    ctx.stroke();

    // Near rain streaks
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = 0.56 + t * 0.28;
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      if (p.depth <= 0.75) continue;
      const dx = (p.vx + windDx) * 0.022;
      const dy = p.vy * 0.022;
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - dx, p.y - dy);
    }
    ctx.stroke();
  } else if (state.kind === 'snow') {
    // Far snowflakes
    ctx.fillStyle = '#e0f2fe';
    ctx.globalAlpha = 0.45 + t * 0.25;
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      if (p.depth > 0.78) continue;
      ctx.moveTo(p.x + p.size, p.y);
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    }
    ctx.fill();

    // Near snowflakes
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.7 + t * 0.25;
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      if (p.depth <= 0.78) continue;
      ctx.moveTo(p.x + p.size, p.y);
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    }
    ctx.fill();
  } else if (state.kind === 'sandstorm') {
    ctx.lineCap = 'round';
    const lenScale = 0.7 + t * 0.65;

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = 0.34 + t * 0.26;
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      if (p.depth > 0.55) continue;
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.length * lenScale, p.y - p.vy * 0.03);
    }
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.7;
    ctx.globalAlpha = 0.46 + t * 0.28;
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      if (p.depth <= 0.55 || p.depth > 0.78) continue;
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.length * lenScale, p.y - p.vy * 0.03);
    }
    ctx.stroke();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3.4;
    ctx.globalAlpha = 0.62 + t * 0.28;
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      if (p.depth <= 0.78) continue;
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.length * lenScale, p.y - p.vy * 0.03);
    }
    ctx.stroke();
  } else {
    ctx.fillStyle = '#fef3c7';
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      ctx.moveTo(p.x + p.size, p.y);
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  ctx.restore();
}

export function getWeatherLabel(kind: WeatherKind): string {
  switch (kind) {
    case 'rain':
      return 'Rain';
    case 'snow':
      return 'Snow';
    case 'sandstorm':
      return 'Sandstorm';
    default:
      return 'Clear';
  }
}

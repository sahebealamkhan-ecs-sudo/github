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

export function drawWeatherBackLayer(
  ctx: CanvasRenderingContext2D,
  state: WeatherState,
  elapsedTime: number
) {
  if (state.kind === 'clear') return;

  ctx.save();
  const t = state.intensity;

  if (state.kind === 'sandstorm') {
    // Sweeping low desert dust bands behind the fighters
    for (let i = 0; i < 3; i++) {
      const bandY = 390 + i * 74 + Math.sin(elapsedTime * 1.1 + i) * 14;
      const grad = ctx.createLinearGradient(0, bandY - 55, 0, bandY + 55);
      grad.addColorStop(0, 'rgba(180, 95, 28, 0)');
      grad.addColorStop(0.5, `rgba(217, 119, 6, ${0.07 + t * 0.11})`);
      grad.addColorStop(1, 'rgba(146, 64, 14, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-100, bandY - 55, WORLD_W + 200, 110);
    }
  } else if (state.kind === 'rain') {
    // Cool storm mist hovering near the horizon
    const mist = ctx.createLinearGradient(0, 260, 0, GROUND_Y + 40);
    mist.addColorStop(0, 'rgba(15, 23, 42, 0)');
    mist.addColorStop(0.6, `rgba(56, 189, 248, ${0.03 + t * 0.07})`);
    mist.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(-100, 260, WORLD_W + 200, GROUND_Y - 220);
  } else if (state.kind === 'snow') {
    // Soft winter frost veil near ground & ridge
    const frost = ctx.createLinearGradient(0, 340, 0, WORLD_H);
    frost.addColorStop(0, 'rgba(224, 242, 254, 0)');
    frost.addColorStop(0.55, `rgba(224, 242, 254, ${0.04 + t * 0.08})`);
    frost.addColorStop(1, 'rgba(186, 230, 253, 0.06)');
    ctx.fillStyle = frost;
    ctx.fillRect(-100, 340, WORLD_W + 200, WORLD_H - 340);
  }

  // Ground rain splash ripples
  if (state.kind === 'rain' && state.splashes.length > 0) {
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.3;
    for (const s of state.splashes) {
      ctx.globalAlpha = s.alpha;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.radius, s.radius * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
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

  // 1. Subtle screen-space atmospheric clarity veil (scales with intensity)
  if (state.kind === 'rain') {
    const haze = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    haze.addColorStop(0, `rgba(12, 24, 44, ${0.06 + t * 0.12})`);
    haze.addColorStop(0.6, `rgba(18, 34, 58, ${0.03 + t * 0.08})`);
    haze.addColorStop(1, `rgba(10, 18, 32, ${0.08 + t * 0.1})`);
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  } else if (state.kind === 'snow') {
    const haze = ctx.createRadialGradient(
      WORLD_W * 0.5,
      WORLD_H * 0.45,
      WORLD_W * 0.18,
      WORLD_W * 0.5,
      WORLD_H * 0.5,
      WORLD_W * 0.72
    );
    haze.addColorStop(0, `rgba(226, 240, 255, ${0.02 + t * 0.05})`);
    haze.addColorStop(1, `rgba(210, 232, 255, ${0.07 + t * 0.12})`);
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  } else if (state.kind === 'sandstorm') {
    const pulse = 0.02 * Math.sin(elapsedTime * 1.9);
    const haze = ctx.createLinearGradient(WORLD_W, 0, 0, WORLD_H);
    haze.addColorStop(0, `rgba(180, 98, 28, ${0.09 + t * 0.15 + pulse})`);
    haze.addColorStop(0.55, `rgba(154, 82, 24, ${0.06 + t * 0.12})`);
    haze.addColorStop(1, `rgba(120, 56, 16, ${0.1 + t * 0.14})`);
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  }

  // 2. Active Weather Particles (Rain streaks, Snowflakes, Sandstorm grit)
  const activeCount =
    state.kind === 'clear'
      ? 14
      : Math.max(24, Math.round(MAX_WEATHER_PARTICLES * (0.28 + t * 0.72)));

  if (state.kind === 'rain') {
    ctx.lineCap = 'round';
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      const dx = (p.vx + state.windX * 145) * 0.022;
      const dy = p.vy * 0.022;
      ctx.globalAlpha = p.alpha * (0.65 + t * 0.45);
      ctx.strokeStyle = p.depth > 0.75 ? '#e0f2fe' : '#7dd3fc';
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - dx, p.y - dy);
      ctx.stroke();
    }
  } else if (state.kind === 'snow') {
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      ctx.globalAlpha = p.alpha * (0.65 + t * 0.4);
      ctx.fillStyle = p.depth > 0.78 ? '#ffffff' : '#e0f2fe';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (state.kind === 'sandstorm') {
    ctx.lineCap = 'round';
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      ctx.globalAlpha = p.alpha * (0.6 + t * 0.5);
      ctx.strokeStyle =
        p.depth > 0.78 ? '#fef08a' : p.depth > 0.55 ? '#fbbf24' : '#d97706';
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.length * (0.7 + t * 0.65), p.y - p.vy * 0.03);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#fef3c7';
    for (let i = 0; i < activeCount; i++) {
      const p = state.particles[i];
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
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

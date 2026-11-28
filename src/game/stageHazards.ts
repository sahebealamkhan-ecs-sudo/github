import { GROUND_Y, STAGE_LEFT, STAGE_RIGHT } from './engine';
import { StageThemeId } from './stageThemes';

export type StageHazardKind =
  | 'debris'
  | 'electric'
  | 'steam_vent'
  | 'shadow_spikes'
  | 'ki_eruption'
  | 'sparring_trap';

export interface StageHazardConfig {
  kind: StageHazardKind;
  label: string;
  warningText: string;
  color: string;
  coreColor: string;
  width: number;
  height: number;
  damage: number;
  knockbackY: number;
  warningDuration: number;
  activeDuration: number;
  destructible: boolean;
  jumpable: boolean;
}

export interface StageHazard {
  id: number;
  theme: StageThemeId;
  kind: StageHazardKind;
  label: string;
  warningText: string;
  x: number;
  y: number;
  vy: number;
  width: number;
  height: number;
  phase: 'warning' | 'active';
  timer: number;
  warningDuration: number;
  activeDuration: number;
  color: string;
  coreColor: string;
  damage: number;
  knockbackY: number;
  destructible: boolean;
  jumpable: boolean;
  hitSlots: Set<'p1' | 'p2'>;
  destroyed: boolean;
  seed: number;
}

export const STAGE_HAZARD_CONFIGS: Record<StageThemeId, StageHazardConfig> = {
  tournament_of_power: {
    kind: 'debris',
    label: 'KACHI-KATCHIN!',
    warningText: 'VOID PILLAR DROP',
    color: '#10b981',
    coreColor: '#fef08a',
    width: 118,
    height: 114,
    damage: 54,
    knockbackY: -360,
    warningDuration: 1.2,
    activeDuration: 0.75,
    destructible: true,
    jumpable: false,
  },
  rocky_wasteland: {
    kind: 'debris',
    label: 'ROCKFALL!',
    warningText: 'FALLING DEBRIS',
    color: '#f97316',
    coreColor: '#fed7aa',
    width: 112,
    height: 110,
    damage: 54,
    knockbackY: -340,
    warningDuration: 1.25,
    activeDuration: 0.72,
    destructible: true,
    jumpable: false,
  },
  cosmic_arena: {
    kind: 'electric',
    label: 'COSMIC SURGE!',
    warningText: 'ELECTRIC CURRENT',
    color: '#22d3ee',
    coreColor: '#ecfeff',
    width: 210,
    height: 78,
    damage: 48,
    knockbackY: -280,
    warningDuration: 1.2,
    activeDuration: 1.15,
    destructible: false,
    jumpable: true,
  },
  training_dojo: {
    kind: 'sparring_trap',
    label: 'DOJO TRAP!',
    warningText: 'SPARRING PILLAR',
    color: '#eab308',
    coreColor: '#fef08a',
    width: 96,
    height: 135,
    damage: 40,
    knockbackY: -390,
    warningDuration: 1.15,
    activeDuration: 0.85,
    destructible: true,
    jumpable: false,
  },
  dojo: {
    kind: 'electric',
    label: 'THUNDER SEAL!',
    warningText: 'LIGHTNING SEAL',
    color: '#f59e0b',
    coreColor: '#fef9c3',
    width: 165,
    height: 88,
    damage: 48,
    knockbackY: -300,
    warningDuration: 1.2,
    activeDuration: 0.95,
    destructible: false,
    jumpable: true,
  },
  arena: {
    kind: 'ki_eruption',
    label: 'RING SURGE!',
    warningText: 'KI ERUPTION',
    color: '#38bdf8',
    coreColor: '#e0f2fe',
    width: 150,
    height: 165,
    damage: 46,
    knockbackY: -460,
    warningDuration: 1.2,
    activeDuration: 0.85,
    destructible: false,
    jumpable: false,
  },
  ruined_city: {
    kind: 'debris',
    label: 'RUBBLE DROP!',
    warningText: 'COLLAPSING DEBRIS',
    color: '#f43f5e',
    coreColor: '#fecdd3',
    width: 118,
    height: 112,
    damage: 55,
    knockbackY: -330,
    warningDuration: 1.25,
    activeDuration: 0.72,
    destructible: true,
    jumpable: false,
  },
  walled_fortress: {
    kind: 'steam_vent',
    label: 'STEAM BLAST!',
    warningText: 'PRESSURE VENT',
    color: '#fb923c',
    coreColor: '#ffedd5',
    width: 130,
    height: 185,
    damage: 45,
    knockbackY: -480,
    warningDuration: 1.2,
    activeDuration: 1.0,
    destructible: false,
    jumpable: false,
  },
  cairo_night: {
    kind: 'electric',
    label: 'STAND ARC!',
    warningText: 'HIGH VOLTAGE ARC',
    color: '#facc15',
    coreColor: '#fef9c3',
    width: 195,
    height: 80,
    damage: 48,
    knockbackY: -290,
    warningDuration: 1.2,
    activeDuration: 1.05,
    destructible: false,
    jumpable: true,
  },
  shadow_dungeon: {
    kind: 'shadow_spikes',
    label: 'MANA SPIKES!',
    warningText: 'ABYSSAL SPIKES',
    color: '#a855f7',
    coreColor: '#f3e8ff',
    width: 156,
    height: 145,
    damage: 52,
    knockbackY: -430,
    warningDuration: 1.15,
    activeDuration: 0.9,
    destructible: true,
    jumpable: false,
  },
  astral_citadel: {
    kind: 'debris',
    label: 'ASTRAL METEOR!',
    warningText: 'ARCANE METEOR',
    color: '#38bdf8',
    coreColor: '#f0f9ff',
    width: 110,
    height: 110,
    damage: 56,
    knockbackY: -360,
    warningDuration: 1.25,
    activeDuration: 0.72,
    destructible: true,
    jumpable: false,
  },
};

export function createStageHazard(
  id: number,
  theme: StageThemeId,
  targetX: number
): StageHazard {
  const cfg = STAGE_HAZARD_CONFIGS[theme] ?? STAGE_HAZARD_CONFIGS.rocky_wasteland;
  const minX = STAGE_LEFT + cfg.width * 0.5 + 10;
  const maxX = STAGE_RIGHT - cfg.width * 0.5 - 10;
  const clampedX = Math.max(minX, Math.min(maxX, targetX));

  return {
    id,
    theme,
    kind: cfg.kind,
    label: cfg.label,
    warningText: cfg.warningText,
    x: clampedX,
    y: cfg.kind === 'debris' ? -70 : GROUND_Y,
    vy: cfg.kind === 'debris' ? 1120 : 0,
    width: cfg.width,
    height: cfg.height,
    phase: 'warning',
    timer: 0,
    warningDuration: cfg.warningDuration,
    activeDuration: cfg.activeDuration,
    color: cfg.color,
    coreColor: cfg.coreColor,
    damage: cfg.damage,
    knockbackY: cfg.knockbackY,
    destructible: cfg.destructible,
    jumpable: cfg.jumpable,
    hitSlots: new Set<'p1' | 'p2'>(),
    destroyed: false,
    seed: ((id * 9301 + 49297) % 233280) / 233280,
  };
}

export function drawStageHazards(
  ctx: CanvasRenderingContext2D,
  hazards: readonly StageHazard[],
  elapsedTime: number
) {
  for (const h of hazards) {
    if (h.destroyed) continue;
    if (h.phase === 'warning') {
      drawHazardWarning(ctx, h, elapsedTime);
    } else {
      drawHazardActive(ctx, h, elapsedTime);
    }
  }
}

function drawHazardWarning(
  ctx: CanvasRenderingContext2D,
  h: StageHazard,
  elapsedTime: number
) {
  const progress = Math.max(0, Math.min(1, h.timer / h.warningDuration));
  const pulse = 0.55 + 0.45 * Math.sin(elapsedTime * 20);

  ctx.save();

  // Ground telegraph danger strip
  const left = h.x - h.width * 0.5;
  const floorTop = GROUND_Y - 4;
  ctx.fillStyle = `${h.color}22`;
  ctx.fillRect(left, floorTop, h.width, 16);

  // Expanding progress fill bar inside ground telegraph
  ctx.fillStyle = `${h.color}66`;
  ctx.fillRect(left, floorTop + 10, h.width * progress, 6);

  // Pulsing perimeter border
  ctx.strokeStyle = h.coreColor;
  ctx.globalAlpha = 0.45 + pulse * 0.5;
  ctx.lineWidth = 2;
  ctx.strokeRect(left, floorTop, h.width, 16);

  // Vertical hazard drop/surge guide lines
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = h.color;
  ctx.globalAlpha = 0.25 + progress * 0.45;
  ctx.beginPath();
  if (h.kind === 'debris') {
    ctx.moveTo(h.x, 40);
    ctx.lineTo(h.x, GROUND_Y);
  } else {
    ctx.moveTo(left + 8, GROUND_Y);
    ctx.lineTo(left + 8, GROUND_Y - h.height * 0.65);
    ctx.moveTo(left + h.width - 8, GROUND_Y);
    ctx.lineTo(left + h.width - 8, GROUND_Y - h.height * 0.65);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Warning tag pill above floor zone
  ctx.globalAlpha = 0.92;
  ctx.font = 'bold 11px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const badgeY = GROUND_Y - 24;
  const textW = ctx.measureText(h.warningText).width + 18;
  ctx.fillStyle = 'rgba(9, 11, 16, 0.88)';
  ctx.fillRect(h.x - textW / 2, badgeY - 11, textW, 22);
  ctx.strokeStyle = h.color;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(h.x - textW / 2, badgeY - 11, textW, 22);
  ctx.fillStyle = h.coreColor;
  ctx.fillText(h.warningText, h.x, badgeY);

  ctx.restore();
}

function drawHazardActive(
  ctx: CanvasRenderingContext2D,
  h: StageHazard,
  elapsedTime: number
) {
  const t = Math.max(0, Math.min(1, h.timer / h.activeDuration));
  const fade = t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : 1;

  ctx.save();
  ctx.globalAlpha = fade;

  if (h.kind === 'debris') {
    // Falling jagged rock / rubble / meteor boulder
    const radius = h.width * 0.42;
    const drawY = Math.min(GROUND_Y - radius * 0.7, h.y);
    const spin = h.seed * 6.28 + h.timer * 7;

    // Ground impact shadow
    const heightPct = Math.max(0, Math.min(1, (GROUND_Y - drawY) / 560));
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(h.x, GROUND_Y + 4, radius * (1.05 - heightPct * 0.55), 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heat/aura trail above falling debris
    const trail = ctx.createLinearGradient(h.x, drawY - radius * 3.2, h.x, drawY);
    trail.addColorStop(0, 'rgba(0,0,0,0)');
    trail.addColorStop(1, `${h.color}99`);
    ctx.fillStyle = trail;
    ctx.beginPath();
    ctx.moveTo(h.x - radius * 0.75, drawY);
    ctx.lineTo(h.x, drawY - radius * 3.3);
    ctx.lineTo(h.x + radius * 0.75, drawY);
    ctx.closePath();
    ctx.fill();

    // Jagged rock / rubble polygon
    ctx.translate(h.x, drawY);
    ctx.rotate(spin);
    ctx.fillStyle =
      h.theme === 'tournament_of_power'
        ? '#0f172a'
        : h.theme === 'astral_citadel'
        ? '#1e3a8a'
        : h.theme === 'ruined_city'
        ? '#334155'
        : '#573623';
    ctx.strokeStyle = h.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    const pts = 8;
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const r = radius * (i % 2 === 0 ? 1.0 : 0.76);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing fracture core
    ctx.fillStyle = h.coreColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (h.kind === 'electric') {
    // Crackling floor electric current rails + jagged lightning arcs
    const left = h.x - h.width * 0.5;
    const right = h.x + h.width * 0.5;
    const glow = ctx.createLinearGradient(0, GROUND_Y - h.height, 0, GROUND_Y + 8);
    glow.addColorStop(0, 'rgba(0,0,0,0)');
    glow.addColorStop(1, `${h.color}55`);
    ctx.fillStyle = glow;
    ctx.fillRect(left, GROUND_Y - h.height, h.width, h.height + 10);

    // End electrodes
    for (const ex of [left + 10, right - 10]) {
      ctx.fillStyle = h.color;
      ctx.beginPath();
      ctx.arc(ex, GROUND_Y - 10, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = h.coreColor;
      ctx.beginPath();
      ctx.arc(ex, GROUND_Y - 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3 multi-segment lightning arcs across the current span
    for (let arc = 0; arc < 3; arc++) {
      ctx.strokeStyle = arc === 0 ? h.coreColor : h.color;
      ctx.lineWidth = arc === 0 ? 3.2 : 2;
      ctx.beginPath();
      const segs = 9;
      const arcBaseY = GROUND_Y - 14 - arc * 22;
      for (let s = 0; s <= segs; s++) {
        const px = left + 10 + ((h.width - 20) * s) / segs;
        const jitter =
          s === 0 || s === segs
            ? 0
            : Math.sin(elapsedTime * 55 + s * 2.7 + arc * 4.1 + h.seed * 10) * 16;
        const py = arcBaseY + jitter;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (h.kind === 'steam_vent') {
    // Rising pressurized steam column
    const surgeH = h.height * Math.min(1, h.timer * 4.8);
    const grad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y - surgeH);
    grad.addColorStop(0, `${h.coreColor}dd`);
    grad.addColorStop(0.55, `${h.color}88`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    const hw = h.width * 0.45;
    ctx.beginPath();
    ctx.moveTo(h.x - hw * 0.65, GROUND_Y + 4);
    ctx.lineTo(h.x - hw, GROUND_Y - surgeH);
    ctx.lineTo(h.x + hw, GROUND_Y - surgeH);
    ctx.lineTo(h.x + hw * 0.65, GROUND_Y + 4);
    ctx.closePath();
    ctx.fill();

    // Base grate glow
    ctx.fillStyle = h.coreColor;
    ctx.fillRect(h.x - hw * 0.7, GROUND_Y - 4, hw * 1.4, 8);
  } else if (h.kind === 'shadow_spikes') {
    // Abyssal violet shadow spikes erupting from floor sigil
    const pop = Math.min(1, h.timer * 6.5);
    const spikes = [-0.36, -0.18, 0, 0.18, 0.36];
    for (let i = 0; i < spikes.length; i++) {
      const sx = h.x + spikes[i] * h.width;
      const sh = h.height * (i === 2 ? 1.0 : i === 1 || i === 3 ? 0.82 : 0.62) * pop;
      const sw = 18;
      ctx.fillStyle = '#1e1038';
      ctx.strokeStyle = h.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sx - sw, GROUND_Y + 4);
      ctx.lineTo(sx, GROUND_Y - sh);
      ctx.lineTo(sx + sw, GROUND_Y + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = h.coreColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y);
      ctx.lineTo(sx, GROUND_Y - sh * 0.88);
      ctx.stroke();
    }
  } else if (h.kind === 'sparring_trap') {
    // Spring-loaded dojo wooden sparring pillar with golden qi rings
    const pop = Math.min(1, h.timer * 7);
    const pillarH = h.height * pop;
    const pw = 34;
    ctx.fillStyle = '#5c3416';
    ctx.strokeStyle = h.color;
    ctx.lineWidth = 2.5;
    ctx.fillRect(h.x - pw / 2, GROUND_Y - pillarH, pw, pillarH + 4);
    ctx.strokeRect(h.x - pw / 2, GROUND_Y - pillarH, pw, pillarH + 4);

    // Horizontal padded cross-bar
    if (pillarH > 60) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(h.x - h.width * 0.44, GROUND_Y - pillarH * 0.68, h.width * 0.88, 16);
      ctx.strokeRect(h.x - h.width * 0.44, GROUND_Y - pillarH * 0.68, h.width * 0.88, 16);
    }
  } else {
    // ki_eruption: Tournament ring energy surge pillar
    const surgeH = h.height * Math.min(1, h.timer * 6);
    const grad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y - surgeH);
    grad.addColorStop(0, h.coreColor);
    grad.addColorStop(0.5, `${h.color}aa`);
    grad.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(h.x - h.width * 0.36, GROUND_Y - surgeH, h.width * 0.72, surgeH + 4);

    ctx.strokeStyle = h.coreColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(h.x, GROUND_Y + 2, h.width * 0.48, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

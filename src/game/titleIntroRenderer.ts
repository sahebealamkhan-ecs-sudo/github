import {
  ActionState,
  FighterEntity,
  GROUND_Y,
  MAX_HP,
  MAX_RAGE,
  Projectile,
  WORLD_H,
  WORLD_W,
} from './engine';
import { drawFighter, drawGroundShadow, drawProjectile } from './renderer';
import { FighterId, FighterProfile, getFighterById } from './roster';

export interface TitleIntroAssets {
  keyArt: HTMLImageElement | null;
  temple: HTMLImageElement | null;
  eclipse: HTMLImageElement | null;
}

export interface IntroSceneMeta {
  index: number;
  total: number;
  label: string;
  progress: number;
}

const SCENE_DURATION = 6.0;
const TOTAL_LOOP = SCENE_DURATION * 5;

const SCENE_TITLES = [
  'Goku vs Frieza & Madara Uchiha',
  'Heroes Alliance vs Akatsuki & Sukuna',
  'Stand Users, Shadow Monarch & Demon Slayers',
  'Rimuru & Ichigo vs Anos Voldigoad & Sasuke',
  'All-Star Final Clash: Heroes vs Villains',
];

const actorCache = new Map<string, FighterEntity>();
const projectileCache = new Map<number, Projectile>();
let skyWashCanvas: HTMLCanvasElement | null = null;

function getSkyWashCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (skyWashCanvas) return skyWashCanvas;
  const c = document.createElement('canvas');
  c.width = WORLD_W + 120;
  c.height = WORLD_H + 80;
  const gctx = c.getContext('2d');
  if (gctx) {
    const grad = gctx.createLinearGradient(0, 0, 0, WORLD_H + 80);
    grad.addColorStop(0, 'rgba(9, 11, 20, 0.62)');
    grad.addColorStop(0.62, 'rgba(14, 15, 28, 0.35)');
    grad.addColorStop(1, 'rgba(7, 9, 15, 0.92)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, c.width, c.height);
  }
  skyWashCanvas = c;
  return c;
}

function makeActor(
  id: FighterId,
  slot: 'p1' | 'p2',
  x: number,
  y: number,
  facing: 1 | -1,
  state: ActionState,
  elapsed: number,
  options?: {
    rage?: number;
  }
): FighterEntity {
  const key = `${slot}:${id}`;
  const cached = actorCache.get(key);
  if (cached) {
    cached.x = x;
    cached.y = y;
    cached.facing = facing;
    cached.state = state;
    cached.stateTimer = elapsed;
    cached.rage = options?.rage ?? 0;
    cached.dashDir = facing;
    return cached;
  }

  const profile: FighterProfile = getFighterById(id);
  const entity: FighterEntity = {
    slot,
    profile,
    x,
    y,
    vx: 0,
    vy: 0,
    facing,
    hp: MAX_HP,
    maxHp: MAX_HP,
    displayHp: MAX_HP,
    rage: options?.rage ?? 0,
    state,
    stateTimer: elapsed,
    stateDuration: 1,
    attackHitApplied: false,
    hitFlashTimer: 0,
    specialCooldown: 0,
    comboCount: 0,
    comboDamage: 0,
    comboResetTimer: 0,
    maxCombo: 0,
    totalDamageDealt: 0,
    attacksAttempted: 0,
    attacksLanded: 0,
    dashDir: facing,
    bufferedAttack: null,
    bufferTimer: 0,
    tauntCooldown: 0,
    tauntUseCount: 0,
    kamuiPhaseTimer: 0,
    awakenedSfxPlayed: false,
    afterimages: [],
  };
  actorCache.set(key, entity);
  return entity;
}

function drawClashBurst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  colorA: string,
  colorB: string,
  time: number
) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const grad = ctx.createRadialGradient(x, y, 4, x, y, radius * 1.45);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, colorA);
  grad.addColorStop(0.68, `${colorB}aa`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Anime star flare lines
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.6;
  const starR = radius * (1.1 + Math.sin(time * 24) * 0.18);
  ctx.beginPath();
  ctx.moveTo(x - starR, y);
  ctx.lineTo(x + starR, y);
  ctx.moveTo(x, y - starR * 0.85);
  ctx.lineTo(x, y + starR * 0.85);
  ctx.moveTo(x - starR * 0.55, y - starR * 0.55);
  ctx.lineTo(x + starR * 0.55, y + starR * 0.55);
  ctx.moveTo(x + starR * 0.55, y - starR * 0.55);
  ctx.lineTo(x - starR * 0.55, y + starR * 0.55);
  ctx.stroke();

  // Shockwave rings
  ctx.strokeStyle = colorA;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.95, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawAnimeSpeedLines(
  ctx: CanvasRenderingContext2D,
  time: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 22; i++) {
    const y = (i / 22) * WORLD_H;
    const offset = ((time * 2100 + i * 113) % 420) - 120;
    ctx.beginPath();
    ctx.moveTo(offset + 280, y);
    ctx.lineTo(offset + 640, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTwilightCometsAndEmbers(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Sweeping twilight comets across upper right sky
  for (let i = 0; i < 3; i++) {
    const t = ((time * 0.28 + i * 0.37) % 1);
    const cx = 460 + t * 920;
    const cy = 48 + i * 44 + t * 140;
    const alpha = Math.sin(t * Math.PI) * 0.72;

    const grad = ctx.createLinearGradient(cx - 160, cy - 28, cx, cy);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    grad.addColorStop(0.65, i === 1 ? 'rgba(244, 114, 182, 0.55)' : 'rgba(125, 211, 252, 0.55)');
    grad.addColorStop(1, '#ffffff');

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = grad;
    ctx.lineWidth = i === 0 ? 3.2 : 2.1;
    ctx.beginPath();
    ctx.moveTo(cx - 160, cy - 28);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, i === 0 ? 3.5 : 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rising golden/crimson battle embers
  for (let i = 0; i < 28; i++) {
    const seed = i * 47.3;
    const life = (time * 0.35 + (i % 7) * 0.14) % 1;
    const ex = 360 + ((seed * 31) % 900) + Math.sin(time * 2.5 + i) * 24;
    const ey = WORLD_H - life * 540;
    ctx.globalAlpha = Math.sin(life * Math.PI) * 0.65;
    ctx.fillStyle = i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#fb7185' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(ex, ey, 1.8 + (i % 3) * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawScaledActor(
  ctx: CanvasRenderingContext2D,
  actor: FighterEntity,
  scale: number,
  time: number,
  opacity = 1
) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(actor.x, actor.y);
  ctx.scale(scale, scale);
  ctx.translate(-actor.x, -actor.y);
  drawGroundShadow(ctx, actor);
  drawFighter(ctx, actor, time);
  ctx.restore();
}

function makeBeamOrOrb(
  id: number,
  owner: 'p1' | 'p2',
  x: number,
  y: number,
  dir: 1 | -1,
  kind: Projectile['kind'],
  color: string,
  coreColor: string,
  radius: number
): Projectile {
  const cached = projectileCache.get(id);
  if (cached) {
    cached.owner = owner;
    cached.x = x;
    cached.y = y;
    cached.vx = dir * 600;
    cached.radius = radius;
    cached.color = color;
    cached.coreColor = coreColor;
    cached.kind = kind;
    return cached;
  }
  const proj: Projectile = {
    id,
    owner,
    x,
    y,
    vx: dir * 600,
    radius,
    damage: 0,
    color,
    coreColor,
    kind,
    life: 1,
    maxLife: 1,
    isRage: true,
    hitApplied: false,
  };
  projectileCache.set(id, proj);
  return proj;
}

export function getTitleIntroMeta(elapsedTime: number): IntroSceneMeta {
  const loopT = ((elapsedTime % TOTAL_LOOP) + TOTAL_LOOP) % TOTAL_LOOP;
  const index = Math.min(4, Math.floor(loopT / SCENE_DURATION));
  return {
    index,
    total: 5,
    label: SCENE_TITLES[index],
    progress: loopT / TOTAL_LOOP,
  };
}

export function renderTitleBattleVideo(
  ctx: CanvasRenderingContext2D,
  elapsedTime: number,
  assets: TitleIntroAssets
) {
  const loopT = ((elapsedTime % TOTAL_LOOP) + TOTAL_LOOP) % TOTAL_LOOP;
  const sceneIdx = Math.min(4, Math.floor(loopT / SCENE_DURATION));
  const st = loopT - sceneIdx * SCENE_DURATION; // 0 .. 6.0s inside current scene

  ctx.save();
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Subtle camera pan & zoom like an anime opening video reel
  const camZoom =
    sceneIdx === 0
      ? 1.04 + Math.sin(st * 0.55) * 0.04
      : sceneIdx === 1
      ? 1.03 + (st / SCENE_DURATION) * 0.06
      : sceneIdx === 2
      ? 1.05 - (st / SCENE_DURATION) * 0.04
      : 1.02 + Math.sin((st / SCENE_DURATION) * Math.PI) * 0.08;

  const impactPulse =
    (sceneIdx === 0 && st > 2.2 && st < 4.8) ||
    (sceneIdx === 3 && st > 2.0 && st < 5.2)
      ? Math.sin(elapsedTime * 48) * 3.5
      : 0;

  ctx.translate(WORLD_W / 2 + impactPulse, WORLD_H / 2 + impactPulse * 0.5);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-WORLD_W / 2, -WORLD_H / 2);

  // 1. Dynamic Stage Backdrop per Chapter
  const bgImg =
    sceneIdx === 0
      ? assets.keyArt ?? assets.temple
      : sceneIdx === 1
      ? assets.eclipse ?? assets.keyArt
      : sceneIdx === 2
      ? assets.temple ?? assets.keyArt
      : assets.eclipse ?? assets.keyArt;

  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = sceneIdx === 0 ? 0.58 : 0.46;
    const panX = Math.sin(elapsedTime * 0.22) * 24;
    ctx.drawImage(bgImg, -48 + panX, -32, WORLD_W + 96, WORLD_H + 64);
    ctx.restore();
  }

  // Deep atmospheric arena wash
  const washCanvas = getSkyWashCanvas();
  if (washCanvas) {
    ctx.drawImage(washCanvas, -60, -40);
  }

  // Arena horizon & perspective floor
  ctx.strokeStyle = sceneIdx % 2 === 0 ? 'rgba(251, 191, 36, 0.24)' : 'rgba(244, 63, 94, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-60, GROUND_Y + 4);
  ctx.lineTo(WORLD_W + 60, GROUND_Y + 4);
  ctx.stroke();

  drawTwilightCometsAndEmbers(ctx, elapsedTime);

  // 2. Scene Choreography — Goku & All Heroes Clashing With Villains
  if (sceneIdx === 0) {
    // SCENE 1: GOKU LEADS AGAINST FRIEZA & MADARA UCHIHA (+ Gojo vs Sukuna in air)
    const rushP = Math.min(1, st / 1.4);
    const beamPhase = st >= 2.1;

    // Background aerial clash: Gojo vs Sukuna
    const gojoAirY = 390 + Math.sin(elapsedTime * 5) * 14;
    const sukunaAirY = 385 + Math.cos(elapsedTime * 5) * 14;
    drawScaledActor(
      ctx,
      makeActor('gojo', 'p1', 595 + Math.sin(st * 2.5) * 22, gojoAirY, 1, 'special', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.66,
      elapsedTime,
      0.85
    );
    drawScaledActor(
      ctx,
      makeActor('sukuna', 'p2', 1110 - Math.sin(st * 2.5) * 22, sukunaAirY, -1, 'jab3', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.66,
      elapsedTime,
      0.85
    );

    if (!beamPhase) {
      // High-speed melee & dash exchange: Goku vs Frieza
      const gokuX = 610 + rushP * 175 + Math.sin(st * 14) * 18;
      const friezaX = 1040 - rushP * 155 + Math.cos(st * 14) * 16;
      const gokuState: ActionState =
        st < 0.7 ? 'dash' : Math.floor(st * 5) % 3 === 0 ? 'jab1' : Math.floor(st * 5) % 3 === 1 ? 'jab2' : 'kick';
      const friezaState: ActionState = Math.floor(st * 4) % 2 === 0 ? 'jab3' : 'guard';

      drawScaledActor(
        ctx,
        makeActor('goku', 'p1', gokuX, GROUND_Y, 1, gokuState, elapsedTime, {
          rage: MAX_RAGE,
        }),
        1.12,
        elapsedTime
      );
      drawScaledActor(
        ctx,
        makeActor('frieza', 'p2', friezaX, GROUND_Y - 12, -1, friezaState, elapsedTime, {
          rage: MAX_RAGE,
        }),
        1.08,
        elapsedTime
      );

      if (st > 0.65) {
        drawClashBurst(ctx, (gokuX + friezaX) / 2, GROUND_Y - 95, 36 + Math.sin(st * 22) * 10, '#fde047', '#a855f7', elapsedTime);
      }
    } else {
      // KAMEHAMEHA vs PERFECT SUSANOO BEAM CLASH!
      const gokuX = 635;
      const madaraX = 1125;
      drawAnimeSpeedLines(ctx, elapsedTime, '#38bdf8', 0.24);

      drawScaledActor(
        ctx,
        makeActor('goku', 'p1', gokuX, GROUND_Y, 1, 'rage', elapsedTime, { rage: MAX_RAGE }),
        1.15,
        elapsedTime
      );
      drawScaledActor(
        ctx,
        makeActor('madara', 'p2', madaraX, GROUND_Y, -1, 'rage', elapsedTime, { rage: MAX_RAGE }),
        1.15,
        elapsedTime
      );

      // Frieza hovering above firing Death Orb
      drawScaledActor(
        ctx,
        makeActor('frieza', 'p2', 935, GROUND_Y - 165 + Math.sin(st * 4) * 10, -1, 'special', elapsedTime, {
          rage: MAX_RAGE,
        }),
        0.78,
        elapsedTime,
        0.92
      );

      const clashX = 885 + Math.sin(st * 16) * 20;
      const clashY = GROUND_Y - 96;
      drawProjectile(
        ctx,
        makeBeamOrOrb(1, 'p1', clashX, clashY, 1, 'beam', '#38bdf8', '#fde047', 42),
        elapsedTime
      );
      drawProjectile(
        ctx,
        makeBeamOrOrb(2, 'p2', clashX, clashY, -1, 'beam', '#6366f1', '#f43f5e', 38),
        elapsedTime
      );
      drawClashBurst(ctx, clashX, clashY, 64, '#fde047', '#38bdf8', elapsedTime);
    }
  } else if (sceneIdx === 1) {
    // SCENE 2: HEROES ALLIANCE (Naruto, Luffy, Yuji, Deku) vs AKATSUKI & CURSES (Itachi, Sukuna, Shigaraki, Muzan)
    drawAnimeSpeedLines(ctx, elapsedTime, '#fb923c', 0.18);

    // Midground clash: Deku vs Muzan
    drawScaledActor(
      ctx,
      makeActor('deku', 'p1', 550 + Math.sin(st * 3) * 28, GROUND_Y - 135, 1, 'kick', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.72,
      elapsedTime,
      0.86
    );
    drawScaledActor(
      ctx,
      makeActor('muzan', 'p2', 900 - Math.sin(st * 3) * 20, GROUND_Y - 130, -1, 'special', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.72,
      elapsedTime,
      0.86
    );

    // Foreground left Heroes surging right
    const surge = Math.sin((st / SCENE_DURATION) * Math.PI) * 45;
    drawScaledActor(
      ctx,
      makeActor('naruto', 'p1', 565 + surge, GROUND_Y, 1, st > 3 ? 'rage' : 'jab3', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.04,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('luffy', 'p1', 705 + surge * 0.9, GROUND_Y - 42 - Math.abs(Math.sin(st * 5)) * 28, 1, 'kick', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.08,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('yuji', 'p1', 645 + surge * 0.7, GROUND_Y + 12, 1, 'jab2', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.0,
      elapsedTime
    );

    // Foreground right Villains clashing left
    drawScaledActor(
      ctx,
      makeActor('itachi', 'p2', 1125 - surge * 0.6, GROUND_Y, -1, 'rage', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.08,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('sukuna', 'p2', 955 - surge * 0.85, GROUND_Y, -1, 'special', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.08,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('shigaraki', 'p2', 1040 - surge * 0.5, GROUND_Y + 14, -1, 'jab3', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.98,
      elapsedTime
    );

    // Flying Rasenshuriken & Malevolent Slash clash
    const slashX = 835 + Math.sin(st * 9) * 28;
    drawProjectile(ctx, makeBeamOrOrb(3, 'p1', slashX - 24, GROUND_Y - 90, 1, 'supernova', '#fb923c', '#fef08a', 34), elapsedTime);
    drawProjectile(ctx, makeBeamOrOrb(4, 'p2', slashX + 24, GROUND_Y - 90, -1, 'slash', '#ef4444', '#ffffff', 40), elapsedTime);
    drawClashBurst(ctx, slashX, GROUND_Y - 90, 48, '#fb923c', '#ef4444', elapsedTime);
  } else if (sceneIdx === 2) {
    // SCENE 3: STAND USERS, SHADOW MONARCH & DEMON SLAYERS (Jotaro, Jin-Woo, Tanjiro, Zoro vs DIO, Beru, Hisoka, Kira)
    drawAnimeSpeedLines(ctx, elapsedTime, '#a855f7', 0.2);

    // Midground sword duel: Zoro vs Hisoka
    drawScaledActor(
      ctx,
      makeActor('zoro', 'p1', 600 + Math.sin(st * 4) * 30, GROUND_Y - 140, 1, 'special', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.7,
      elapsedTime,
      0.86
    );
    drawScaledActor(
      ctx,
      makeActor('hisoka', 'p2', 1020 - Math.sin(st * 4) * 30, GROUND_Y - 140, -1, 'jab2', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.7,
      elapsedTime,
      0.86
    );

    // Foreground: Jotaro vs DIO (Stands Active!) + Jin-Woo vs Beru (Shadow Armies!) + Tanjiro
    const sway = Math.sin(st * 6) * 20;
    drawScaledActor(
      ctx,
      makeActor('jinwoo', 'p1', 550, GROUND_Y, 1, 'rage', elapsedTime, { rage: MAX_RAGE }),
      1.02,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('jotaro', 'p1', 725 + sway, GROUND_Y, 1, 'jab3', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.1,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('tanjiro', 'p1', 640, GROUND_Y + 14, 1, 'special', elapsedTime, { rage: MAX_RAGE }),
      0.98,
      elapsedTime
    );

    drawScaledActor(
      ctx,
      makeActor('dio', 'p2', 935 - sway, GROUND_Y, -1, 'jab3', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.1,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('beru', 'p2', 1125, GROUND_Y, -1, 'rage', elapsedTime, { rage: MAX_RAGE }),
      1.04,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('kira', 'p2', 1030, GROUND_Y + 14, -1, 'special', elapsedTime, { rage: MAX_RAGE }),
      0.96,
      elapsedTime
    );

    // ORA vs MUDA golden/violet clash wave
    drawClashBurst(ctx, 830, GROUND_Y - 86, 52 + Math.sin(st * 20) * 10, '#facc15', '#8b5cf6', elapsedTime);
  } else if (sceneIdx === 3) {
    // SCENE 4: RIMURU TEMPEST & ICHIGO KUROSAKI VS ANOS VOLDIGOAD & SASUKE UCHIHA
    drawAnimeSpeedLines(ctx, elapsedTime, '#38bdf8', 0.22);

    const clashWave = Math.sin(st * 3.8) * 26;
    // Aerial clash: Rimuru vs Anos Voldigoad
    drawScaledActor(
      ctx,
      makeActor('rimuru', 'p1', 595 + clashWave, GROUND_Y - 140 + Math.sin(st * 4) * 10, 1, 'rage', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.88,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('anos', 'p2', 1085 - clashWave, GROUND_Y - 140 + Math.cos(st * 4) * 10, -1, 'rage', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.88,
      elapsedTime
    );

    // Foreground sword & Chidori clash: Ichigo vs Sasuke
    drawScaledActor(
      ctx,
      makeActor('ichigo', 'p1', 690 + clashWave * 0.9, GROUND_Y, 1, 'special', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.1,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('sasuke', 'p2', 975 - clashWave * 0.9, GROUND_Y, -1, 'special', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.1,
      elapsedTime
    );

    drawProjectile(
      ctx,
      makeBeamOrOrb(7, 'p1', 835, GROUND_Y - 86, 1, 'slash', '#dc2626', '#fca5a5', 42),
      elapsedTime
    );
    drawProjectile(
      ctx,
      makeBeamOrOrb(8, 'p2', 845, GROUND_Y - 86, -1, 'beam', '#7c3aed', '#38bdf8', 38),
      elapsedTime
    );
    drawClashBurst(ctx, 840, GROUND_Y - 86, 58 + Math.sin(st * 24) * 10, '#38bdf8', '#ef4444', elapsedTime);
  } else {
    // SCENE 5: GRAND ALL-STAR FINALE — Goku & Heroes Assemble Strike vs Villains
    drawAnimeSpeedLines(ctx, elapsedTime, '#fbbf24', 0.25);

    const charge = Math.min(1, st / 2.2);
    // Midground airborne Heroes vs Villains
    drawScaledActor(
      ctx,
      makeActor('levi', 'p1', 540 + charge * 45, 360 + Math.sin(st * 6) * 15, 1, 'kick', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.68,
      elapsedTime,
      0.9
    );
    drawScaledActor(
      ctx,
      makeActor('killua', 'p1', 645 + charge * 40, 415 + Math.cos(st * 7) * 12, 1, 'dash', elapsedTime, {
        rage: MAX_RAGE,
      }),
      0.68,
      elapsedTime,
      0.9
    );
    drawScaledActor(
      ctx,
      makeActor('bradley', 'p2', 1045 - charge * 35, 390, -1, 'special', elapsedTime, { rage: MAX_RAGE }),
      0.68,
      elapsedTime,
      0.9
    );
    drawScaledActor(
      ctx,
      makeActor('light', 'p2', 1150, 355 + Math.sin(st * 3) * 10, -1, 'rage', elapsedTime, { rage: MAX_RAGE }),
      0.68,
      elapsedTime,
      0.9
    );

    // Foreground Heroes Assembly (Goku leading Giorno & Edward)
    drawScaledActor(
      ctx,
      makeActor('edward', 'p1', 530 + charge * 25, GROUND_Y + 10, 1, 'special', elapsedTime, { rage: MAX_RAGE }),
      0.98,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('giorno', 'p1', 610 + charge * 20, GROUND_Y, 1, 'rage', elapsedTime, { rage: MAX_RAGE }),
      1.02,
      elapsedTime
    );
    // Goku soaring center-left firing ultimate Kamehameha!
    drawScaledActor(
      ctx,
      makeActor('goku', 'p1', 705 + charge * 20, GROUND_Y - 56, 1, 'rage', elapsedTime, {
        rage: MAX_RAGE,
      }),
      1.18,
      elapsedTime
    );

    // Foreground Villains Assembly (Eren, Shisui, Madara)
    drawScaledActor(
      ctx,
      makeActor('eren', 'p2', 1010 - charge * 25, GROUND_Y, -1, 'rage', elapsedTime, { rage: MAX_RAGE }),
      1.14,
      elapsedTime
    );
    drawScaledActor(
      ctx,
      makeActor('shisui', 'p2', 1135 - charge * 20, GROUND_Y, -1, 'special', elapsedTime, { rage: MAX_RAGE }),
      1.06,
      elapsedTime
    );

    // Grand Ultimate Clash Beam
    const clashX = 875;
    const clashY = GROUND_Y - 120;
    drawProjectile(ctx, makeBeamOrOrb(5, 'p1', clashX, clashY, 1, 'beam', '#fbbf24', '#38bdf8', 46), elapsedTime);
    drawProjectile(ctx, makeBeamOrOrb(6, 'p2', clashX, clashY, -1, 'beam', '#ef4444', '#10b981', 42), elapsedTime);
    drawClashBurst(ctx, clashX, clashY, 68 + Math.sin(st * 28) * 12, '#fde047', '#ef4444', elapsedTime);
  }

  // 3. Anime Cut Flash Transition at the very start & end of each 6-second scene
  let flashAlpha = 0;
  if (st < 0.32) {
    flashAlpha = (1 - st / 0.32) * 0.52;
  } else if (st > SCENE_DURATION - 0.28) {
    flashAlpha = ((st - (SCENE_DURATION - 0.28)) / 0.28) * 0.52;
  }
  if (flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 250, 240, ${flashAlpha})`;
    ctx.fillRect(-80, -60, WORLD_W + 160, WORLD_H + 120);
  }

  ctx.restore();

  // 4. Subtle Cinematic Anime Opening Letterbox Bars (16:9 / 21:9 video feel)
  ctx.save();
  ctx.fillStyle = '#05070b';
  ctx.fillRect(0, 0, WORLD_W, 18);
  ctx.fillRect(0, WORLD_H - 18, WORLD_W, 18);
  ctx.restore();
}

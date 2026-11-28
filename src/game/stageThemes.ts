import { GROUND_Y, WORLD_H, WORLD_W } from './engine';
import { FighterId, FighterProfile } from './roster';

export type StageThemeId =
  | 'tournament_of_power'
  | 'training_dojo'
  | 'rocky_wasteland'
  | 'cosmic_arena'
  | 'dojo'
  | 'arena'
  | 'ruined_city'
  | 'walled_fortress'
  | 'cairo_night'
  | 'shadow_dungeon'
  | 'astral_citadel';

export type StageSelectionMode = 'random' | 'p1' | 'p2' | StageThemeId;

export interface StageThemeMeta {
  id: StageThemeId;
  name: string;
  shortName: string;
  subtitle: string;
  worlds: string;
  accentColor: string;
}

export const STAGE_THEMES: readonly StageThemeMeta[] = [
  {
    id: 'tournament_of_power',
    name: 'Tournament of Power',
    shortName: 'Tournament of Power',
    subtitle: 'World of Void · Null Realm Sundial Ring',
    worlds: 'Dragon Ball Super · 12 Universes',
    accentColor: '#10b981',
  },
  {
    id: 'training_dojo',
    name: 'Training Dojo',
    shortName: 'Training Dojo',
    subtitle: 'Sunlit Shoji Screens & Hardwood Tatami',
    worlds: 'Martial Arts Hall',
    accentColor: '#eab308',
  },
  {
    id: 'rocky_wasteland',
    name: 'Rocky Wasteland',
    shortName: 'Wasteland',
    subtitle: 'Jagged Canyon Mesas & Cracked Earth',
    worlds: 'Desert Badlands',
    accentColor: '#f97316',
  },
  {
    id: 'cosmic_arena',
    name: 'Cosmic Arena',
    shortName: 'Cosmic Arena',
    subtitle: 'Nebula Starfield & Orbital Ring',
    worlds: 'Deep Space Void',
    accentColor: '#22d3ee',
  },
  {
    id: 'dojo',
    name: 'Shinobi Dojo & Temple',
    shortName: 'Shinobi Dojo',
    subtitle: 'Lantern Courtyard & Pagoda Ridge',
    worlds: 'Naruto · Demon Slayer',
    accentColor: '#f59e0b',
  },
  {
    id: 'arena',
    name: 'World Tournament Arena',
    shortName: 'Tournament Ring',
    subtitle: 'Grand Martial Arts Ring',
    worlds: 'Dragon Ball · One Piece · HxH',
    accentColor: '#38bdf8',
  },
  {
    id: 'ruined_city',
    name: 'Shattered Ruined City',
    shortName: 'Ruined City',
    subtitle: 'Broken Skyline & Cursed Moon',
    worlds: 'Jujutsu Kaisen · MHA · Death Note',
    accentColor: '#f43f5e',
  },
  {
    id: 'walled_fortress',
    name: 'Shiganshina Fortress Wall',
    shortName: 'Fortress Wall',
    subtitle: 'Colossal Ramparts & Steam',
    worlds: 'Attack on Titan · Fullmetal Alchemist',
    accentColor: '#fb923c',
  },
  {
    id: 'cairo_night',
    name: 'Midnight Stand Skyline',
    shortName: 'Midnight City',
    subtitle: 'Clocktower & Starlit Bridge',
    worlds: "JoJo's Bizarre Adventure",
    accentColor: '#facc15',
  },
  {
    id: 'shadow_dungeon',
    name: 'Shadow Monarch Gate',
    shortName: 'Dungeon Gate',
    subtitle: 'S-Rank Abyssal Mana Cavern',
    worlds: 'Solo Leveling',
    accentColor: '#a855f7',
  },
  {
    id: 'astral_citadel',
    name: 'Demon King & Soul Citadel',
    shortName: 'Astral Citadel',
    subtitle: 'Crimson Eclipse & Arcane Spire',
    worlds: 'Tensura · Misfit · Bleach',
    accentColor: '#38bdf8',
  },
] as const;

const FIGHTER_HOME_THEME: Record<FighterId, StageThemeId> = {
  // Dragon Ball, One Piece, Hunter x Hunter -> Grand Tournament Arena & Tournament of Power
  goku: 'arena',
  vegeta: 'tournament_of_power',
  whis: 'tournament_of_power',
  beerus: 'tournament_of_power',
  zeno: 'tournament_of_power',
  frieza: 'cosmic_arena',
  luffy: 'arena',
  zoro: 'training_dojo',
  killua: 'arena',
  hisoka: 'arena',

  // Naruto, Uchiha Clan, Demon Slayer -> Shinobi Dojo & Temple
  naruto: 'dojo',
  jiraiya: 'dojo',
  pain: 'ruined_city',
  madara: 'rocky_wasteland',
  itachi: 'dojo',
  shisui: 'dojo',
  obito: 'rocky_wasteland',
  sasuke: 'dojo',
  tanjiro: 'training_dojo',
  muzan: 'dojo',

  // Jujutsu Kaisen, My Hero Academia, Death Note -> Shattered Ruined City
  gojo: 'ruined_city',
  yuji: 'ruined_city',
  sukuna: 'ruined_city',
  deku: 'ruined_city',
  shigaraki: 'ruined_city',
  light: 'ruined_city',

  // Attack on Titan, Fullmetal Alchemist -> Shiganshina Walled Fortress
  levi: 'walled_fortress',
  eren: 'walled_fortress',
  edward: 'walled_fortress',
  bradley: 'walled_fortress',

  // JoJo's Bizarre Adventure -> Midnight Stand Skyline
  jotaro: 'cairo_night',
  giorno: 'cairo_night',
  dio: 'cairo_night',
  kira: 'cairo_night',

  // Solo Leveling -> Shadow Monarch Dungeon Gate
  jinwoo: 'shadow_dungeon',
  beru: 'shadow_dungeon',

  // Tensura, Bleach, Misfit of Demon King Academy, Black Clover -> Demon King & Soul Citadel
  rimuru: 'astral_citadel',
  ichigo: 'astral_citadel',
  aizen: 'astral_citadel',
  ulquiorra: 'astral_citadel',
  asta: 'astral_citadel',
  anos: 'cosmic_arena',

  // New Dragon Ball Z / Super Heroes & Villains
  gohan: 'tournament_of_power',
  trunks: 'ruined_city',
  piccolo: 'rocky_wasteland',
  broly: 'rocky_wasteland',
  cell: 'arena',
  kidbuu: 'cosmic_arena',
  gokublack: 'ruined_city',

  // New Naruto, Demon Slayer, JJK, One Piece, OPM, HxH, MHA fighters
  kakashi: 'dojo',
  minato: 'dojo',
  yuta: 'ruined_city',
  megumi: 'shadow_dungeon',
  rengoku: 'training_dojo',
  saitama: 'ruined_city',
  allmight: 'arena',
  allforone: 'ruined_city',
  kaido: 'arena',
  blackbeard: 'cosmic_arena',
  meruem: 'rocky_wasteland',
};

export function getHomeWorldTheme(fighter: FighterProfile): StageThemeId {
  return FIGHTER_HOME_THEME[fighter.id] ?? 'arena';
}

export function getStageThemeMeta(id: StageThemeId): StageThemeMeta {
  return STAGE_THEMES.find((t) => t.id === id) ?? STAGE_THEMES[0];
}

export function pickRandomStageTheme(excludeId?: StageThemeId): StageThemeId {
  const pool =
    excludeId && STAGE_THEMES.length > 1
      ? STAGE_THEMES.filter((t) => t.id !== excludeId)
      : STAGE_THEMES;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return pick ? pick.id : 'training_dojo';
}

const STAGE_PAD_X = 60;
const STAGE_PAD_Y = 40;
const STAGE_CACHE_W = WORLD_W + STAGE_PAD_X * 2;
const STAGE_CACHE_H = WORLD_H + STAGE_PAD_Y * 2;
const FLOOR_TOP_Y = GROUND_Y - 14;
const FLOOR_CACHE_H = WORLD_H - FLOOR_TOP_Y + 60;

interface CachedStageLayer {
  key: string;
  canvas: HTMLCanvasElement;
}

let backdropCache: CachedStageLayer | null = null;
let floorCache: CachedStageLayer | null = null;

function isImgReady(img: HTMLImageElement | null): img is HTMLImageElement {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

function renderStaticBackdropToCanvas(
  ctx: CanvasRenderingContext2D,
  theme: StageThemeId,
  isEclipseRound: boolean,
  templeImg: HTMLImageElement | null,
  eclipseImg: HTMLImageElement | null
) {
  ctx.save();
  ctx.translate(STAGE_PAD_X, STAGE_PAD_Y);

  // Base sky / interior gradient per stage theme
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  if (theme === 'tournament_of_power') {
    sky.addColorStop(0, '#040812');
    sky.addColorStop(0.42, isEclipseRound ? '#2a0d2e' : '#08272a');
    sky.addColorStop(0.78, isEclipseRound ? '#1a0a20' : '#0d1a2e');
    sky.addColorStop(1, '#04060d');
  } else if (theme === 'training_dojo') {
    sky.addColorStop(0, isEclipseRound ? '#2a1510' : '#2a1c12');
    sky.addColorStop(0.54, isEclipseRound ? '#572219' : '#6e4526');
    sky.addColorStop(1, '#1c120c');
  } else if (theme === 'rocky_wasteland') {
    sky.addColorStop(0, isEclipseRound ? '#1f0b18' : '#312346');
    sky.addColorStop(0.45, isEclipseRound ? '#7c2020' : '#b8542a');
    sky.addColorStop(0.85, isEclipseRound ? '#4a1816' : '#e08b44');
    sky.addColorStop(1, '#26140d');
  } else if (theme === 'cosmic_arena') {
    sky.addColorStop(0, '#030510');
    sky.addColorStop(0.5, isEclipseRound ? '#1d0724' : '#09102b');
    sky.addColorStop(1, '#040611');
  } else if (theme === 'dojo') {
    sky.addColorStop(0, isEclipseRound ? '#1b0912' : '#1b1429');
    sky.addColorStop(0.52, isEclipseRound ? '#4c111e' : '#5b2a29');
    sky.addColorStop(1, '#111018');
  } else if (theme === 'arena') {
    sky.addColorStop(0, isEclipseRound ? '#1a0c24' : '#0f2042');
    sky.addColorStop(0.55, isEclipseRound ? '#4b1636' : '#254b7c');
    sky.addColorStop(1, '#0d1322');
  } else if (theme === 'ruined_city') {
    sky.addColorStop(0, '#070a14');
    sky.addColorStop(0.52, isEclipseRound ? '#320d1d' : '#1b1530');
    sky.addColorStop(1, '#08090f');
  } else if (theme === 'walled_fortress') {
    sky.addColorStop(0, '#1e1616');
    sky.addColorStop(0.55, isEclipseRound ? '#4c1816' : '#573623');
    sky.addColorStop(1, '#141112');
  } else if (theme === 'cairo_night') {
    sky.addColorStop(0, '#08071b');
    sky.addColorStop(0.52, isEclipseRound ? '#2a0f31' : '#1d1445');
    sky.addColorStop(1, '#090915');
  } else if (theme === 'shadow_dungeon') {
    sky.addColorStop(0, '#050612');
    sky.addColorStop(0.55, isEclipseRound ? '#240b38' : '#180d36');
    sky.addColorStop(1, '#05050d');
  } else {
    sky.addColorStop(0, '#090616');
    sky.addColorStop(0.54, isEclipseRound ? '#3f0c20' : '#1e113a');
    sky.addColorStop(1, '#080711');
  }

  ctx.fillStyle = sky;
  ctx.fillRect(-STAGE_PAD_X, -STAGE_PAD_Y, STAGE_CACHE_W, STAGE_CACHE_H);

  // Subtle atmospheric texture blending from bundled high-res stage art where fitting
  const baseTex =
    theme === 'dojo' || theme === 'arena' || theme === 'training_dojo'
      ? templeImg
      : theme === 'cosmic_arena' || theme === 'rocky_wasteland' || theme === 'tournament_of_power'
      ? null
      : eclipseImg;
  if (isImgReady(baseTex)) {
    ctx.save();
    ctx.globalAlpha =
      theme === 'dojo'
        ? 0.42
        : theme === 'training_dojo'
        ? 0.14
        : theme === 'ruined_city'
        ? 0.24
        : 0.16;
    ctx.drawImage(baseTex, -40, -30, WORLD_W + 80, WORLD_H + 60);
    ctx.restore();
  }

  // Static architectural landmarks & backgrounds
  if (theme === 'tournament_of_power') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const voidGlow = ctx.createRadialGradient(640, 210, 30, 640, 210, 560);
    voidGlow.addColorStop(0, isEclipseRound ? 'rgba(244, 63, 94, 0.34)' : 'rgba(16, 185, 129, 0.32)');
    voidGlow.addColorStop(0.45, isEclipseRound ? 'rgba(139, 92, 246, 0.22)' : 'rgba(56, 189, 248, 0.18)');
    voidGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = voidGlow;
    ctx.beginPath();
    ctx.ellipse(640, 210, 560, 290, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(640, 132, 220, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Central Tournament Sundial Pillar
    const pillarGrad = ctx.createLinearGradient(585, 190, 695, GROUND_Y);
    pillarGrad.addColorStop(0, '#0f3f3a');
    pillarGrad.addColorStop(0.5, '#0b2229');
    pillarGrad.addColorStop(1, '#071219');
    ctx.fillStyle = pillarGrad;
    ctx.beginPath();
    ctx.moveTo(604, 235);
    ctx.lineTo(676, 235);
    ctx.lineTo(698, GROUND_Y);
    ctx.lineTo(582, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isEclipseRound ? '#fb7185' : '#34d399';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(616, 255, 48, GROUND_Y - 265);

    ctx.globalCompositeOperation = 'lighter';
    const sunBeam = ctx.createLinearGradient(640, GROUND_Y, 640, 60);
    sunBeam.addColorStop(0, isEclipseRound ? 'rgba(244, 63, 94, 0.5)' : 'rgba(16, 185, 129, 0.55)');
    sunBeam.addColorStop(0.55, 'rgba(250, 204, 21, 0.3)');
    sunBeam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sunBeam;
    ctx.fillRect(626, 60, 28, GROUND_Y - 60);

    // Grounded static perimeter Kachi-Katchin ruins
    ctx.globalCompositeOperation = 'source-over';
    const staticPillars = [
      { x: 110, w: 64, h: 250 },
      { x: 375, w: 42, h: 115 },
      { x: 905, w: 44, h: 120 },
      { x: 1170, w: 66, h: 260 },
    ];
    for (const p of staticPillars) {
      ctx.fillStyle = '#0f292e';
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x - p.w * 0.5, GROUND_Y);
      ctx.lineTo(p.x - p.w * 0.42, GROUND_Y - p.h);
      ctx.lineTo(p.x + p.w * 0.12, GROUND_Y - p.h - 14);
      ctx.lineTo(p.x + p.w * 0.48, GROUND_Y - p.h + 12);
      ctx.lineTo(p.x + p.w * 0.52, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme === 'training_dojo') {
    ctx.save();
    const wallTop = 105;
    ctx.fillStyle = '#23160e';
    ctx.fillRect(-40, 0, WORLD_W + 80, wallTop);

    const panelCount = 6;
    const panelW = 178;
    const startX = 106;
    for (let i = 0; i < panelCount; i++) {
      const px = startX + i * panelW;
      const shojiGrad = ctx.createLinearGradient(px, wallTop + 18, px, GROUND_Y - 40);
      shojiGrad.addColorStop(0, isEclipseRound ? 'rgba(220, 80, 50, 0.38)' : 'rgba(253, 224, 154, 0.42)');
      shojiGrad.addColorStop(0.65, isEclipseRound ? 'rgba(130, 38, 28, 0.25)' : 'rgba(217, 152, 72, 0.26)');
      shojiGrad.addColorStop(1, 'rgba(35, 20, 12, 0.5)');
      ctx.fillStyle = shojiGrad;
      ctx.fillRect(px + 8, wallTop + 14, panelW - 16, GROUND_Y - wallTop - 42);

      ctx.strokeStyle = 'rgba(38, 22, 14, 0.72)';
      ctx.lineWidth = 3;
      ctx.strokeRect(px + 8, wallTop + 14, panelW - 16, GROUND_Y - wallTop - 42);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let gx = px + 44; gx < px + panelW - 16; gx += 36) {
        ctx.moveTo(gx, wallTop + 14);
        ctx.lineTo(gx, GROUND_Y - 28);
      }
      for (let gy = wallTop + 56; gy < GROUND_Y - 36; gy += 48) {
        ctx.moveTo(px + 8, gy);
        ctx.lineTo(px + panelW - 8, gy);
      }
      ctx.stroke();
    }

    ctx.fillStyle = '#1b110b';
    ctx.fillRect(584, wallTop + 20, 112, 232);
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(596, wallTop + 34, 88, 198);
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(640, wallTop + 92, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 42px serif';
    ctx.textAlign = 'center';
    ctx.fillText('武', 640, wallTop + 178);
    ctx.font = 'bold 16px sans-serif';
    ctx.fillStyle = '#78350f';
    ctx.fillText('DOJO', 640, wallTop + 212);

    ctx.fillStyle = '#180f09';
    for (const px of [98, 452, 828, 1182]) {
      ctx.fillRect(px - 14, 0, 28, GROUND_Y);
    }
    ctx.fillRect(-40, wallTop - 8, WORLD_W + 80, 22);

    for (const dx of [186, 1094]) {
      ctx.fillStyle = '#3b2314';
      ctx.fillRect(dx - 8, GROUND_Y - 175, 16, 175);
      ctx.fillStyle = '#5c361e';
      ctx.fillRect(dx - 26, GROUND_Y - 138, 52, 10);
      ctx.fillRect(dx - 22, GROUND_Y - 98, 44, 10);
      ctx.fillStyle = '#1c1009';
      ctx.fillRect(dx - 24, GROUND_Y - 12, 48, 12);
    }

    ctx.globalCompositeOperation = 'lighter';
    for (const bx of [290, 990]) {
      const shaft = ctx.createLinearGradient(bx - 40, wallTop, bx + 110, GROUND_Y);
      shaft.addColorStop(0, isEclipseRound ? 'rgba(239, 68, 68, 0.14)' : 'rgba(253, 224, 71, 0.16)');
      shaft.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(bx - 35, wallTop + 14);
      ctx.lineTo(bx + 65, wallTop + 14);
      ctx.lineTo(bx + 185, GROUND_Y);
      ctx.lineTo(bx + 35, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (theme === 'rocky_wasteland') {
    ctx.save();
    const sunGrad = ctx.createRadialGradient(340, 175, 20, 340, 175, 155);
    sunGrad.addColorStop(0, isEclipseRound ? '#fecaca' : '#fef9c3');
    sunGrad.addColorStop(0.35, isEclipseRound ? 'rgba(239, 68, 68, 0.65)' : 'rgba(251, 146, 60, 0.55)');
    sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(340, 175, 155, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isEclipseRound ? '#2c1114' : '#4a2318';
    ctx.beginPath();
    ctx.moveTo(-40, GROUND_Y);
    ctx.lineTo(-40, 355);
    ctx.lineTo(130, 340);
    ctx.lineTo(220, 270);
    ctx.lineTo(410, 270);
    ctx.lineTo(475, 365);
    ctx.lineTo(740, 385);
    ctx.lineTo(845, 295);
    ctx.lineTo(1060, 295);
    ctx.lineTo(1165, 360);
    ctx.lineTo(WORLD_W + 40, 345);
    ctx.lineTo(WORLD_W + 40, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    const spires = [
      { x: 95, w: 96, h: 285 },
      { x: 265, w: 72, h: 190 },
      { x: 540, w: 60, h: 115 },
      { x: 890, w: 84, h: 215 },
      { x: 1120, w: 120, h: 310 },
    ];
    for (const sp of spires) {
      ctx.fillStyle = isEclipseRound ? '#1c0b0e' : '#2d150e';
      ctx.beginPath();
      ctx.moveTo(sp.x - sp.w * 0.6, GROUND_Y);
      ctx.lineTo(sp.x - sp.w * 0.35, GROUND_Y - sp.h * 0.72);
      ctx.lineTo(sp.x - sp.w * 0.05, GROUND_Y - sp.h);
      ctx.lineTo(sp.x + sp.w * 0.32, GROUND_Y - sp.h * 0.68);
      ctx.lineTo(sp.x + sp.w * 0.6, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = isEclipseRound ? 'rgba(248, 113, 113, 0.32)' : 'rgba(251, 191, 36, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sp.x - sp.w * 0.35, GROUND_Y - sp.h * 0.72);
      ctx.lineTo(sp.x - sp.w * 0.05, GROUND_Y - sp.h);
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme === 'cosmic_arena') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const neb1 = ctx.createRadialGradient(340, 210, 24, 340, 210, 320);
    neb1.addColorStop(0, 'rgba(34, 211, 238, 0.24)');
    neb1.addColorStop(0.45, 'rgba(99, 102, 241, 0.16)');
    neb1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb1;
    ctx.beginPath();
    ctx.arc(340, 210, 320, 0, Math.PI * 2);
    ctx.fill();

    const neb2 = ctx.createRadialGradient(930, 175, 20, 930, 175, 300);
    neb2.addColorStop(0, isEclipseRound ? 'rgba(244, 63, 94, 0.28)' : 'rgba(192, 132, 252, 0.24)');
    neb2.addColorStop(0.5, 'rgba(56, 189, 248, 0.12)');
    neb2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neb2;
    ctx.beginPath();
    ctx.arc(930, 175, 300, 0, Math.PI * 2);
    ctx.fill();

    // Base static background stars (twinkle subset handled per-frame)
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 55; i++) {
      const sx = (i * 193 + 37) % WORLD_W;
      const sy = 18 + ((i * 97) % (GROUND_Y - 60));
      ctx.globalAlpha = 0.45 + (i % 4) * 0.12;
      ctx.fillStyle = i % 5 === 0 ? '#67e8f9' : i % 7 === 0 ? '#e9d5ff' : '#ffffff';
      const sz = i % 6 === 0 ? 3 : 2;
      ctx.fillRect(sx, sy, sz, sz);
    }
    ctx.globalAlpha = 1;

    const px = 960;
    const py = 162;
    const planetGrad = ctx.createRadialGradient(px - 22, py - 24, 12, px, py, 74);
    planetGrad.addColorStop(0, '#67e8f9');
    planetGrad.addColorStop(0.55, '#3b82f6');
    planetGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = planetGrad;
    ctx.beginPath();
    ctx.arc(px, py, 74, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(165, 243, 252, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(px, py + 4, 132, 24, -0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (theme === 'dojo') {
    ctx.save();
    const moonGrad = ctx.createRadialGradient(640, 175, 18, 640, 175, 130);
    moonGrad.addColorStop(0, isEclipseRound ? 'rgba(254, 202, 202, 0.92)' : 'rgba(254, 243, 199, 0.9)');
    moonGrad.addColorStop(0.45, isEclipseRound ? 'rgba(220, 38, 38, 0.35)' : 'rgba(245, 158, 11, 0.25)');
    moonGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(640, 175, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(18, 12, 16, 0.85)';
    for (const px of [120, 320, 960, 1160]) {
      ctx.fillRect(px - 12, 120, 24, GROUND_Y - 120);
    }
    ctx.beginPath();
    ctx.moveTo(40, 155);
    ctx.quadraticCurveTo(640, 188, WORLD_W - 40, 155);
    ctx.lineTo(WORLD_W - 20, 130);
    ctx.quadraticCurveTo(640, 162, 20, 130);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (theme === 'arena') {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 16, 30, 0.72)';
    ctx.beginPath();
    ctx.moveTo(-40, GROUND_Y);
    ctx.lineTo(80, 340);
    ctx.lineTo(1200, 340);
    ctx.lineTo(WORLD_W + 40, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    for (const px of [155, 1125]) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px - 22, 160, 44, GROUND_Y - 160);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(px - 28, 150, 56, 14);
      ctx.fillRect(px - 28, GROUND_Y - 16, 56, 16);
    }
    ctx.restore();
  } else if (theme === 'ruined_city') {
    ctx.save();
    const moonGrad = ctx.createRadialGradient(920, 155, 14, 920, 155, 115);
    moonGrad.addColorStop(0, '#fecdd3');
    moonGrad.addColorStop(0.4, 'rgba(244, 63, 94, 0.45)');
    moonGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(920, 155, 115, 0, Math.PI * 2);
    ctx.fill();

    const buildings = [
      { x: 40, w: 92, h: 360, slant: -18 },
      { x: 155, w: 78, h: 270, slant: 14 },
      { x: 260, w: 110, h: 410, slant: -22 },
      { x: 405, w: 85, h: 230, slant: 10 },
      { x: 760, w: 98, h: 310, slant: -14 },
      { x: 890, w: 118, h: 420, slant: 24 },
      { x: 1040, w: 86, h: 290, slant: -12 },
      { x: 1150, w: 105, h: 380, slant: 16 },
    ];
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      const topY = GROUND_Y - b.h;
      ctx.fillStyle = i % 2 === 0 ? '#0c0f1a' : '#111424';
      ctx.beginPath();
      ctx.moveTo(b.x, GROUND_Y);
      ctx.lineTo(b.x, topY);
      ctx.lineTo(b.x + b.w * 0.48, topY + b.slant);
      ctx.lineTo(b.x + b.w, topY - b.slant * 0.6);
      ctx.lineTo(b.x + b.w, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(244, 63, 94, 0.35)';
      for (let wy = topY + 34; wy < GROUND_Y - 50; wy += 28) {
        if ((wy + i * 17) % 3 !== 0) {
          ctx.fillRect(b.x + 14, wy, 10, 6);
        }
        if ((wy + i * 11) % 2 === 0) {
          ctx.fillRect(b.x + b.w - 28, wy + 6, 10, 6);
        }
      }
    }

    ctx.fillStyle = 'rgba(15, 20, 32, 0.88)';
    ctx.fillRect(-40, GROUND_Y - 95, 420, 18);
    ctx.fillRect(900, GROUND_Y - 95, 420, 18);
    ctx.restore();
  } else if (theme === 'walled_fortress') {
    ctx.save();
    const wallGrad = ctx.createLinearGradient(0, 210, 0, GROUND_Y);
    wallGrad.addColorStop(0, '#2d2422');
    wallGrad.addColorStop(1, '#141010');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-40, 235, WORLD_W + 80, GROUND_Y - 235);

    ctx.fillStyle = '#1b1514';
    for (let x = 20; x < WORLD_W; x += 140) {
      ctx.fillRect(x, 212, 68, 28);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x + 22, 240, 18, GROUND_Y - 240);
      ctx.fillStyle = '#1b1514';
    }
    ctx.restore();
  } else if (theme === 'cairo_night') {
    ctx.save();
    ctx.fillStyle = '#fef08a';
    for (let i = 0; i < 36; i++) {
      const sx = (i * 197 + 43) % WORLD_W;
      const sy = 28 + ((i * 89) % 260);
      ctx.globalAlpha = 0.45 + (i % 3) * 0.2;
      ctx.fillRect(sx, sy, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#120e2b';
    ctx.fillRect(585, 165, 110, GROUND_Y - 165);
    ctx.beginPath();
    ctx.moveTo(575, 165);
    ctx.lineTo(640, 95);
    ctx.lineTo(705, 165);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 225, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(640, 225);
    ctx.lineTo(640, 206);
    ctx.stroke();

    ctx.fillStyle = '#171138';
    ctx.fillRect(-40, GROUND_Y - 46, WORLD_W + 80, 10);
    for (let x = 20; x < WORLD_W; x += 90) {
      ctx.fillRect(x, GROUND_Y - 46, 12, 46);
    }
    ctx.restore();
  } else if (theme === 'shadow_dungeon') {
    ctx.save();
    for (const cx of [130, 290, 990, 1150]) {
      ctx.fillStyle = '#140c2b';
      ctx.beginPath();
      ctx.moveTo(cx - 26, GROUND_Y);
      ctx.lineTo(cx, 190);
      ctx.lineTo(cx + 28, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 210, 148, 0, Math.PI * 2);
    ctx.stroke();

    for (const sp of [
      { x: 110, w: 66, h: 350 },
      { x: 250, w: 54, h: 270 },
      { x: 980, w: 56, h: 280 },
      { x: 1110, w: 70, h: 360 },
    ]) {
      ctx.fillStyle = '#110d20';
      ctx.fillRect(sp.x - sp.w / 2, GROUND_Y - sp.h, sp.w, sp.h);
      ctx.beginPath();
      ctx.moveTo(sp.x - sp.w * 0.6, GROUND_Y - sp.h);
      ctx.lineTo(sp.x, GROUND_Y - sp.h - 68);
      ctx.lineTo(sp.x + sp.w * 0.6, GROUND_Y - sp.h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = sp.x < 640 ? 'rgba(56, 189, 248, 0.38)' : 'rgba(239, 68, 68, 0.38)';
      ctx.fillRect(sp.x - 4, GROUND_Y - sp.h + 40, 8, 92);
    }
    ctx.restore();
  }

  if (isEclipseRound) {
    const storm = ctx.createLinearGradient(0, 0, 0, WORLD_H);
    storm.addColorStop(0, 'rgba(69, 10, 10, 0.28)');
    storm.addColorStop(0.65, 'rgba(127, 29, 29, 0.16)');
    storm.addColorStop(1, 'rgba(5, 5, 10, 0.45)');
    ctx.fillStyle = storm;
    ctx.fillRect(-40, -30, WORLD_W + 80, WORLD_H + 60);
  }

  ctx.restore();
}

function getBackdropCacheCanvas(
  theme: StageThemeId,
  isEclipseRound: boolean,
  templeImg: HTMLImageElement | null,
  eclipseImg: HTMLImageElement | null
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${theme}|${isEclipseRound ? 1 : 0}|${isImgReady(templeImg) ? 1 : 0}|${isImgReady(eclipseImg) ? 1 : 0}`;
  if (backdropCache && backdropCache.key === key) {
    return backdropCache.canvas;
  }
  const canvas = backdropCache?.canvas ?? document.createElement('canvas');
  if (canvas.width !== STAGE_CACHE_W || canvas.height !== STAGE_CACHE_H) {
    canvas.width = STAGE_CACHE_W;
    canvas.height = STAGE_CACHE_H;
  }
  const offCtx = canvas.getContext('2d');
  if (!offCtx) return null;
  offCtx.clearRect(0, 0, STAGE_CACHE_W, STAGE_CACHE_H);
  renderStaticBackdropToCanvas(offCtx, theme, isEclipseRound, templeImg, eclipseImg);
  backdropCache = { key, canvas };
  return canvas;
}

export function drawThemedBackdrop(
  ctx: CanvasRenderingContext2D,
  theme: StageThemeId,
  isEclipseRound: boolean,
  time: number,
  templeImg: HTMLImageElement | null,
  eclipseImg: HTMLImageElement | null
) {
  const cached = getBackdropCacheCanvas(theme, isEclipseRound, templeImg, eclipseImg);
  if (cached) {
    ctx.drawImage(cached, -STAGE_PAD_X, -STAGE_PAD_Y);
  }

  // Lightweight animated phenomena per theme
  if (theme === 'tournament_of_power') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = isEclipseRound ? 'rgba(251, 113, 133, 0.28)' : 'rgba(52, 211, 153, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(640, 170, 360, 88, 0, time * 0.18, time * 0.18 + Math.PI * 1.4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.24)';
    ctx.beginPath();
    ctx.ellipse(640, 170, 290, 66, 0, -time * 0.22, -time * 0.22 + Math.PI * 1.35);
    ctx.stroke();

    ctx.globalCompositeOperation = 'source-over';
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const gx = 640 + i * 54;
      const gy = 122 + Math.sin(time * 2 + i) * 3;
      ctx.fillStyle = i % 2 === 0 ? '#38bdf8' : '#facc15';
      ctx.beginPath();
      ctx.arc(gx, gy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    const floatingPillars = [
      { x: 245, w: 48, h: 175, dy: Math.sin(time * 1.4) * 9 },
      { x: 1035, w: 50, h: 185, dy: Math.cos(time * 1.5) * 9 },
    ];
    for (const p of floatingPillars) {
      ctx.fillStyle = '#0f292e';
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.36)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x - p.w * 0.5, GROUND_Y + p.dy);
      ctx.lineTo(p.x - p.w * 0.42, GROUND_Y - p.h + p.dy);
      ctx.lineTo(p.x + p.w * 0.12, GROUND_Y - p.h - 14 + p.dy);
      ctx.lineTo(p.x + p.w * 0.48, GROUND_Y - p.h + 12 + p.dy);
      ctx.lineTo(p.x + p.w * 0.52, GROUND_Y + p.dy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme === 'rocky_wasteland') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = isEclipseRound ? 'rgba(239, 68, 68, 0.11)' : 'rgba(251, 146, 60, 0.14)';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const dx = ((time * 38 + i * 350) % (WORLD_W + 300)) - 150;
      ctx.moveTo(dx + 145, GROUND_Y - 18);
      ctx.ellipse(dx, GROUND_Y - 18, 145, 34, 0, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  } else if (theme === 'cosmic_arena') {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(640, 260, 165, time * 0.25, time * 0.25 + Math.PI * 1.4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
    ctx.beginPath();
    ctx.arc(640, 260, 140, -time * 0.35, -time * 0.35 + Math.PI * 1.25);
    ctx.stroke();

    for (const ax of [125, 285, 995, 1155]) {
      const floatY = Math.sin(time * 1.6 + ax) * 14;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ax, 275 + floatY);
      ctx.lineTo(ax + 24, 325 + floatY);
      ctx.lineTo(ax + 8, 395 + floatY);
      ctx.lineTo(ax - 18, 345 + floatY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme === 'dojo') {
    ctx.save();
    for (const lx of [220, 440, 840, 1060]) {
      const sway = Math.sin(time * 2.2 + lx) * 4;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx, 166);
      ctx.lineTo(lx + sway, 208);
      ctx.stroke();

      ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.beginPath();
      ctx.arc(lx + sway, 224, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(lx + sway, 224, 10, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (theme === 'arena') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const sx of [210, 1070]) {
      const sweep = Math.sin(time * 1.4 + sx) * 90;
      const beam = ctx.createLinearGradient(sx, 110, sx + sweep, GROUND_Y);
      beam.addColorStop(0, 'rgba(125, 211, 252, 0.22)');
      beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(sx - 18, 110);
      ctx.lineTo(sx + 18, 110);
      ctx.lineTo(sx + sweep + 115, GROUND_Y);
      ctx.lineTo(sx + sweep - 115, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (theme === 'walled_fortress') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(251, 146, 60, 0.1)';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const sx = 240 + i * 260 + Math.sin(time * 0.9 + i) * 35;
      const sy = 240 + Math.cos(time * 1.1 + i) * 18;
      ctx.moveTo(sx + 110, sy);
      ctx.arc(sx, sy, 110, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  } else if (theme === 'cairo_night') {
    ctx.save();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 225);
    ctx.lineTo(640 + Math.cos(time * 0.4) * 18, 225 + Math.sin(time * 0.4) * 18);
    ctx.stroke();
    ctx.restore();
  } else if (theme === 'shadow_dungeon') {
    ctx.save();
    const gatePulse = 1 + Math.sin(time * 3.5) * 0.05;
    const gateGrad = ctx.createRadialGradient(640, 320, 18, 640, 320, 220 * gatePulse);
    gateGrad.addColorStop(0, '#e0f2fe');
    gateGrad.addColorStop(0.24, '#a855f7');
    gateGrad.addColorStop(0.6, 'rgba(91, 33, 182, 0.35)');
    gateGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = gateGrad;
    ctx.beginPath();
    ctx.ellipse(640, 320, 155 * gatePulse, 225 * gatePulse, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    for (const cx of [130, 290, 990, 1150]) {
      const floatY = Math.sin(time * 2 + cx) * 12;
      ctx.moveTo(cx, 250 + floatY);
      ctx.lineTo(cx + 12, 275 + floatY);
      ctx.lineTo(cx, 302 + floatY);
      ctx.lineTo(cx - 12, 275 + floatY);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  } else if (theme === 'astral_citadel') {
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(640, 210, 122, time * 0.4, time * 0.4 + Math.PI * 1.45);
    ctx.stroke();
    ctx.restore();
  }
}

function renderStaticFloorToCanvas(
  ctx: CanvasRenderingContext2D,
  theme: StageThemeId,
  isEclipseRound: boolean
) {
  ctx.save();
  ctx.translate(STAGE_PAD_X, -FLOOR_TOP_Y);

  const floorGrad = ctx.createLinearGradient(0, FLOOR_TOP_Y, 0, WORLD_H + 40);
  if (theme === 'tournament_of_power') {
    floorGrad.addColorStop(0, 'rgba(10, 40, 38, 0.3)');
    floorGrad.addColorStop(0.18, 'rgba(11, 32, 36, 0.94)');
    floorGrad.addColorStop(1, 'rgba(4, 10, 14, 0.99)');
  } else if (theme === 'training_dojo') {
    floorGrad.addColorStop(0, 'rgba(72, 42, 22, 0.24)');
    floorGrad.addColorStop(0.18, 'rgba(66, 39, 20, 0.9)');
    floorGrad.addColorStop(1, 'rgba(24, 14, 8, 0.99)');
  } else if (theme === 'rocky_wasteland') {
    floorGrad.addColorStop(0, 'rgba(84, 42, 22, 0.25)');
    floorGrad.addColorStop(0.18, 'rgba(78, 38, 19, 0.9)');
    floorGrad.addColorStop(1, 'rgba(28, 14, 8, 0.99)');
  } else if (theme === 'cosmic_arena') {
    floorGrad.addColorStop(0, 'rgba(10, 18, 44, 0.28)');
    floorGrad.addColorStop(0.18, 'rgba(10, 18, 44, 0.92)');
    floorGrad.addColorStop(1, 'rgba(3, 5, 16, 0.99)');
  } else if (theme === 'dojo') {
    floorGrad.addColorStop(0, 'rgba(28, 20, 16, 0.2)');
    floorGrad.addColorStop(0.18, 'rgba(28, 20, 16, 0.84)');
    floorGrad.addColorStop(1, 'rgba(10, 8, 9, 0.98)');
  } else if (theme === 'arena') {
    floorGrad.addColorStop(0, 'rgba(22, 30, 48, 0.2)');
    floorGrad.addColorStop(0.18, 'rgba(26, 36, 56, 0.85)');
    floorGrad.addColorStop(1, 'rgba(9, 13, 24, 0.98)');
  } else if (theme === 'ruined_city') {
    floorGrad.addColorStop(0, 'rgba(14, 16, 24, 0.25)');
    floorGrad.addColorStop(0.18, 'rgba(14, 16, 24, 0.88)');
    floorGrad.addColorStop(1, 'rgba(6, 7, 11, 0.98)');
  } else if (theme === 'walled_fortress') {
    floorGrad.addColorStop(0, 'rgba(28, 21, 20, 0.2)');
    floorGrad.addColorStop(0.18, 'rgba(28, 21, 20, 0.85)');
    floorGrad.addColorStop(1, 'rgba(11, 9, 9, 0.98)');
  } else if (theme === 'cairo_night') {
    floorGrad.addColorStop(0, 'rgba(16, 13, 38, 0.22)');
    floorGrad.addColorStop(0.18, 'rgba(16, 13, 38, 0.85)');
    floorGrad.addColorStop(1, 'rgba(7, 6, 18, 0.98)');
  } else if (theme === 'shadow_dungeon') {
    floorGrad.addColorStop(0, 'rgba(16, 10, 34, 0.22)');
    floorGrad.addColorStop(0.18, 'rgba(16, 10, 34, 0.88)');
    floorGrad.addColorStop(1, 'rgba(6, 4, 14, 0.98)');
  } else {
    floorGrad.addColorStop(0, 'rgba(18, 12, 32, 0.24)');
    floorGrad.addColorStop(0.18, 'rgba(18, 12, 32, 0.88)');
    floorGrad.addColorStop(1, 'rgba(6, 5, 14, 0.98)');
  }

  ctx.fillStyle = floorGrad;
  ctx.fillRect(-STAGE_PAD_X, FLOOR_TOP_Y, STAGE_CACHE_W, FLOOR_CACHE_H);

  if (theme === 'tournament_of_power') {
    ctx.save();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.beginPath();
    ctx.moveTo(180, GROUND_Y + 6);
    ctx.lineTo(WORLD_W - 180, GROUND_Y + 6);
    ctx.lineTo(WORLD_W - 70, WORLD_H + 10);
    ctx.lineTo(70, WORLD_H + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isEclipseRound ? 'rgba(251, 113, 133, 0.55)' : 'rgba(250, 204, 21, 0.52)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  } else if (theme === 'training_dojo') {
    ctx.save();
    ctx.fillStyle = 'rgba(101, 132, 82, 0.26)';
    ctx.beginPath();
    ctx.moveTo(260, GROUND_Y + 6);
    ctx.lineTo(WORLD_W - 260, GROUND_Y + 6);
    ctx.lineTo(WORLD_W - 140, WORLD_H + 10);
    ctx.lineTo(140, WORLD_H + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  const horizonColor = isEclipseRound
    ? 'rgba(248, 113, 113, 0.35)'
    : theme === 'tournament_of_power'
    ? 'rgba(52, 211, 153, 0.6)'
    : theme === 'training_dojo'
    ? 'rgba(234, 179, 8, 0.42)'
    : theme === 'rocky_wasteland'
    ? 'rgba(249, 115, 22, 0.45)'
    : theme === 'cosmic_arena'
    ? 'rgba(34, 211, 238, 0.55)'
    : theme === 'arena'
    ? 'rgba(56, 189, 248, 0.35)'
    : theme === 'ruined_city'
    ? 'rgba(244, 63, 94, 0.32)'
    : theme === 'walled_fortress'
    ? 'rgba(251, 146, 60, 0.32)'
    : theme === 'cairo_night'
    ? 'rgba(250, 204, 21, 0.32)'
    : theme === 'shadow_dungeon'
    ? 'rgba(192, 132, 252, 0.42)'
    : theme === 'astral_citadel'
    ? 'rgba(56, 189, 248, 0.4)'
    : 'rgba(251, 191, 36, 0.28)';

  ctx.strokeStyle = horizonColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-40, GROUND_Y + 4);
  ctx.lineTo(WORLD_W + 40, GROUND_Y + 4);
  ctx.stroke();

  ctx.strokeStyle =
    theme === 'tournament_of_power'
      ? 'rgba(52, 211, 153, 0.24)'
      : theme === 'cosmic_arena'
      ? 'rgba(34, 211, 238, 0.22)'
      : theme === 'training_dojo'
      ? 'rgba(245, 158, 11, 0.16)'
      : theme === 'rocky_wasteland'
      ? 'rgba(251, 146, 60, 0.14)'
      : theme === 'shadow_dungeon'
      ? 'rgba(168, 85, 247, 0.16)'
      : theme === 'arena'
      ? 'rgba(148, 163, 184, 0.14)'
      : 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  const vanishX = WORLD_W / 2;
  ctx.beginPath();
  for (let i = -8; i <= 8; i++) {
    const bx = vanishX + i * 165;
    ctx.moveTo(vanishX + i * 75, GROUND_Y + 4);
    ctx.lineTo(bx, WORLD_H + 30);
  }
  ctx.moveTo(-40, GROUND_Y + 42);
  ctx.lineTo(WORLD_W + 40, GROUND_Y + 42);
  ctx.stroke();

  ctx.restore();
}

export function drawThemedFloor(
  ctx: CanvasRenderingContext2D,
  theme: StageThemeId,
  isEclipseRound: boolean
) {
  if (typeof document === 'undefined') {
    renderStaticFloorToCanvas(ctx, theme, isEclipseRound);
    return;
  }
  const key = `${theme}|${isEclipseRound ? 1 : 0}`;
  if (!floorCache || floorCache.key !== key) {
    const canvas = floorCache?.canvas ?? document.createElement('canvas');
    if (canvas.width !== STAGE_CACHE_W || canvas.height !== FLOOR_CACHE_H) {
      canvas.width = STAGE_CACHE_W;
      canvas.height = FLOOR_CACHE_H;
    }
    const offCtx = canvas.getContext('2d');
    if (offCtx) {
      offCtx.clearRect(0, 0, STAGE_CACHE_W, FLOOR_CACHE_H);
      renderStaticFloorToCanvas(offCtx, theme, isEclipseRound);
      floorCache = { key, canvas };
    }
  }
  if (floorCache) {
    ctx.drawImage(floorCache.canvas, -STAGE_PAD_X, FLOOR_TOP_Y);
  }
}

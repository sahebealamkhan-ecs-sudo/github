import {
  FighterEntity,
  FightSimulation,
  GROUND_Y,
  MAX_RAGE,
  Projectile,
  WORLD_H,
  WORLD_W,
} from './engine';
import { GokuForm } from './roster';
import {
  drawThemedBackdrop,
  drawThemedFloor,
  getHomeWorldTheme,
  StageThemeId,
} from './stageThemes';
import { drawStageHazards } from './stageHazards';
import { getCharacterTaunt } from './taunts';
import { drawWeatherBackLayer, drawWeatherFrontLayer } from './weather';

export interface StageImages {
  temple: HTMLImageElement | null;
  eclipse: HTMLImageElement | null;
}

let screenOverlayCanvas: HTMLCanvasElement | null = null;

function getScreenOverlayCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (screenOverlayCanvas) return screenOverlayCanvas;
  const c = document.createElement('canvas');
  const w = 640;
  const h = 360;
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (g) {
    const bloom = g.createRadialGradient(w * 0.5, h * 0.36, w * 0.08, w * 0.5, h * 0.44, w * 0.62);
    bloom.addColorStop(0, 'rgba(255, 248, 220, 0.04)');
    bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = bloom;
    g.fillRect(0, 0, w, h);

    const vig = g.createRadialGradient(w * 0.5, h * 0.48, w * 0.31, w * 0.5, h * 0.5, w * 0.68);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(0.76, 'rgba(6, 8, 14, 0.14)');
    vig.addColorStop(1, 'rgba(4, 5, 10, 0.48)');
    g.fillStyle = vig;
    g.fillRect(0, 0, w, h);
  }
  screenOverlayCanvas = c;
  return c;
}

export function renderFightScene(
  ctx: CanvasRenderingContext2D,
  sim: FightSimulation,
  images: StageImages,
  stageTheme?: StageThemeId
) {
  const activeTheme = stageTheme ?? getHomeWorldTheme(sim.p1.profile);
  const dprScaleX = ctx.canvas.width / WORLD_W;
  const dprScaleY = ctx.canvas.height / WORLD_H;

  ctx.save();
  ctx.scale(dprScaleX, dprScaleY);

  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Camera transform (zoom + pan + decaying shake)
  const shakeX = sim.shakeIntensity > 0 ? (Math.random() - 0.5) * sim.shakeIntensity * 2 : 0;
  const shakeY = sim.shakeIntensity > 0 ? (Math.random() - 0.5) * sim.shakeIntensity * 1.6 : 0;

  ctx.save();
  ctx.translate(WORLD_W / 2 + shakeX, WORLD_H / 2 + shakeY);
  ctx.scale(sim.camZoom, sim.camZoom);
  const clampedCamX = Math.max(WORLD_W * 0.42, Math.min(WORLD_W * 0.58, sim.camX));
  ctx.translate(-clampedCamX, -WORLD_H / 2);

  // 1. Dynamic Home-World Stage Backdrop
  drawStageBackdrop(ctx, sim, images, activeTheme);

  // 2. Live Background Anime Warriors on the Distant Temple Ridge
  drawBackgroundWarriors(ctx, sim.elapsedTime);

  // 3. 2.5D Perspective Arena Floor & Reflections
  drawArenaFloor(ctx, sim, activeTheme);

  // 4. Ambient Petals / Embers & Mid-Arena Weather Haze / Splashes
  drawAmbientParticles(ctx, sim);
  drawWeatherBackLayer(ctx, sim.weatherState, sim.elapsedTime);

  // 5. Special Move Cinematic Darkening Scrim & Character-Unique Stage FX
  if (sim.specialCinematic) {
    drawSpecialMoveCinematicBackdrop(ctx, sim);
  } else if (sim.rageFreezeTimer > 0) {
    ctx.fillStyle = 'rgba(5, 7, 14, 0.72)';
    ctx.fillRect(-100, -100, WORLD_W + 200, WORLD_H + 200);
    drawSpeedLines(ctx, sim);
  }

  // 6. Ground Shadows, Aura Pools & Subtle Mirror Reflections
  drawGroundShadow(ctx, sim.p1, sim.elapsedTime);
  drawGroundShadow(ctx, sim.p2, sim.elapsedTime);

  // 7. Fighters (draw non-attackers first so active attackers overlay cleanly)
  const isAttacking = (f: FighterEntity) =>
    f.state === 'jab1' ||
    f.state === 'jab2' ||
    f.state === 'jab3' ||
    f.state === 'kick' ||
    f.state === 'special' ||
    f.state === 'rage';

  const introFlash = sim.roundPhase === 'INTRO' ? Math.max(0, Math.min(1, sim.phaseTimer / 1.4)) : 0;

  if (isAttacking(sim.p1)) {
    drawFighter(ctx, sim.p2, sim.elapsedTime, introFlash);
    drawFighter(ctx, sim.p1, sim.elapsedTime, introFlash);
  } else {
    drawFighter(ctx, sim.p1, sim.elapsedTime, introFlash);
    drawFighter(ctx, sim.p2, sim.elapsedTime, introFlash);
  }

  if (sim.mode === 'VS_P2') {
    if (sim.p1.hp > 0) drawSlotOverheadTag(ctx, sim.p1);
    if (sim.p2.hp > 0) drawSlotOverheadTag(ctx, sim.p2);
  }

  // 8. Projectiles & Energy Beams
  for (const proj of sim.projectiles) {
    drawProjectile(ctx, proj, sim.elapsedTime);
  }

  // 8b. Stage-Specific Interactive Hazards
  drawStageHazards(ctx, sim.hazards, sim.elapsedTime);

  // 9. Combat Particles
  drawCombatParticles(ctx, sim);

  // 10. Floating Impact Callouts
  drawCallouts(ctx, sim);

  // 11. Round 3 Lightning Flash
  if (sim.lightningAlpha > 0) {
    ctx.fillStyle = `rgba(255, 240, 235, ${sim.lightningAlpha * 0.35})`;
    ctx.fillRect(-100, -100, WORLD_W + 200, WORLD_H + 200);
  }

  ctx.restore(); // end camera transform

  // 11b. Real-Time Weather Clarity Haze & Ambient Particles (Rain / Snow / Sandstorm)
  drawWeatherFrontLayer(ctx, sim.weatherState, sim.elapsedTime);

  // 12. High-Contrast Cinematic Edge Vignette + Atmospheric Rim Bloom (cached screen space)
  const overlay = getScreenOverlayCanvas();
  if (overlay) {
    ctx.drawImage(overlay, 0, 0, WORLD_W, WORLD_H);
  }

  ctx.restore(); // end DPR scale
}

function drawSlotOverheadTag(ctx: CanvasRenderingContext2D, f: FighterEntity) {
  const label = f.slot === 'p1' ? 'P1' : 'P2';
  const color = f.slot === 'p1' ? '#fbbf24' : '#38bdf8';
  const yPos = f.y - 178;

  ctx.save();
  ctx.font = 'bold 12px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const padW = Math.max(36, ctx.measureText(label).width + 14);
  ctx.fillStyle = 'rgba(9, 11, 16, 0.86)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(f.x - padW / 2, yPos - 10, padW, 20, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.fillText(label, f.x, yPos + 0.5);
  ctx.restore();
}

function drawBackgroundWarriors(ctx: CanvasRenderingContext2D, time: number) {
  // Full anime-style animated background duels on the distant temple ridges + high-sky flash clashes
  const duels = [
    {
      centerX: 210,
      groundY: 508,
      left: { aura: '#38bdf8', accent: '#facc15', cloak: '#172554', hair: 'spiky' as const, weapon: 'fist' as const },
      right: { aura: '#ef4444', accent: '#f97316', cloak: '#2e1024', hair: 'long' as const, weapon: 'fist' as const },
      phase: 0,
    },
    {
      centerX: 1068,
      groundY: 506,
      left: { aura: '#22c55e', accent: '#bbf7d0', cloak: '#102a21', hair: 'spiky' as const, weapon: 'sword' as const },
      right: { aura: '#a855f7', accent: '#38bdf8', cloak: '#1e1033', hair: 'long' as const, weapon: 'sword' as const },
      phase: 1.9,
    },
  ];

  ctx.save();

  // 1. High-sky DBZ / Anime Flash-Step Teleportation Clashes (subtle, atmospheric)
  for (let i = 0; i < 2; i++) {
    const skyCycle = (time * 1.15 + i * 2.3) % 3.2;
    if (skyCycle < 0.55) {
      const p = skyCycle / 0.55;
      const sx = i === 0 ? 370 + Math.sin(Math.floor(time) * 1.7) * 70 : 910 + Math.cos(Math.floor(time) * 1.3) * 70;
      const sy = 155 + (i === 0 ? 15 : -10) + Math.sin(Math.floor(time * 0.5) + i) * 28;
      const alpha = Math.sin(p * Math.PI) * 0.65;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;

      // Teleportation zip lines converging into clash point
      ctx.strokeStyle = i === 0 ? '#7dd3fc' : '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 68 * (1 - p), sy - 26 * (1 - p));
      ctx.lineTo(sx, sy);
      ctx.moveTo(sx + 68 * (1 - p), sy + 20 * (1 - p));
      ctx.lineTo(sx, sy);
      ctx.stroke();

      // Anime 4-point star clash flash
      const r = 10 + p * 22;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx - r, sy);
      ctx.lineTo(sx + r, sy);
      ctx.moveTo(sx, sy - r * 0.8);
      ctx.lineTo(sx, sy + r * 0.8);
      ctx.stroke();

      // Expanding aerial shockwave ring
      ctx.strokeStyle = i === 0 ? '#fbbf24' : '#f43f5e';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, 8 + p * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2. Animated Anime-Style Ridge Battles
  for (const duel of duels) {
    // 4-second choreographed anime loop:
    // 0.0–1.0: Flash-step dash & rapid fist/blade exchange
    // 1.0–2.1: Mid-air leap kick & sword slash clash
    // 2.1–3.1: Energy beam / aura clash & recoil
    // 3.1–4.0: Landing & aura power-up stance
    const cycle = (time * 1.05 + duel.phase) % 4.0;

    let sep = 54;
    let leftJumpY = 0;
    let rightJumpY = 0;
    let action: 'clash' | 'air' | 'beam' | 'stance' = 'stance';
    let intensity = 0;

    if (cycle < 1.0) {
      action = 'clash';
      const t = cycle;
      sep = 58 - Math.sin(t * Math.PI) * 32;
      intensity = Math.sin(t * Math.PI);
    } else if (cycle < 2.1) {
      action = 'air';
      const t = (cycle - 1.0) / 1.1;
      const arc = Math.sin(t * Math.PI);
      sep = 48 - arc * 26;
      leftJumpY = -arc * 46;
      rightJumpY = -arc * 42;
      intensity = arc;
    } else if (cycle < 3.1) {
      action = 'beam';
      const t = (cycle - 2.1) / 1.0;
      sep = 62 + Math.sin(t * Math.PI) * 14;
      intensity = Math.sin(t * Math.PI);
    } else {
      action = 'stance';
      sep = 58;
      intensity = 0;
    }

    const leftX = duel.centerX - sep;
    const rightX = duel.centerX + sep;
    const leftY = duel.groundY + leftJumpY;
    const rightY = duel.groundY + rightJumpY;

    // Draw both articulated anime warriors
    drawBgAnimeWarrior(ctx, leftX, leftY, 1, duel.left, time, action, 0.84, false);
    drawBgAnimeWarrior(ctx, rightX, rightY, -1, duel.right, time, action, 0.84, false);

    // Anime Beam / Energy Clash between fighters
    if (action === 'beam' && intensity > 0.1) {
      const midX = duel.centerX + Math.sin(time * 24) * 5;
      const midY = duel.groundY - 40;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = intensity * 0.88;

      // Left energy beam
      ctx.strokeStyle = duel.left.aura;
      ctx.lineWidth = 7 * intensity;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(leftX + 14, midY);
      ctx.lineTo(midX, midY);
      ctx.stroke();

      // Right energy beam
      ctx.strokeStyle = duel.right.aura;
      ctx.lineWidth = 7 * intensity;
      ctx.beginPath();
      ctx.moveTo(rightX - 14, midY);
      ctx.lineTo(midX, midY);
      ctx.stroke();

      // White-hot beam cores
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5 * intensity;
      ctx.beginPath();
      ctx.moveTo(leftX + 14, midY);
      ctx.lineTo(rightX - 14, midY);
      ctx.stroke();

      // Center clash orb + shockwave ring
      const orbR = 18 + Math.sin(time * 32) * 5;
      const og = ctx.createRadialGradient(midX, midY, 2, midX, midY, orbR * 1.7);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.45, '#fde047');
      og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(midX, midY, orbR * 1.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(midX, midY, orbR * 0.65, orbR * 1.65, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Manga/Anime Impact Sparks & Slash Rings during Melee & Aerial Clashes
    if ((action === 'clash' || action === 'air') && intensity > 0.25) {
      const midX = (leftX + rightX) * 0.5;
      const midY = (leftY + rightY) * 0.5 - 38;
      const flicker = 0.65 + Math.sin(time * 38) * 0.35;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = intensity * flicker * 0.9;

      // Glowing anime impact flash
      const sg = ctx.createRadialGradient(midX, midY, 2, midX, midY, 32);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.4, '#fbbf24');
      sg.addColorStop(0.75, `${duel.left.aura}88`);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(midX, midY, 32, 0, Math.PI * 2);
      ctx.fill();

      // Crisscrossing anime action slash arcs
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(midX, midY, 24, time * 10, time * 10 + 1.4);
      ctx.stroke();

      ctx.strokeStyle = duel.right.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(midX, midY, 30, -time * 12, -time * 12 + 1.2);
      ctx.stroke();

      // Radial anime spark spikes
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.6;
      for (let s = 0; s < 6; s++) {
        const ang = (s * Math.PI) / 3 + time * 4;
        ctx.beginPath();
        ctx.moveTo(midX + Math.cos(ang) * 8, midY + Math.sin(ang) * 8);
        ctx.lineTo(midX + Math.cos(ang) * 28, midY + Math.sin(ang) * 28);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawBgAnimeWarrior(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  style: {
    aura: string;
    accent: string;
    cloak: string;
    hair: 'spiky' | 'long';
    weapon: 'fist' | 'sword';
  },
  time: number,
  action: 'clash' | 'air' | 'beam' | 'stance',
  alpha: number,
  isGhost: boolean
) {
  const bob = action === 'stance' ? Math.sin(time * 5 + facing) * 2.5 : 0;
  const rapidStrike = action === 'clash' ? Math.sin(time * 28 + facing) : 0;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing * 0.62, 0.62);
  ctx.globalAlpha = alpha;

  // Flaming anime ki aura behind warrior (lightweight translucent ellipses)
  if (!isGhost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const auraR = action === 'beam' ? 76 : action === 'stance' ? 52 : 64;
    ctx.fillStyle = `${style.aura}26`;
    ctx.beginPath();
    ctx.ellipse(0, -56, auraR * 0.72, auraR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `${style.aura}44`;
    ctx.beginPath();
    ctx.ellipse(0, -56, auraR * 0.42, auraR * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Flowing anime scarf / cape billowing dramatically behind
  const scarfWave = Math.sin(time * 11 + facing) * 10;
  ctx.fillStyle = isGhost ? style.aura : style.cloak;
  ctx.strokeStyle = style.aura;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8, -74);
  ctx.quadraticCurveTo(-34, -84 + scarfWave, -56, -64 - scarfWave * 0.6);
  ctx.quadraticCurveTo(-32, -58 + scarfWave * 0.5, -6, -54);
  ctx.closePath();
  ctx.fill();
  if (!isGhost) ctx.stroke();

  const bodyFill = isGhost ? style.aura : style.cloak;

  // Articulated Legs (dynamic martial kick in air, lunging stance in clash)
  ctx.strokeStyle = bodyFill;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (action === 'air') {
    ctx.moveTo(-4, -38);
    ctx.lineTo(-24, -12);
    ctx.moveTo(6, -38);
    ctx.lineTo(44, -46);
  } else if (action === 'clash') {
    ctx.moveTo(-6, -36);
    ctx.lineTo(-24, 0);
    ctx.moveTo(6, -36);
    ctx.lineTo(24, 0);
  } else {
    ctx.moveTo(-6, -36);
    ctx.lineTo(-16, 0);
    ctx.moveTo(6, -36);
    ctx.lineTo(18, 0);
  }
  ctx.stroke();

  // Torso leaning dynamically into the attack
  const lean = action === 'clash' ? 0.24 : action === 'air' ? -0.18 : action === 'beam' ? 0.16 : 0.05;
  ctx.save();
  ctx.translate(0, -38);
  ctx.rotate(lean);

  ctx.fillStyle = bodyFill;
  ctx.beginPath();
  ctx.moveTo(-14, -42);
  ctx.lineTo(16, -42);
  ctx.lineTo(11, 4);
  ctx.lineTo(-11, 4);
  ctx.closePath();
  ctx.fill();

  // Rim highlight on front edge
  if (!isGhost) {
    ctx.strokeStyle = `${style.aura}aa`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(15, -40);
    ctx.lineTo(11, 2);
    ctx.stroke();
  }

  // Head + Anime Hair Silhouette (Spiky Saiyan/Shonen vs Long Uchiha)
  ctx.fillStyle = bodyFill;
  ctx.beginPath();
  ctx.arc(2, -54, 12.5, 0, Math.PI * 2);
  ctx.fill();

  if (style.hair === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-10, -56);
    ctx.lineTo(-24, -64);
    ctx.lineTo(-10, -68);
    ctx.lineTo(-16, -80);
    ctx.lineTo(0, -72);
    ctx.lineTo(6, -84);
    ctx.lineTo(12, -70);
    ctx.lineTo(22, -68);
    ctx.lineTo(12, -58);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-12, -36);
    ctx.lineTo(-22, -56);
    ctx.lineTo(-12, -74);
    ctx.lineTo(4, -76);
    ctx.lineTo(15, -62);
    ctx.lineTo(10, -54);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing anime eye glint
  if (!isGhost) {
    ctx.fillStyle = style.accent;
    ctx.fillRect(6, -56, 6, 2.6);
  }

  // Striking Arm + Optional Glowing Katana Slash
  ctx.strokeStyle = bodyFill;
  ctx.lineWidth = 9.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (action === 'clash') {
    ctx.moveTo(8, -32);
    ctx.lineTo(42 + rapidStrike * 12, -34 + rapidStrike * 8);
  } else if (action === 'beam') {
    ctx.moveTo(8, -32);
    ctx.lineTo(36, -30);
    ctx.moveTo(-4, -30);
    ctx.lineTo(32, -26);
  } else if (action === 'air') {
    ctx.moveTo(8, -32);
    ctx.lineTo(34, -48);
  } else {
    ctx.moveTo(8, -32);
    ctx.lineTo(26, -24);
  }
  ctx.stroke();

  // Glowing anime sword blade & motion arc for sword fighters
  if (style.weapon === 'sword' && !isGhost) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = style.aura;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    if (action === 'clash' || action === 'air') {
      ctx.moveTo(32, -36);
      ctx.lineTo(78, -62 + rapidStrike * 26);
    } else {
      ctx.moveTo(24, -24);
      ctx.lineTo(62, -52);
    }
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end torso
  ctx.restore();
}

function drawStageBackdrop(
  ctx: CanvasRenderingContext2D,
  sim: FightSimulation,
  images: StageImages,
  theme: StageThemeId
) {
  const isEclipseRound = sim.currentRound.stageKey === 'eclipse';
  drawThemedBackdrop(
    ctx,
    theme,
    isEclipseRound,
    sim.elapsedTime,
    images.temple,
    images.eclipse
  );
}

function drawArenaFloor(
  ctx: CanvasRenderingContext2D,
  sim: FightSimulation,
  theme: StageThemeId
) {
  const isEclipseRound = sim.currentRound.stageKey === 'eclipse';
  drawThemedFloor(ctx, theme, isEclipseRound);
}

export function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  _elapsedTime = 0
) {
  const heightAboveGround = Math.max(0, GROUND_Y - f.y);
  const scale = Math.max(0.45, 1 - heightAboveGround / 420);
  const auraColor = f.profile.palette.aura;
  const isPowered =
    f.rage >= MAX_RAGE ||
    f.state === 'special' ||
    f.state === 'rage' ||
    f.state === 'victory' ||
    Boolean(f.infinityPowered) ||
    f.gokuForm === 'infinity';

  ctx.save();
  // Colored ground reflection pool under fighter (no per-frame radial gradient allocation)
  const poolR = (isPowered ? 72 : 52) * scale;
  ctx.fillStyle = `${auraColor}${isPowered ? '26' : '14'}`;
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 7, poolR, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `${auraColor}${isPowered ? '3a' : '1d'}`;
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 7, poolR * 0.58, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lightweight mirrored floor silhouette reflection
  if (heightAboveGround < 90 && f.state !== 'knockdown' && f.state !== 'defeat') {
    const reflAlpha = (1 - heightAboveGround / 90) * 0.13;
    ctx.save();
    ctx.globalAlpha = reflAlpha;
    ctx.translate(f.x, GROUND_Y + 12 + heightAboveGround * 0.25);
    ctx.scale(f.facing * 0.85, -0.34);
    ctx.fillStyle = auraColor;
    ctx.beginPath();
    ctx.ellipse(-8, -28, 8, 28, 0.14, 0, Math.PI * 2);
    ctx.ellipse(8, -28, 8, 28, -0.14, 0, Math.PI * 2);
    ctx.ellipse(0, -86, 19, 34, 0, 0, Math.PI * 2);
    ctx.arc(2, -135, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Crisp contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 8, 46 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSusanooAura(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  // Giant glowing spectral Susanoo samurai silhouette & ribcage for Uchiha Clan ultimates!
  const color = f.profile.palette.aura;
  const pulse = 1 + Math.sin(time * 16) * 0.06;

  ctx.save();
  ctx.translate(f.x, f.y - 86);
  ctx.scale(f.facing * pulse, pulse);
  ctx.globalCompositeOperation = 'lighter';

  // Outer giant Susanoo torso/ribs
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  ctx.arc(0, 0, 96, -Math.PI * 0.85, Math.PI * 0.35);
  ctx.stroke();

  // Ribcage bands
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, i * 24, 78 - Math.abs(i) * 8, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Giant spectral samurai helmet crown above fighter
  ctx.fillStyle = `${color}55`;
  ctx.beginPath();
  ctx.moveTo(-44, -95);
  ctx.lineTo(-22, -155);
  ctx.lineTo(0, -135);
  ctx.lineTo(22, -155);
  ctx.lineTo(44, -95);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing Susanoo eyes
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-16, -118, 10, 5);
  ctx.fillRect(6, -118, 10, 5);

  ctx.restore();
}

/** Swirling space-time Kamui vortex funnel for Obito Uchiha */
function drawKamuiAura(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  ctx.save();
  ctx.translate(f.x, f.y - 84);
  ctx.globalCompositeOperation = 'lighter';

  // Swirling counter-clockwise space-time rings
  for (let arm = 0; arm < 4; arm++) {
    const baseAngle = time * -5.4 + (arm * Math.PI) / 2;
    ctx.strokeStyle = arm % 2 === 0 ? '#9333ea' : '#f43f5e';
    ctx.lineWidth = f.kamuiPhaseTimer > 0 ? 4.5 : 3;
    ctx.globalAlpha = f.kamuiPhaseTimer > 0 ? 0.85 : 0.62;
    ctx.beginPath();
    for (let step = 0; step <= 14; step++) {
      const t = step / 14;
      const r = 10 + t * 76;
      const a = baseAngle + t * 2.7;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.82;
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Dark singularity core glow
  const core = ctx.createRadialGradient(0, 0, 2, 0, 0, 52);
  core.addColorStop(0, 'rgba(15, 10, 25, 0.92)');
  core.addColorStop(0.5, 'rgba(147, 51, 234, 0.45)');
  core.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawShadowArmyAura(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const isFullArmy = f.state === 'rage' || f.rage >= MAX_RAGE;
  const soldiers = isFullArmy
    ? [
        { ox: -108, oy: -4, scale: 0.78, phase: 0 },
        { ox: -62, oy: -10, scale: 0.9, phase: 1.2 },
        { ox: 66, oy: -8, scale: 0.82, phase: 2.3 },
        { ox: -148, oy: 0, scale: 0.68, phase: 3.1 },
      ]
    : [
        { ox: -76, oy: -4, scale: 0.72, phase: 0.5 },
        { ox: -116, oy: 0, scale: 0.62, phase: 1.9 },
      ];

  ctx.save();
  for (const s of soldiers) {
    const floatY = Math.sin(time * 5 + s.phase) * 5;
    ctx.save();
    ctx.translate(f.x + s.ox * f.facing, f.y + s.oy + floatY);
    ctx.scale(f.facing * s.scale, s.scale);

    // Rising violet-black shadow flame halo
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(0, -64, 6, 0, -64, 58);
    halo.addColorStop(0, 'rgba(124, 58, 237, 0.72)');
    halo.addColorStop(0.6, 'rgba(56, 189, 248, 0.25)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -64, 58, 0, Math.PI * 2);
    ctx.fill();

    // Shadow Knight / Igris silhouette body
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(12, 10, 26, 0.88)';
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-14, -84);
    ctx.lineTo(14, -84);
    ctx.lineTo(24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Armored helm + plume
    ctx.beginPath();
    ctx.arc(0, -98, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-4, -108);
    ctx.quadraticCurveTo(-24, -122, -32, -94);
    ctx.stroke();

    // Glowing electric-cyan shadow soldier eyes
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(3, -100, 6, 3);

    // Shadow spear/blade raised forward
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -56);
    ctx.lineTo(54, -90);
    ctx.stroke();

    ctx.restore();
  }
  ctx.restore();
}

function drawSuperSaiyanAura(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number,
  introFlash = 0
) {
  if (f.state === 'defeat' || f.state === 'knockdown') return;
  const gokuForm: GokuForm | null = f.profile.id === 'goku' ? (f.gokuForm ?? 'ssj1') : null;
  const isInfinity = gokuForm === 'infinity';
  const isSsj2 = gokuForm === 'ssj2';
  const isDbInfinity = Boolean(f.infinityPowered) && !isInfinity;
  const isPowered =
    isInfinity ||
    isSsj2 ||
    isDbInfinity ||
    introFlash > 0.1 ||
    f.rage >= MAX_RAGE ||
    f.state === 'special' ||
    f.state === 'rage' ||
    f.state === 'taunt' ||
    f.state === 'victory';
  const pulse = 1 + Math.sin(time * (isInfinity ? 22 : 18)) * 0.08 + introFlash * 0.25;
  const flameH = (isInfinity ? 186 : isSsj2 ? 174 : isPowered ? 164 : 134) * pulse;
  const flameW = (isInfinity ? 92 : isSsj2 ? 86 : isPowered ? 82 : 66) * pulse;

  ctx.save();
  ctx.translate(f.x, f.y - 6);
  ctx.globalCompositeOperation = 'lighter';

  if (isInfinity) {
    // INFINITY MODE (Mastered Ultra Instinct / Cosmic Silver-Cyan Aura)
    const outer = ctx.createRadialGradient(0, -82, 10, 0, -82, flameH * 0.96);
    outer.addColorStop(0, 'rgba(248, 250, 252, 0.85)');
    outer.addColorStop(0.35, 'rgba(56, 189, 248, 0.52)');
    outer.addColorStop(0.7, 'rgba(129, 140, 248, 0.24)');
    outer.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.ellipse(0, -86, flameW * 1.24, flameH * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();

    const infLayers = [
      { color: 'rgba(129, 140, 248, 0.42)', wScale: 1.06, hScale: 1.04, speed: 10.5 },
      { color: 'rgba(56, 189, 248, 0.56)', wScale: 0.82, hScale: 0.92, speed: 15.0 },
      { color: 'rgba(248, 250, 252, 0.72)', wScale: 0.54, hScale: 0.76, speed: 20.0 },
    ];
    for (let l = 0; l < infLayers.length; l++) {
      const lay = infLayers[l];
      ctx.fillStyle = lay.color;
      ctx.beginPath();
      ctx.moveTo(-flameW * 0.62 * lay.wScale, 0);
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const side = -1 + t * 2;
        const wave = Math.sin(time * lay.speed + i * 1.7 + l * 2.3) * 16;
        const tipY = -flameH * lay.hScale * (1 - Math.abs(side) * 0.34) + wave;
        const tipX = side * flameW * lay.wScale * (i % 2 === 0 ? 0.96 : 0.68);
        ctx.lineTo(tipX, tipY);
      }
      ctx.lineTo(flameW * 0.62 * lay.wScale, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Cosmic Infinity Ring Halo + Rising Galaxy Stardust Motes
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.58)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -90, 62 * pulse, 84 * pulse, Math.sin(time * 2.4) * 0.14, 0, Math.PI * 2);
    ctx.stroke();

    for (let m = 0; m < 10; m++) {
      const phase = (time * 1.4 + m * 0.41) % 1;
      const mx = Math.sin(m * 2.3 + time * 4.2) * (28 + (m % 3) * 18);
      const my = -16 - phase * 165;
      const mr = (1 - phase) * 3.4 + 1.1;
      ctx.fillStyle = m % 2 === 0 ? 'rgba(248, 250, 252, 0.9)' : 'rgba(56, 189, 248, 0.88)';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Silver-cyan Infinity lightning arcs
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.86;
    for (let i = 0; i < 6; i++) {
      const ang = time * 10 + (i * Math.PI) / 3;
      const sx = Math.cos(ang) * (46 + Math.sin(time * 28 + i) * 14);
      const sy = -86 + Math.sin(ang) * 70;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang + 0.45) * 18, sy - 18);
      ctx.lineTo(sx + Math.cos(ang - 0.35) * 32, sy - 5);
      ctx.stroke();
    }
  } else {
    // Super Saiyan 1 / Super Saiyan 2 golden ki glow (+ Infinity Round boost for Vegeta)
    const outer = ctx.createRadialGradient(0, -78, 8, 0, -78, flameH * 0.92);
    outer.addColorStop(0, isSsj2 ? 'rgba(254, 249, 195, 0.84)' : 'rgba(254, 249, 195, 0.72)');
    outer.addColorStop(0.38, isDbInfinity ? 'rgba(56, 189, 248, 0.46)' : 'rgba(250, 204, 21, 0.44)');
    outer.addColorStop(0.75, isDbInfinity ? 'rgba(250, 204, 21, 0.24)' : 'rgba(245, 158, 11, 0.16)');
    outer.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.ellipse(0, -82, flameW * 1.15, flameH * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    const layers = [
      { color: isDbInfinity ? 'rgba(56, 189, 248, 0.42)' : 'rgba(245, 158, 11, 0.45)', wScale: 1.0, hScale: 1.0, speed: 9.5 },
      { color: 'rgba(253, 224, 71, 0.58)', wScale: 0.78, hScale: 0.88, speed: 13.5 },
      { color: 'rgba(254, 249, 195, 0.66)', wScale: 0.52, hScale: 0.72, speed: 17 },
    ];
    for (let l = 0; l < layers.length; l++) {
      const lay = layers[l];
      ctx.fillStyle = lay.color;
      ctx.beginPath();
      ctx.moveTo(-flameW * 0.6 * lay.wScale, 0);
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const side = -1 + t * 2;
        const flicker = Math.sin(time * lay.speed + i * 1.9 + l * 2.1) * (isSsj2 ? 18 : 14);
        const tipY = -flameH * lay.hScale * (1 - Math.abs(side) * 0.36) + flicker;
        const tipX = side * flameW * lay.wScale * (i % 2 === 0 ? 0.95 : 0.64);
        ctx.lineTo(tipX, tipY);
      }
      ctx.lineTo(flameW * 0.6 * lay.wScale, 0);
      ctx.closePath();
      ctx.fill();
    }

    // SSJ2 always crackles with bio-electric lightning; SSJ1 sparks when powered
    if (isPowered) {
      const arcCount = isSsj2 ? 6 : 4;
      ctx.lineWidth = isSsj2 ? 2.6 : 2.4;
      ctx.globalAlpha = isSsj2 ? 0.9 : 0.78;
      for (let i = 0; i < arcCount; i++) {
        ctx.strokeStyle = isSsj2 && i % 2 === 0 ? '#7dd3fc' : isDbInfinity ? '#38bdf8' : '#fef08a';
        const ang = time * (isSsj2 ? 11 : 8) + (i * Math.PI * 2) / arcCount;
        const sx = Math.cos(ang) * (42 + Math.sin(time * 24 + i) * 14);
        const sy = -82 + Math.sin(ang) * 66;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(ang + 0.4) * 17, sy - 17);
        ctx.lineTo(sx + Math.cos(ang - 0.3) * 30, sy - 4);
        ctx.stroke();
      }
    }
  }

  if (introFlash > 0.05) {
    ctx.globalAlpha = introFlash * 0.65;
    const pillar = ctx.createLinearGradient(0, 0, 0, -320);
    pillar.addColorStop(0, isInfinity ? 'rgba(248, 250, 252, 0.9)' : 'rgba(253, 224, 71, 0.85)');
    pillar.addColorStop(0.55, isInfinity ? 'rgba(56, 189, 248, 0.4)' : 'rgba(250, 204, 21, 0.35)');
    pillar.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pillar;
    ctx.fillRect(-54 * introFlash, -320, 108 * introFlash, 320);
  }

  ctx.restore();
}

function drawDragonBallInfinityAura(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number
) {
  if (f.state === 'defeat' || f.state === 'knockdown') return;
  const pulse = 1 + Math.sin(time * 16) * 0.09;
  ctx.save();
  ctx.translate(f.x, f.y - 6);
  ctx.globalCompositeOperation = 'lighter';

  const grad = ctx.createRadialGradient(0, -82, 10, 0, -82, 148 * pulse);
  grad.addColorStop(0, 'rgba(248, 250, 252, 0.55)');
  grad.addColorStop(0.4, `${f.profile.palette.aura}66`);
  grad.addColorStop(0.75, 'rgba(56, 189, 248, 0.24)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, -84, 84 * pulse, 126 * pulse, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 2.1;
  ctx.globalAlpha = 0.72;
  for (let i = 0; i < 4; i++) {
    const ang = time * 9 + (i * Math.PI) / 2;
    const sx = Math.cos(ang) * 48;
    const sy = -84 + Math.sin(ang) * 66;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang + 0.4) * 16, sy - 16);
    ctx.lineTo(sx + Math.cos(ang - 0.3) * 28, sy - 4);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFighter(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  time: number,
  introFlash = 0
) {

  // Character-specific Victory VFX behind the winning fighter
  if (f.state === 'victory') {
    drawVictoryBackdropVfx(ctx, f, time);
  }

  // Goku (SSJ1 -> SSJ2 -> Infinity Mode) & Vegeta ki aura
  if (f.profile.id === 'goku' || f.profile.id === 'vegeta') {
    drawSuperSaiyanAura(ctx, f, time, introFlash);
  } else if (f.infinityPowered) {
    drawDragonBallInfinityAura(ctx, f, time);
  }

  // Sung Jin-Woo / Beru Shadow Army summoning behind fighter
  if (f.profile.hasShadowArmy) {
    drawShadowArmyAura(ctx, f, time);
  }

  // JoJo Stand manifestation (Star Platinum, GER, The World, Killer Queen)
  if (
    f.profile.hasStand &&
    (f.state === 'rage' ||
      f.state === 'special' ||
      f.state === 'victory' ||
      f.state === 'jab3' ||
      f.rage >= MAX_RAGE)
  ) {
    drawStandAura(ctx, f, time);
  }

  // Obito Uchiha Kamui space-time vortex aura
  if (
    f.profile.hasKamui &&
    (f.kamuiPhaseTimer > 0 ||
      f.state === 'special' ||
      f.state === 'rage' ||
      f.state === 'victory' ||
      f.rage >= MAX_RAGE)
  ) {
    drawKamuiAura(ctx, f, time);
  }

  // Anos Voldigoad rotating crimson Demon King Magic Circle
  if (
    f.profile.id === 'anos' &&
    (f.state === 'special' || f.state === 'rage' || f.state === 'victory' || f.rage >= MAX_RAGE)
  ) {
    ctx.save();
    ctx.translate(f.x, f.y - 86);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = time * 2.2 + (i * Math.PI) / 3;
      const px = Math.cos(a) * 68;
      const py = Math.sin(a) * 68;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // Uchiha Clan Susanoo manifestation during Rage Art, Victory, or when Rage Ready
  if (f.profile.hasSusanoo && (f.state === 'rage' || f.state === 'victory' || f.rage >= MAX_RAGE)) {
    drawSusanooAura(ctx, f, time);
  } else if (
    f.profile.id !== 'goku' &&
    f.profile.id !== 'vegeta' &&
    (f.rage >= MAX_RAGE || f.state === 'rage')
  ) {
    ctx.save();
    const pulse = 1 + Math.sin(time * 14) * 0.08;
    const auraGrad = ctx.createRadialGradient(f.x, f.y - 78, 12, f.x, f.y - 78, 92 * pulse);
    auraGrad.addColorStop(0, f.profile.palette.aura);
    auraGrad.addColorStop(0.55, `${f.profile.palette.aura}44`);
    auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y - 78, 70 * pulse, 96 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (f.state === 'taunt') {
    const tt = Math.min(1, f.stateTimer / 0.85);
    const ringRadius = 28 + tt * 52;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const auraGrad = ctx.createRadialGradient(f.x, f.y - 76, 8, f.x, f.y - 76, 78);
    auraGrad.addColorStop(0, `${f.profile.palette.beamCore}55`);
    auraGrad.addColorStop(0.55, `${f.profile.palette.aura}33`);
    auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y - 76, 56, 82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = Math.max(0, 0.72 * (1 - tt));
    ctx.strokeStyle = f.profile.palette.beamCore;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(f.x, GROUND_Y - 2, ringRadius, ringRadius * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (f.kamuiPhaseTimer > 0) {
    ctx.save();
    ctx.globalAlpha = 0.44 + Math.sin(time * 28) * 0.14;
    drawFighterBody(ctx, f, f.x, f.y, f.facing, f.state, time, false);
    ctx.restore();
  } else {
    drawFighterBody(ctx, f, f.x, f.y, f.facing, f.state, time, false);
  }

  if (f.state === 'victory') {
    drawVictoryForegroundProps(ctx, f, time);
  }

  if (f.state === 'guard') {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(f.x + f.facing * 26, f.y - 78, 62, -Math.PI * 0.42, Math.PI * 0.42, f.facing === -1);
    ctx.stroke();
    ctx.restore();
  }
}

function drawFighterBody(
  ctx: CanvasRenderingContext2D,
  f: FighterEntity,
  x: number,
  y: number,
  facing: 1 | -1,
  state: FighterEntity['state'],
  time: number,
  isGhost: boolean
) {
  const { palette, id } = f.profile;
  const breathe = Math.sin(time * 6 + (f.slot === 'p1' ? 0 : 2)) * 2.5;
  const walkCycle = state === 'walk' ? Math.sin(time * 15) : 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);

  let torsoLean = 0.08;
  let hipY = -66 + breathe;
  let frontArmAngle = -0.35;
  let backArmAngle = 0.45;
  let frontLegAngle = 0.22 + walkCycle * 0.42;
  let backLegAngle = -0.24 - walkCycle * 0.42;
  let punchExtend = 0;
  let kickExtend = 0;

  if (state === 'guard') {
    torsoLean = -0.1;
    hipY = -60;
    frontArmAngle = -1.25;
    backArmAngle = -1.1;
  } else if (state === 'dash') {
    torsoLean = 0.34;
    hipY = -62;
    frontLegAngle = 0.55;
    backLegAngle = -0.58;
  } else if (state === 'jump') {
    torsoLean = 0.15;
    frontLegAngle = 0.48;
    backLegAngle = -0.3;
  } else if (state === 'jab1') {
    torsoLean = 0.24;
    punchExtend = 42;
    frontArmAngle = -1.48;
    backArmAngle = 0.65;
  } else if (state === 'jab2') {
    torsoLean = 0.3;
    punchExtend = 48;
    frontArmAngle = 0.5;
    backArmAngle = -1.52;
  } else if (state === 'jab3') {
    torsoLean = 0.36;
    punchExtend = 54;
    frontArmAngle = -1.6;
    backArmAngle = -1.35;
  } else if (state === 'kick') {
    torsoLean = -0.22;
    hipY = -72;
    kickExtend = 56;
    frontLegAngle = -1.75;
    backLegAngle = 0.18;
  } else if (state === 'special') {
    torsoLean = 0.26;
    punchExtend = 46;
    frontArmAngle = -1.5;
    backArmAngle = -1.42;
  } else if (state === 'rage') {
    torsoLean = 0.18;
    punchExtend = 54;
    frontArmAngle = -1.55;
    backArmAngle = -1.48;
  } else if (state === 'hitstun') {
    torsoLean = -0.32;
    hipY = -64;
    frontArmAngle = 0.7;
    backArmAngle = 0.9;
  } else if (state === 'launched') {
    torsoLean = -0.78;
    hipY = -70;
    frontLegAngle = -0.5;
    backLegAngle = -0.2;
  } else if (state === 'knockdown' || state === 'defeat') {
    ctx.translate(0, -14);
    ctx.rotate(-Math.PI * 0.46);
  } else if (state === 'victory') {
    const vt = f.stateTimer;
    const bob = Math.sin(vt * 4.5) * 4;
    if (id === 'goku') {
      // Super Saiyan Ascension: levitate slightly, fist pumped skyward
      hipY = -82 + bob;
      torsoLean = -0.08;
      frontArmAngle = -2.85 + Math.sin(vt * 6) * 0.08;
      backArmAngle = 0.65;
      frontLegAngle = 0.14;
      backLegAngle = -0.18;
    } else if (id === 'gojo') {
      // Limitless Levitation: serene floating Infinity hand sign
      hipY = -92 + Math.sin(vt * 3.2) * 7;
      torsoLean = -0.06;
      frontArmAngle = -2.55;
      backArmAngle = 0.25;
      frontLegAngle = 0.12;
      backLegAngle = -0.08;
    } else if (id === 'yuji') {
      // Black Flash double-pump brawler stance
      const pump = Math.sin(vt * 8) * 0.22;
      hipY = -68 + Math.abs(Math.sin(vt * 8)) * -4;
      torsoLean = 0.06;
      frontArmAngle = -2.35 + pump;
      backArmAngle = -1.9 - pump;
    } else if (id === 'zoro') {
      // Santoryu crossed-katana samurai stance
      hipY = -66 + bob * 0.4;
      torsoLean = 0.08;
      frontArmAngle = -1.2;
      backArmAngle = -1.85;
      frontLegAngle = 0.34;
      backLegAngle = -0.34;
    } else if (id === 'naruto') {
      // Raising glowing spinning Rasengan overhead
      hipY = -70 + bob * 0.6;
      torsoLean = -0.06;
      frontArmAngle = -2.92;
      backArmAngle = 0.48;
    } else if (id === 'tanjiro') {
      // Hinokami Kagura ceremonial raised blade
      hipY = -68 + bob * 0.5;
      torsoLean = -0.05;
      frontArmAngle = -2.65 + Math.sin(vt * 4) * 0.1;
      backArmAngle = 0.3;
    } else if (id === 'jinwoo') {
      // Shadow Monarch "ARISE" command pose — arms open, slight dark hover
      hipY = -78 + Math.sin(vt * 3.4) * 5;
      torsoLean = -0.04;
      frontArmAngle = -1.15;
      backArmAngle = 1.15;
    } else if (id === 'madara' || id === 'sukuna') {
      // Imperious crossed-arms overlord stance
      hipY = -68 + bob * 0.3;
      torsoLean = -0.1;
      frontArmAngle = -0.95;
      backArmAngle = -0.82;
      frontLegAngle = 0.26;
      backLegAngle = -0.26;
    } else if (id === 'itachi' || id === 'shisui') {
      // Calm Uchiha Mangekyo salute
      hipY = -68 + bob * 0.35;
      torsoLean = -0.04;
      frontArmAngle = -2.15;
      backArmAngle = 0.2;
    } else if (id === 'obito') {
      // Masked Obito levitating calmly while reaching toward Kamui dimension
      hipY = -84 + Math.sin(vt * 3.4) * 5;
      torsoLean = -0.08;
      frontArmAngle = -1.72;
      backArmAngle = 0.52;
    } else if (id === 'muzan') {
      // Adjusting white fedora with one hand while whips unfurl
      hipY = -68 + bob * 0.3;
      torsoLean = -0.06;
      frontArmAngle = -2.35;
      backArmAngle = 0.45;
    } else if (id === 'frieza') {
      // Galactic Emperor levitation with finger raised holding Supernova
      hipY = -94 + Math.sin(vt * 3.6) * 6;
      torsoLean = -0.08;
      frontArmAngle = -2.95;
      backArmAngle = 0.55;
      frontLegAngle = 0.08;
      backLegAngle = -0.14;
    } else if (id === 'beru') {
      // Ant King triumphant roar with claws thrown wide
      hipY = -72 + Math.sin(vt * 9) * 3;
      torsoLean = -0.18;
      frontArmAngle = -2.4 + Math.sin(vt * 10) * 0.14;
      backArmAngle = 1.45 - Math.sin(vt * 10) * 0.14;
    } else if (id === 'jotaro') {
      // Iconic Jotaro finger-point / cap-tip pose
      hipY = -68 + bob * 0.35;
      torsoLean = -0.08;
      frontArmAngle = -1.62;
      backArmAngle = -2.28;
    } else if (id === 'giorno') {
      // Iconic Giorno Golden Wind dramatic pose
      hipY = -72 + bob * 0.45;
      torsoLean = -0.14;
      frontArmAngle = -2.1;
      backArmAngle = 0.72;
    } else if (id === 'dio') {
      // Iconic DIO "WRYYY" arched-back levitation
      hipY = -92 + Math.sin(vt * 3.8) * 6;
      torsoLean = -0.32;
      frontArmAngle = -2.65;
      backArmAngle = 1.15;
    } else if (id === 'kira') {
      // Calm Killer Queen thumb-detonator click pose
      hipY = -68 + bob * 0.3;
      torsoLean = -0.05;
      frontArmAngle = -1.85;
      backArmAngle = 0.38;
    } else if (id === 'rimuru') {
      // True Demon Lord serene levitation
      hipY = -86 + Math.sin(vt * 3.4) * 5;
      torsoLean = -0.04;
      frontArmAngle = -2.1;
      backArmAngle = 0.55;
    } else if (id === 'ichigo') {
      // Tensa Zangetsu Bankai shoulder rest pose
      hipY = -68 + bob * 0.4;
      torsoLean = 0.06;
      frontArmAngle = -2.35;
      backArmAngle = 0.42;
    } else if (id === 'sasuke') {
      // Calm Uchiha Chidori-charged avenger pose
      hipY = -68 + bob * 0.35;
      torsoLean = -0.06;
      frontArmAngle = -1.78;
      backArmAngle = 0.35;
    } else if (id === 'anos') {
      // Imperious Demon King of Tyranny raised Venuzdonoa pose
      hipY = -82 + Math.sin(vt * 3.1) * 4;
      torsoLean = -0.09;
      frontArmAngle = -2.65;
      backArmAngle = 0.52;
    } else if (id === 'vegeta') {
      // Proud Saiyan Prince Super Saiyan Blue hover + clenched Final Flash fist
      hipY = -82 + bob;
      torsoLean = -0.06;
      frontArmAngle = -1.92;
      backArmAngle = 0.72;
      frontLegAngle = 0.2;
      backLegAngle = -0.22;
    } else if (id === 'whis') {
      // Serene floating Angel poise with staff held upright
      hipY = -92 + Math.sin(vt * 3.2) * 5;
      torsoLean = -0.04;
      frontArmAngle = -1.65;
      backArmAngle = 0.38;
      frontLegAngle = 0.1;
      backLegAngle = -0.1;
    } else if (id === 'beerus') {
      // God of Destruction levitation with raised Hakai fingertip
      hipY = -90 + Math.sin(vt * 3.5) * 6;
      torsoLean = -0.1;
      frontArmAngle = -2.75;
      backArmAngle = 0.48;
      frontLegAngle = 0.14;
      backLegAngle = -0.16;
    } else if (id === 'zeno') {
      // Cute floating Omni-King double-hand raised cheer
      hipY = -94 + Math.sin(vt * 4.8) * 7;
      torsoLean = -0.04;
      frontArmAngle = -2.75 + Math.sin(vt * 8) * 0.15;
      backArmAngle = 2.65 - Math.sin(vt * 8) * 0.15;
      frontLegAngle = 0.2;
      backLegAngle = -0.2;
    } else if (id === 'jiraiya') {
      // Gallant Kabuki Toad Sage victory stance
      hipY = -70 + bob * 0.4;
      torsoLean = -0.1;
      frontArmAngle = -2.45;
      backArmAngle = 1.25;
      frontLegAngle = 0.34;
      backLegAngle = -0.34;
    } else if (id === 'pain') {
      // Deva Path floating Almighty Push dominion pose
      hipY = -92 + Math.sin(vt * 3.4) * 6;
      torsoLean = -0.04;
      frontArmAngle = -1.78;
      backArmAngle = 1.55;
      frontLegAngle = 0.12;
      backLegAngle = -0.14;
    } else {
      torsoLean = -0.05;
      frontArmAngle = -2.45;
      backArmAngle = 0.35;
    }
  } else if (state === 'taunt') {
    const tt = f.stateTimer;
    const pose = getCharacterTaunt(id).pose;
    const wave = Math.sin(tt * 14);
    const pulse = Math.sin(tt * 9);

    if (pose === 'beckon') {
      // Come-at-me beckon wave with confident lean back
      torsoLean = -0.14;
      hipY = -68 + Math.abs(pulse) * -3;
      frontArmAngle = -1.65 + wave * 0.32;
      backArmAngle = 0.55;
      frontLegAngle = 0.28;
      backLegAngle = -0.26;
    } else if (pose === 'crossArms') {
      // Imperious crossed-arms overlord smirk
      torsoLean = -0.12;
      hipY = -68 + pulse * 2;
      frontArmAngle = -0.92;
      backArmAngle = -0.84;
      frontLegAngle = 0.26;
      backLegAngle = -0.26;
    } else if (pose === 'hatTip') {
      // Cool hat/fedora tip & sharp forward point
      torsoLean = -0.08;
      hipY = -68 + pulse * 2;
      frontArmAngle = -2.32 + Math.sin(tt * 8) * 0.12;
      backArmAngle = -1.45;
      frontLegAngle = 0.24;
      backLegAngle = -0.24;
    } else if (pose === 'archBack') {
      // Iconic JoJo / DIO dramatic lean-back pose
      torsoLean = -0.34;
      hipY = -74 + pulse * 3.5;
      frontArmAngle = -2.58 + Math.sin(tt * 7) * 0.12;
      backArmAngle = 1.05;
      frontLegAngle = 0.36;
      backLegAngle = -0.2;
    } else if (pose === 'bladeTap') {
      // Swordsman / Survey Corps crisp blade-check salute
      torsoLean = 0.06;
      hipY = -66 + pulse * 2;
      frontArmAngle = -1.25 + wave * 0.14;
      backArmAngle = -1.85;
      frontLegAngle = 0.34;
      backLegAngle = -0.32;
    } else if (pose === 'haloShrug') {
      // Nonchalant "You can't touch me" double-shrug / levitating bob
      torsoLean = -0.08;
      hipY = -74 + Math.sin(tt * 6) * 4;
      frontArmAngle = -1.95 + wave * 0.15;
      backArmAngle = 1.85 - wave * 0.15;
      frontLegAngle = 0.18;
      backLegAngle = -0.18;
    } else if (pose === 'clawRoar') {
      // Feral predator / Titan roar with claws spread wide
      torsoLean = -0.22;
      hipY = -70 + Math.abs(wave) * -3.5;
      frontArmAngle = -2.35 + wave * 0.18;
      backArmAngle = 1.45 - wave * 0.18;
      frontLegAngle = 0.36;
      backLegAngle = -0.34;
    } else if (pose === 'chestThump') {
      // Fiery shonen chest-thump & skyward grin
      torsoLean = -0.08;
      hipY = -69 + Math.abs(wave) * -3;
      frontArmAngle = -2.65 + wave * 0.16;
      backArmAngle = -1.05;
      frontLegAngle = 0.28;
      backLegAngle = -0.26;
    } else if (pose === 'fingerSnap') {
      // Calculating mastermind finger snap / single-finger taunt
      torsoLean = -0.08;
      hipY = -71 + pulse * 2.5;
      frontArmAngle = -2.18 + Math.sin(tt * 10) * 0.18;
      backArmAngle = 0.42;
      frontLegAngle = 0.2;
      backLegAngle = -0.22;
    } else {
      // auraFlex: fiery double-fist power pump
      torsoLean = 0.05;
      hipY = -66 + Math.abs(wave) * -4;
      frontArmAngle = -2.25 + wave * 0.2;
      backArmAngle = -1.85 - wave * 0.2;
      frontLegAngle = 0.32;
      backLegAngle = -0.32;
    }
  }

  const hitFlash = !isGhost && f.hitFlashTimer > 0;
  const primaryColor = isGhost ? palette.aura : hitFlash ? '#ffffff' : palette.primary;
  const secondaryColor = isGhost ? palette.accent : hitFlash ? '#f8fafc' : palette.secondary;
  const skinColor = isGhost ? palette.aura : hitFlash ? '#ffffff' : palette.skin;
  const hairColor = isGhost ? palette.accent : hitFlash ? '#ffffff' : palette.hair;

  // Tail for Frieza, Beerus & Meruem
  if ((id === 'frieza' || id === 'beerus' || id === 'meruem') && !isGhost) {
    ctx.strokeStyle = hitFlash ? '#ffffff' : id === 'beerus' ? '#9333ea' : id === 'meruem' ? '#166534' : '#e2e8f0';
    ctx.lineWidth = id === 'beerus' ? 6.5 : 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, hipY + 8);
    ctx.quadraticCurveTo(
      -48,
      hipY + 18 + Math.sin(time * 9) * 14,
      -68,
      hipY - 12 + Math.cos(time * 8) * 12
    );
    ctx.stroke();
    if (!hitFlash && (id === 'frieza' || id === 'meruem')) {
      ctx.strokeStyle = id === 'meruem' ? '#eab308' : '#7e22ce';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  // Flowing back capes, Akatsuki cloaks, Goku obi sash tails & Jiraiya back scroll
  if (!isGhost) {
    const billow = Math.sin(time * 7.5 + (f.slot === 'p1' ? 0 : 1.7)) * 7;
    if (id === 'goku' || id === 'gokublack') {
      // Fluttering waist sash tails
      ctx.strokeStyle = hitFlash ? '#ffffff' : id === 'gokublack' ? '#dc2626' : '#1d4ed8';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, hipY + 3);
      ctx.quadraticCurveTo(-28, hipY + 14 + billow * 0.6, -38, hipY + 28 + billow);
      ctx.stroke();
    } else if (id === 'jiraiya') {
      // Iconic Toad Sage giant scroll strapped diagonally across back
      ctx.save();
      ctx.translate(-8, hipY - 26);
      ctx.rotate(-0.62);
      ctx.fillStyle = hitFlash ? '#ffffff' : '#f5f5f4';
      ctx.strokeStyle = hitFlash ? '#ffffff' : '#991b1b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-26, -7, 52, 14, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hitFlash ? '#ffffff' : '#b91c1c';
      ctx.fillRect(-26, -7, 8, 14);
      ctx.fillRect(18, -7, 8, 14);
      ctx.restore();
    } else if (id === 'saitama' || id === 'piccolo' || id === 'minato' || id === 'aizen' || id === 'rengoku') {
      // Billowing white / flame hero & Hokage capes
      ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-12, hipY - 48);
      ctx.lineTo(-42 - Math.abs(billow) * 0.6, hipY + 46);
      ctx.lineTo(-4, hipY + 42 + billow * 0.35);
      ctx.lineTo(10, hipY - 8);
      ctx.closePath();
      ctx.fill();
      if (!hitFlash) {
        ctx.strokeStyle = id === 'minato' || id === 'rengoku' ? '#f97316' : id === 'piccolo' ? '#7e22ce' : '#94a3b8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (id === 'ulquiorra') {
      // Segunda Etapa black bat wings
      ctx.fillStyle = hitFlash ? '#ffffff' : '#090b10';
      ctx.beginPath();
      ctx.moveTo(-10, hipY - 38);
      ctx.lineTo(-64, hipY - 70 + billow);
      ctx.lineTo(-48, hipY - 12);
      ctx.lineTo(-26, hipY + 18);
      ctx.closePath();
      ctx.fill();
    } else if (id === 'pain' || id === 'itachi' || id === 'obito' || id === 'jinwoo' || id === 'ichigo' || id === 'rimuru' || id === 'blackbeard' || id === 'kaido') {
      // Billowing dark Akatsuki / Hunter / Bankai / Yonko coat tail
      ctx.fillStyle = hitFlash ? '#ffffff' : id === 'jinwoo' ? '#0f1320' : id === 'kaido' ? '#4c1d95' : '#11131d';
      ctx.beginPath();
      ctx.moveTo(-12, hipY - 12);
      ctx.lineTo(-34 - Math.abs(billow) * 0.5, hipY + 46);
      ctx.lineTo(-4, hipY + 42 + billow * 0.35);
      ctx.lineTo(10, hipY + 4);
      ctx.closePath();
      ctx.fill();
      if (!hitFlash) {
        ctx.strokeStyle = id === 'jinwoo' ? '#7c3aed' : id === 'kaido' ? '#f97316' : '#dc2626';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
  }

  // Limb outfit colors per character for authentic look
  const armUpperColor =
    id === 'goku'
      ? skinColor
      : id === 'vegeta'
      ? '#1d4ed8'
      : id === 'beerus'
      ? skinColor
      : primaryColor;
  const armLowerColor =
    id === 'goku'
      ? skinColor
      : id === 'vegeta'
      ? '#f8fafc'
      : id === 'frieza'
      ? '#7e22ce'
      : id === 'pain' || id === 'itachi' || id === 'obito'
      ? primaryColor
      : skinColor;
  const armCuffColor =
    id === 'goku'
      ? '#1d4ed8'
      : id === 'vegeta'
      ? '#eab308'
      : id === 'beerus'
      ? '#facc15'
      : undefined;

  const legUpperColor =
    id === 'vegeta' ? '#1d4ed8' : id === 'frieza' ? '#f1f5f9' : primaryColor;
  const legLowerColor =
    id === 'goku'
      ? '#1d4ed8'
      : id === 'vegeta'
      ? '#f8fafc'
      : id === 'frieza'
      ? '#7e22ce'
      : id === 'jiraiya' || id === 'naruto' || id === 'sasuke'
      ? '#1e293b'
      : secondaryColor;
  const legTrimColor =
    id === 'goku' ? '#dc2626' : id === 'vegeta' ? '#eab308' : undefined;

  // Back Leg (darkened for 3D depth separation)
  drawLimb(
    ctx,
    -7,
    hipY + 6,
    backLegAngle,
    58,
    16.5,
    hitFlash ? '#ffffff' : legUpperColor,
    hitFlash ? '#ffffff' : legLowerColor,
    true,
    isGhost,
    false,
    hitFlash ? undefined : legTrimColor
  );

  // Back Arm (darkened for 3D depth separation)
  drawLimb(
    ctx,
    -9,
    hipY - 40,
    backArmAngle,
    47 + (state === 'jab2' || state === 'special' || state === 'rage' ? punchExtend * 0.65 : 0),
    14.5,
    hitFlash ? '#ffffff' : armUpperColor,
    hitFlash ? '#ffffff' : armLowerColor,
    true,
    isGhost,
    true,
    hitFlash ? undefined : armCuffColor
  );

  // Sculpted 3D-Shaded Athletic V-Taper Torso
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(torsoLean);

  // Madara Uchiha's iconic Gunbai War Fan strapped behind his back
  if (id === 'madara' && !isGhost) {
    ctx.save();
    ctx.translate(-8, -32);
    ctx.rotate(-0.48);
    // Wooden staff handle
    ctx.fillStyle = hitFlash ? '#ffffff' : '#572a12';
    ctx.fillRect(-3, -2, 6, 62);
    // Gourd-shaped Gunbai fan body
    ctx.fillStyle = hitFlash ? '#ffffff' : '#e7dcc8';
    ctx.strokeStyle = hitFlash ? '#ffffff' : '#991b1b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -16, 17, 0, Math.PI * 2);
    ctx.arc(0, -34, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(-6, -16, 2.8, 0, Math.PI * 2);
      ctx.arc(6, -16, 2.8, 0, Math.PI * 2);
      ctx.arc(0, -34, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Base torso silhouette (athletic V-taper shoulders -> waist)
  ctx.fillStyle = primaryColor;
  ctx.beginPath();
  ctx.moveTo(-22, -52);
  ctx.lineTo(24, -52);
  ctx.quadraticCurveTo(21, -22, 14, 12);
  ctx.lineTo(-14, 12);
  ctx.quadraticCurveTo(-19, -22, -22, -52);
  ctx.closePath();
  ctx.fill();

  // 3D Volumetric cylindrical lighting & rim specular over torso
  if (!isGhost && !hitFlash) {
    const torsoShade = ctx.createLinearGradient(-22, -52, 24, -10);
    torsoShade.addColorStop(0, 'rgba(0, 0, 0, 0.44)');
    torsoShade.addColorStop(0.42, 'rgba(255, 255, 255, 0.14)');
    torsoShade.addColorStop(0.78, 'rgba(255, 255, 255, 0.24)');
    torsoShade.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
    ctx.fillStyle = torsoShade;
    ctx.fill();

    // Anime cel-shaded torso contour + bright rim highlight
    ctx.strokeStyle = 'rgba(9, 11, 16, 0.88)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(22, -49);
    ctx.quadraticCurveTo(19, -22, 13, 9);
    ctx.stroke();
  }

  ctx.fillStyle = secondaryColor;
  if (id === 'goku') {
    // Deep blue V-neck Turtle Hermit undershirt + chest kanji badge + tied blue obi sash
    ctx.fillStyle = hitFlash ? '#ffffff' : '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(-12, -52);
    ctx.lineTo(14, -52);
    ctx.lineTo(4, -30);
    ctx.closePath();
    ctx.fill();
    // White-gold Turtle / Go kanji seal on chest
    if (!hitFlash && !isGhost) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(10, -34, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(8, -36, 4, 4);
    }
    ctx.fillStyle = hitFlash ? '#ffffff' : '#1d4ed8';
    ctx.fillRect(-15, -2, 30, 10);
  } else if (id === 'yuji') {
    ctx.beginPath();
    ctx.ellipse(0, -48, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'zoro') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#22c55e';
    ctx.fillRect(-16, -6, 32, 13);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-15, -3, 30, 5);
    // Diagonal samurai chest scar & waist katana scabbards
    if (!hitFlash && !isGhost) {
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -44);
      ctx.lineTo(10, -22);
      ctx.stroke();
    }
  } else if (id === 'naruto') {
    ctx.fillRect(-16, -48, 32, 14);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.beginPath();
    ctx.arc(0, -24, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'tanjiro') {
    ctx.fillRect(-14, -44, 10, 10);
    ctx.fillRect(4, -44, 10, 10);
    ctx.fillRect(-5, -32, 10, 10);
    ctx.fillRect(-14, -20, 10, 10);
    ctx.fillRect(4, -20, 10, 10);
  } else if (id === 'itachi' || id === 'pain' || id === 'obito') {
    // High Akatsuki cloak collar with crimson lining + iconic white-outlined red clouds
    ctx.fillStyle = hitFlash ? '#ffffff' : '#181825';
    ctx.fillRect(-16, -56, 32, 13);
    if (!hitFlash && !isGhost) {
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-16, -56, 32, 13);
    }
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.strokeStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(-7, -26, 7.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!hitFlash && !isGhost) ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(7, -12, 7.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!hitFlash && !isGhost) ctx.stroke();
    if (id === 'obito') {
      ctx.fillStyle = hitFlash ? '#ffffff' : '#ea580c';
      ctx.fillRect(-15, -4, 30, 6);
    }
  } else if (id === 'shisui') {
    ctx.fillRect(-14, -52, 28, 10);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#22c55e';
    ctx.fillRect(-14, -4, 28, 6);
  } else if (id === 'muzan') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.fillRect(-4, -48, 8, 22);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#e11d48';
    ctx.fillRect(-2, -44, 4, 18);
  } else if (id === 'sukuna') {
    ctx.beginPath();
    ctx.moveTo(-18, -50);
    ctx.lineTo(14, 6);
    ctx.lineTo(4, 10);
    ctx.lineTo(-18, -32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : palette.accent;
    ctx.fillRect(-15, -4, 30, 9);
  } else if (id === 'frieza') {
    // Glossy purple Final Form chest dome & waist bio-armor
    ctx.fillStyle = hitFlash ? '#ffffff' : '#7e22ce';
    ctx.beginPath();
    ctx.ellipse(4, -34, 12, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.fillStyle = 'rgba(233, 213, 255, 0.45)';
      ctx.beginPath();
      ctx.ellipse(6, -37, 5, 3, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = hitFlash ? '#ffffff' : '#6b21a8';
    ctx.fillRect(-14, -3, 28, 7);
  } else if (id === 'madara') {
    // Layered Sengoku crimson samurai armor plates + shoulder pauldrons + Uchiha crest belt
    ctx.fillStyle = hitFlash ? '#ffffff' : '#7f1d1d';
    ctx.strokeStyle = hitFlash ? '#ffffff' : '#450a0a';
    ctx.lineWidth = 2;
    // Shoulder pauldrons
    ctx.fillRect(-26, -54, 12, 16);
    ctx.strokeRect(-26, -54, 12, 16);
    ctx.fillRect(14, -54, 12, 16);
    ctx.strokeRect(14, -54, 12, 16);
    // Layered chest & abdomen armor plates
    ctx.strokeRect(-16, -46, 32, 14);
    ctx.strokeRect(-14, -29, 28, 13);
    ctx.strokeRect(-13, -14, 26, 9);
    // Dark waist sash & glowing Uchiha buckle
    ctx.fillStyle = hitFlash ? '#ffffff' : '#1e1b4b';
    ctx.fillRect(-15, -4, 30, 8);
    if (!hitFlash && !isGhost) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(2, 0, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'gojo') {
    ctx.fillRect(-14, -56, 28, 12);
  } else if (id === 'jinwoo') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#1e1b4b';
    ctx.fillRect(-15, -54, 30, 12);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#7c3aed';
    ctx.fillRect(-3, -48, 6, 48);
  } else if (id === 'beru') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#6d28d9';
    ctx.fillRect(-14, -44, 28, 7);
    ctx.fillRect(-12, -30, 24, 7);
  } else if (id === 'jotaro') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(-14, -50, 28, 6);
    ctx.fillRect(-4, -42, 8, 28);
  } else if (id === 'giorno') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.arc(0, -34, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-14, -6, 28, 6);
  } else if (id === 'dio') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#16a34a';
    ctx.fillRect(-15, -4, 30, 8);
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'kira') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#18181b';
    ctx.fillRect(-4, -48, 8, 40);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.arc(0, -32, 3, 0, Math.PI * 2);
    ctx.arc(0, -18, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'levi') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.fillRect(-5, -50, 10, 16);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#78350f';
    ctx.fillRect(-15, -4, 30, 7);
  } else if (id === 'edward') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#18181b';
    ctx.fillRect(-7, -48, 14, 48);
  } else if (id === 'luffy') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(-15, -4, 30, 9);
    ctx.strokeStyle = hitFlash ? '#ffffff' : '#991b1b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -38);
    ctx.lineTo(6, -26);
    ctx.moveTo(6, -38);
    ctx.lineTo(-6, -26);
    ctx.stroke();
  } else if (id === 'deku') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-15, -4, 30, 8);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#64748b';
    ctx.fillRect(-14, -52, 28, 8);
  } else if (id === 'light') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#b91c1c';
    ctx.fillRect(-3, -48, 6, 36);
  } else if (id === 'bradley') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#eab308';
    ctx.fillRect(-14, -46, 28, 4);
    ctx.fillRect(-15, -4, 30, 6);
  } else if (id === 'hisoka') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#db2777';
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(8, -30);
    ctx.lineTo(0, -20);
    ctx.lineTo(-8, -30);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'rimuru') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -50, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f59e0b';
    ctx.fillRect(-15, -3, 30, 6);
  } else if (id === 'ichigo') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-15, -5, 30, 8);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-16, -50);
    ctx.lineTo(14, -8);
    ctx.lineTo(8, -4);
    ctx.lineTo(-18, -42);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'sasuke') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#334155';
    ctx.fillRect(-14, -55, 28, 10);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#9333ea';
    ctx.fillRect(-16, -5, 32, 9);
  } else if (id === 'anos') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-8, -50);
    ctx.lineTo(10, -50);
    ctx.lineTo(2, -24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-15, -4, 30, 6);
  } else if (id === 'vegeta') {
    // Classic white ribbed Saiyan Battle Armor breastplate + golden shoulder straps
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-20, -51, 41, 37, 5);
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-16, -34);
      ctx.lineTo(17, -34);
      ctx.moveTo(-14, -26);
      ctx.lineTo(15, -26);
      ctx.stroke();
    }
    ctx.fillStyle = hitFlash ? '#ffffff' : '#eab308';
    ctx.fillRect(-22, -54, 14, 8);
    ctx.fillRect(10, -54, 14, 8);
    ctx.fillRect(-15, -20, 30, 5);
  } else if (id === 'whis') {
    if (!hitFlash && !isGhost) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -55, 25, 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = hitFlash ? '#ffffff' : '#0f172a';
    ctx.fillRect(-5, -50, 12, 46);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#38bdf8';
    ctx.fillRect(-15, -5, 30, 8);
  } else if (id === 'beerus') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(-20, -52);
    ctx.lineTo(22, -52);
    ctx.lineTo(13, -34);
    ctx.lineTo(-13, -34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#06b6d4';
    ctx.fillRect(-11, -46, 22, 4);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#1d4ed8';
    ctx.fillRect(-15, -5, 30, 9);
  } else if (id === 'zeno') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(-17, -50, 35, 7);
    ctx.fillRect(-5, -44, 10, 46);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#e11d48';
    ctx.beginPath();
    ctx.arc(0, -28, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'jiraiya') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#b91c1c';
    ctx.fillRect(-20, -52, 13, 56);
    ctx.fillRect(8, -52, 13, 56);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#18181b';
    ctx.fillRect(-15, -4, 30, 7);
  } else if (id === 'gohan' || id === 'piccolo') {
    ctx.fillStyle = hitFlash ? '#ffffff' : id === 'gohan' ? '#dc2626' : '#7e22ce';
    ctx.fillRect(-15, -4, 30, 9);
    if (id === 'piccolo') {
      ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
      ctx.fillRect(-23, -54, 46, 10);
    }
  } else if (id === 'trunks') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#eab308';
    ctx.fillRect(-15, -5, 30, 7);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#0f172a';
    ctx.fillRect(-8, -52, 16, 20);
  } else if (id === 'kakashi') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#166534';
    ctx.fillRect(-18, -50, 36, 36);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.beginPath();
    ctx.arc(-16, -34, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'minato') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f97316';
    ctx.fillRect(-14, -4, 28, 7);
    ctx.fillRect(-10, -48, 20, 10);
  } else if (id === 'yuta' || id === 'megumi') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#1e293b';
    ctx.fillRect(-16, -54, 32, 11);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.arc(8, -46, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'saitama') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.fillRect(-3, -48, 6, 34);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#0f172a';
    ctx.fillRect(-15, -5, 30, 8);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.arc(2, -1, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'allmight') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-18, -32, 36, 12);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(-15, -5, 30, 7);
  } else if (id === 'asta') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-16, -52, 32, 10);
    ctx.fillRect(-15, -4, 30, 7);
  } else if (id === 'rengoku') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f97316';
    ctx.fillRect(-18, -50, 12, 48);
    ctx.fillRect(6, -50, 12, 48);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.fillRect(-15, -4, 30, 6);
  } else if (id === 'broly') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#7c3aed';
    ctx.fillRect(-17, -6, 34, 14);
    if (!hitFlash && !isGhost) {
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-12, -40);
      ctx.lineTo(12, -16);
      ctx.stroke();
    }
  } else if (id === 'cell') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#090b10';
    ctx.fillRect(-12, -46, 24, 18);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(-15, -6, 30, 8);
  } else if (id === 'kidbuu') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#eab308';
    ctx.fillRect(-15, -4, 30, 8);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#090b10';
    ctx.fillRect(-4, -3, 8, 6);
  } else if (id === 'gokublack') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-15, -4, 30, 9);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#090b10';
    ctx.fillRect(-12, -52, 24, 18);
  } else if (id === 'aizen') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#7c3aed';
    ctx.fillRect(-15, -5, 30, 9);
  } else if (id === 'ulquiorra') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.fillRect(-14, -52, 28, 12);
    if (!hitFlash && !isGhost) {
      ctx.fillStyle = '#090b10';
      ctx.beginPath();
      ctx.arc(4, -34, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'kaido') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-16, -6, 32, 11);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(-16, -2, 32, 4);
  } else if (id === 'blackbeard') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#b91c1c';
    ctx.fillRect(-15, -5, 30, 9);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(-18, -50, 10, 12);
    ctx.fillRect(8, -50, 10, 12);
  } else if (id === 'meruem') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#7e22ce';
    ctx.fillRect(-14, -46, 28, 22);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(-15, -4, 30, 7);
  } else if (id === 'allforone') {
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-3, -48, 6, 36);
  }

  // 3D Neck cylinder with chin shadow
  ctx.fillStyle = skinColor;
  ctx.fillRect(-6, -60, 12, 12);
  if (!isGhost && !hitFlash) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(-6, -60, 12, 5);
  }

  // Sculpted Anime Jawline & Cel-Shaded Head
  ctx.save();
  ctx.translate(2, -71);
  ctx.fillStyle = skinColor;
  ctx.beginPath();
  ctx.moveTo(-17, -4);
  ctx.bezierCurveTo(-18, -22, 18, -22, 18, -3);
  ctx.lineTo(17, 7);
  ctx.quadraticCurveTo(13, 17, 3, 19);
  ctx.quadraticCurveTo(-10, 18, -16, 8);
  ctx.closePath();
  ctx.fill();

  if (!isGhost && !hitFlash) {
    const headShade = ctx.createRadialGradient(6, -6, 2, 0, 0, 20);
    headShade.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    headShade.addColorStop(0.62, 'rgba(0, 0, 0, 0)');
    headShade.addColorStop(1, 'rgba(0, 0, 0, 0.36)');
    ctx.fillStyle = headShade;
    ctx.fill();

    // Crisp anime cel head outline
    ctx.strokeStyle = 'rgba(9, 11, 16, 0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawFighterHeadDetails(
    ctx,
    id,
    hairColor,
    palette.accent,
    hitFlash,
    isGhost,
    f.gokuForm ?? 'ssj1'
  );
  ctx.restore();

  ctx.restore(); // end torso

  // Front Leg (brighter 3D foreground lighting)
  drawLimb(
    ctx,
    8,
    hipY + 6,
    frontLegAngle,
    59 + (state === 'kick' ? kickExtend * 0.55 : 0),
    16.5,
    hitFlash ? '#ffffff' : legUpperColor,
    hitFlash ? '#ffffff' : legLowerColor,
    false,
    isGhost,
    false,
    hitFlash ? undefined : legTrimColor
  );

  // Front Arm (brighter 3D foreground lighting)
  drawLimb(
    ctx,
    10,
    hipY - 40,
    frontArmAngle,
    49 + (state === 'jab1' || state === 'jab3' || state === 'special' || state === 'rage' ? punchExtend * 0.72 : 0),
    14.5,
    hitFlash ? '#ffffff' : armUpperColor,
    hitFlash ? '#ffffff' : armLowerColor,
    false,
    isGhost,
    true,
    hitFlash ? undefined : armCuffColor
  );

  // Signature Weapons (Zoro's katanas, Tanjiro's Nichirin flame blade, Muzan's blood whip)
  if (!isGhost && (state === 'jab1' || state === 'jab2' || state === 'jab3' || state === 'special' || state === 'rage')) {
    if (id === 'zoro') {
      ctx.save();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(30, hipY - 36);
      ctx.lineTo(106, hipY - 56);
      ctx.moveTo(28, hipY - 28);
      ctx.lineTo(100, hipY - 34);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(30, hipY - 36);
      ctx.lineTo(106, hipY - 56);
      ctx.stroke();
      ctx.restore();
    } else if (id === 'tanjiro') {
      ctx.save();
      ctx.strokeStyle = state === 'rage' ? '#f97316' : '#38bdf8';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(32, hipY - 34);
      ctx.lineTo(104, hipY - 54);
      ctx.stroke();
      ctx.restore();
    } else if (id === 'muzan') {
      ctx.save();
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(24, hipY - 34);
      ctx.quadraticCurveTo(68, hipY - 72, 114, hipY - 30);
      ctx.stroke();
      ctx.restore();
    } else if (id === 'jinwoo') {
      // Twin Shadow Monarch daggers with violet-cyan trails
      ctx.save();
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(30, hipY - 36);
      ctx.lineTo(94, hipY - 52);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(30, hipY - 36);
      ctx.lineTo(94, hipY - 52);
      ctx.stroke();
      ctx.restore();
    } else if (id === 'beru') {
      // Violet-cyan Ant King claw slash
      ctx.save();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(28, hipY - 40);
      ctx.lineTo(92, hipY - 48);
      ctx.moveTo(28, hipY - 30);
      ctx.lineTo(90, hipY - 30);
      ctx.stroke();
      ctx.restore();
    } else if (id === 'levi' || id === 'bradley') {
      // Dual ODM blades / Wrath dual sabers
      ctx.save();
      ctx.strokeStyle = id === 'levi' ? '#e2e8f0' : '#ef4444';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(28, hipY - 36);
      ctx.lineTo(98, hipY - 52);
      ctx.moveTo(24, hipY - 26);
      ctx.lineTo(94, hipY - 26);
      ctx.stroke();
      ctx.restore();
    } else if (id === 'edward') {
      // Transmuted glowing automail arm blade
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(28, hipY - 34);
      ctx.lineTo(96, hipY - 46);
      ctx.stroke();
      ctx.restore();
    } else if (id === 'ichigo') {
      // Tensa Zangetsu Bankai black katana with crimson-white Getsuga edge
      ctx.save();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(28, hipY - 34);
      ctx.lineTo(112, hipY - 58);
      ctx.stroke();
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    } else if (id === 'anos') {
      // Venuzdonoa obsidian-crimson Demon King greatsword
      ctx.save();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(28, hipY - 36);
      ctx.lineTo(116, hipY - 56);
      ctx.stroke();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    } else if (id === 'rimuru') {
      // Tempest katana with cyan-violet Demon Lord aura
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(28, hipY - 34);
      ctx.lineTo(100, hipY - 52);
      ctx.stroke();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    } else if (id === 'sasuke') {
      // Kusanagi blade + crackling electric-cyan Chidori lightning around fist
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(30, hipY - 36);
      ctx.lineTo(98, hipY - 50);
      ctx.stroke();
      if (state === 'special' || state === 'jab3' || state === 'rage') {
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 4; i++) {
          const a = time * 18 + i * 1.5;
          ctx.beginPath();
          ctx.moveTo(52, hipY - 38);
          ctx.lineTo(52 + Math.cos(a) * 26, hipY - 38 + Math.sin(a) * 22);
          ctx.stroke();
        }
      }
      ctx.restore();
    } else if (id === 'whis') {
      // Whis Angel Scepter with glowing cyan-gold temporal orb
      ctx.save();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(28, hipY + 12);
      ctx.lineTo(68, hipY - 76);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(71, hipY - 82, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(71, hipY - 82, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (id === 'trunks' || id === 'yuta' || id === 'rengoku' || id === 'asta') {
      const bladeOuter =
        id === 'trunks' ? '#38bdf8' : id === 'yuta' ? '#ec4899' : id === 'rengoku' ? '#f97316' : '#dc2626';
      const bladeInner = id === 'asta' ? '#090b10' : '#ffffff';
      ctx.save();
      ctx.strokeStyle = bladeOuter;
      ctx.lineWidth = id === 'asta' ? 11 : 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(28, hipY - 34);
      ctx.lineTo(108, hipY - 56);
      ctx.stroke();
      ctx.strokeStyle = bladeInner;
      ctx.lineWidth = id === 'asta' ? 5 : 2.5;
      ctx.stroke();
      ctx.restore();
    } else if (id === 'gokublack' || id === 'ulquiorra') {
      ctx.save();
      ctx.strokeStyle = id === 'gokublack' ? '#ec4899' : '#22c55e';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(28, hipY - 36);
      ctx.lineTo(112, hipY - 50);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    } else if (id === 'kaido') {
      // Hassaikai spiked kanabo club
      ctx.save();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(24, hipY - 34);
      ctx.lineTo(104, hipY - 58);
      ctx.stroke();
      ctx.restore();
    } else if (id === 'minato') {
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(30, hipY - 36);
      ctx.lineTo(86, hipY - 46);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Enhanced High-Energy Anime Motion Smear Arcs
  if (!isGhost && (state === 'jab1' || state === 'jab2' || state === 'jab3' || state === 'kick' || state === 'special' || state === 'rage')) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    if (state === 'kick') {
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 11;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(24, hipY - 12, 72, -1.35, 0.35);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(26, hipY - 12, 68, -1.15, 0.22);
      ctx.stroke();
    } else {
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = state === 'jab3' || state === 'rage' ? 10 : 6;
      ctx.globalAlpha = 0.58;
      ctx.beginPath();
      ctx.arc(26, hipY - 34, 62, -0.82, 0.62);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = state === 'jab3' || state === 'rage' ? 3.5 : 2.2;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc(28, hipY - 34, 58, -0.68, 0.48);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  thickness: number,
  mainColor: string,
  endColor: string,
  isBackLimb = false,
  isGhost = false,
  isArm = false,
  cuffColor?: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Upper 3D tapered muscle limb
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.roundRect(-thickness * 0.54, 0, thickness * 1.08, length * 0.7, thickness * 0.48);
  ctx.fill();

  // Lower forearm / boot cylinder
  ctx.fillStyle = endColor;
  ctx.beginPath();
  ctx.roundRect(-thickness * 0.46, length * 0.6, thickness * 0.92, length * 0.4, thickness * 0.42);
  ctx.fill();

  // Optional wristband / boot cuff band
  if (cuffColor && !isGhost) {
    ctx.fillStyle = cuffColor;
    ctx.fillRect(-thickness * 0.5, length * 0.68, thickness, Math.max(4, length * 0.11));
  }

  // Clenched anime fist or boot cap at tip
  ctx.fillStyle = endColor;
  ctx.beginPath();
  if (isArm) {
    ctx.arc(0, length * 0.96, thickness * 0.48, 0, Math.PI * 2);
  } else {
    ctx.ellipse(thickness * 0.14, length * 0.96, thickness * 0.56, thickness * 0.38, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  // 3D cylindrical specular highlight & core shadow overlay
  const shade = ctx.createLinearGradient(-thickness / 2, 0, thickness / 2, 0);
  if (isBackLimb) {
    shade.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    shade.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
  } else {
    shade.addColorStop(0, 'rgba(0, 0, 0, 0.36)');
    shade.addColorStop(0.45, 'rgba(255, 255, 255, 0.24)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.18)');
  }
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.roundRect(-thickness * 0.52, 0, thickness * 1.04, length, thickness * 0.46);
  ctx.fill();

  if (!isGhost) {
    ctx.strokeStyle = isBackLimb ? 'rgba(9, 11, 16, 0.72)' : 'rgba(9, 11, 16, 0.92)';
    ctx.lineWidth = 1.7;
    ctx.stroke();
  }

  // 3D Shoulder / Hip joint sphere cap
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.arc(0, 2, thickness * 0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isBackLimb ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.arc(2, 0, thickness * 0.36, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFighterHeadDetails(
  ctx: CanvasRenderingContext2D,
  id: FighterEntity['profile']['id'],
  hairColor: string,
  accentColor: string,
  hitFlash: boolean,
  isGhost: boolean,
  gokuForm: GokuForm = 'ssj1'
) {
  ctx.fillStyle = hairColor;

  if (id === 'goku') {
    const isInfinity = gokuForm === 'infinity';
    const isSsj2 = gokuForm === 'ssj2';
    // SSJ1 gold -> SSJ2 sharper electric gold -> Infinity Mode radiant silver-white hair
    ctx.fillStyle = hitFlash
      ? '#ffffff'
      : isGhost
      ? hairColor
      : isInfinity
      ? '#e2e8f0'
      : isSsj2
      ? '#fde047'
      : '#facc15';
    ctx.beginPath();
    ctx.moveTo(-17, -2);
    ctx.lineTo(isSsj2 ? -39 : isInfinity ? -36 : -34, isSsj2 ? -15 : -12);
    ctx.lineTo(-17, -17);
    ctx.lineTo(isSsj2 ? -33 : -29, isSsj2 ? -38 : -32);
    ctx.lineTo(-7, -25);
    ctx.lineTo(0, isSsj2 ? -47 : isInfinity ? -42 : -40);
    ctx.lineTo(10, -25);
    ctx.lineTo(isSsj2 ? 32 : 27, isSsj2 ? -36 : -30);
    ctx.lineTo(17, -14);
    ctx.lineTo(isSsj2 ? 33 : 29, -8);
    ctx.lineTo(15, -4);
    ctx.closePath();
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.strokeStyle = isInfinity ? '#64748b' : isSsj2 ? '#b45309' : '#a16207';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Forehead locks & inner cel highlight
      ctx.fillStyle = isInfinity ? '#ffffff' : isSsj2 ? '#fef9c3' : '#fef08a';
      ctx.beginPath();
      if (isSsj2) {
        // Sharper swept SSJ2 twin bangs
        ctx.moveTo(-2, -17);
        ctx.lineTo(-8, -3);
        ctx.lineTo(1, -11);
        ctx.lineTo(10, -1);
        ctx.lineTo(15, -13);
        ctx.lineTo(20, -2);
        ctx.lineTo(18, -14);
      } else {
        ctx.moveTo(-4, -16);
        ctx.lineTo(-10, -4);
        ctx.lineTo(0, -10);
        ctx.lineTo(6, -2);
        ctx.lineTo(12, -11);
        ctx.lineTo(17, -3);
        ctx.lineTo(16, -13);
      }
      ctx.closePath();
      ctx.fill();
    }
  } else if (id === 'naruto') {
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(-30, -10);
    ctx.lineTo(-16, -15);
    ctx.lineTo(-26, -28);
    ctx.lineTo(-6, -22);
    ctx.lineTo(0, -34);
    ctx.lineTo(10, -22);
    ctx.lineTo(24, -26);
    ctx.lineTo(16, -12);
    ctx.lineTo(26, -6);
    ctx.lineTo(14, -4);
    ctx.closePath();
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-16, -13, 32, 6);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, -12.5, 14, 5);
    }
  } else if (id === 'gojo') {
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(-22, -24);
    ctx.lineTo(-8, -20);
    ctx.lineTo(0, -34);
    ctx.lineTo(10, -22);
    ctx.lineTo(22, -24);
    ctx.lineTo(16, -6);
    ctx.closePath();
    ctx.fill();
    if (!isGhost) {
      ctx.fillStyle = hitFlash ? '#ffffff' : '#090b10';
      ctx.fillRect(-16, -9, 34, 10);
    }
  } else if (id === 'zoro' || id === 'tanjiro' || id === 'shisui' || id === 'yuji' || id === 'sukuna' || id === 'jinwoo') {
    ctx.beginPath();
    ctx.moveTo(-17, -4);
    ctx.lineTo(-23, -18);
    ctx.lineTo(-9, -18);
    ctx.lineTo(-2, -30);
    ctx.lineTo(9, -20);
    ctx.lineTo(21, -20);
    ctx.lineTo(17, -4);
    ctx.closePath();
    ctx.fill();
    if (id === 'sukuna' && !hitFlash && !isGhost) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, -10);
      ctx.lineTo(12, -8);
      ctx.moveTo(4, 2);
      ctx.lineTo(12, 4);
      ctx.stroke();
    }
  } else if (id === 'beru') {
    // Ant King horns/antennae
    ctx.fillStyle = hitFlash ? '#ffffff' : '#312e81';
    ctx.beginPath();
    ctx.moveTo(-10, -12);
    ctx.lineTo(-22, -30);
    ctx.lineTo(-2, -16);
    ctx.moveTo(10, -12);
    ctx.lineTo(22, -30);
    ctx.lineTo(2, -16);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'frieza') {
    ctx.beginPath();
    ctx.ellipse(0, -11, 15, 8, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (id === 'madara') {
    // Madara's signature wild, long spiky mane sweeping down his shoulders
    ctx.beginPath();
    ctx.moveTo(-22, 30);
    ctx.lineTo(-30, 6);
    ctx.lineTo(-27, -14);
    ctx.lineTo(-20, -28);
    ctx.lineTo(-4, -34);
    ctx.lineTo(14, -26);
    ctx.lineTo(22, -10);
    ctx.lineTo(12, -13);
    ctx.lineTo(6, -2);
    ctx.lineTo(-6, -12);
    ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'itachi') {
    ctx.beginPath();
    ctx.moveTo(-18, 22);
    ctx.lineTo(-26, -6);
    ctx.lineTo(-16, -24);
    ctx.lineTo(0, -30);
    ctx.lineTo(16, -22);
    ctx.lineTo(18, -4);
    ctx.lineTo(8, -12);
    ctx.lineTo(-8, -10);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'obito') {
    // Spiky jet-black hair behind iconic orange spiral Kamui mask
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(-25, -18);
    ctx.lineTo(-10, -20);
    ctx.lineTo(-2, -31);
    ctx.lineTo(10, -22);
    ctx.lineTo(18, -16);
    ctx.lineTo(14, -4);
    ctx.closePath();
    ctx.fill();
    if (!isGhost) {
      // Orange spiral mask covering face
      ctx.fillStyle = hitFlash ? '#ffffff' : '#ea580c';
      ctx.beginPath();
      ctx.arc(2, -1, 15.5, 0, Math.PI * 2);
      ctx.fill();
      // Black Kamui spiral lines converging at right eye cutout
      if (!hitFlash) {
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(8, -3, 6, 0.2, Math.PI * 1.8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(6, -2, 11, 0.8, Math.PI * 2.1);
        ctx.stroke();
        // Single eye cutout revealing crimson Sharingan
        ctx.fillStyle = '#090b10';
        ctx.beginPath();
        ctx.ellipse(9, -3, 4.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (id === 'muzan') {
    // White fedora hat
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.fillRect(-24, -15, 48, 5);
    ctx.beginPath();
    ctx.moveTo(-16, -15);
    ctx.lineTo(-12, -29);
    ctx.lineTo(12, -29);
    ctx.lineTo(16, -15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#991b1b';
    ctx.fillRect(-15, -18, 30, 3);
  } else if (id === 'jotaro') {
    // Jotaro peaked cap with gold emblem
    ctx.fillStyle = hitFlash ? '#ffffff' : '#0f172a';
    ctx.fillRect(-18, -24, 36, 13);
    ctx.fillRect(-16, -13, 44, 5);
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(4, -22, 8, 7);
  } else if (id === 'giorno') {
    // Giorno's iconic 3 blonde hair donuts
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.arc(-10, -18, 8, 0, Math.PI * 2);
    ctx.arc(4, -20, 8.5, 0, Math.PI * 2);
    ctx.arc(16, -16, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#854d0e';
    ctx.beginPath();
    ctx.arc(-10, -18, 3, 0, Math.PI * 2);
    ctx.arc(4, -20, 3, 0, Math.PI * 2);
    ctx.arc(16, -16, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'dio') {
    // Spiky golden DIO hair + green heart headband
    ctx.fillStyle = hitFlash ? '#ffffff' : '#fde047';
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(-26, -18);
    ctx.lineTo(-10, -18);
    ctx.lineTo(-4, -32);
    ctx.lineTo(8, -22);
    ctx.lineTo(22, -24);
    ctx.lineTo(18, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#16a34a';
    ctx.fillRect(-16, -13, 32, 5);
  } else if (id === 'kira' || id === 'levi' || id === 'light' || id === 'bradley') {
    // Sleek anime hair + optional Bradley eyepatch
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.ellipse(-2, -14, 19, 11, -0.15, Math.PI, Math.PI * 2);
    ctx.fill();
    if (id === 'bradley' && !hitFlash && !isGhost) {
      ctx.fillStyle = '#090b10';
      ctx.fillRect(3, -7, 10, 6);
    }
  } else if (id === 'luffy') {
    // Iconic Straw Hat with red band
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.fillRect(-26, -15, 52, 5);
    ctx.beginPath();
    ctx.arc(0, -15, 16, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#dc2626';
    ctx.fillRect(-16, -18, 32, 3.5);
  } else if (id === 'killua' || id === 'deku' || id === 'edward' || id === 'hisoka' || id === 'shigaraki') {
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(-26, -18);
    ctx.lineTo(-10, -18);
    ctx.lineTo(-2, -31);
    ctx.lineTo(9, -20);
    ctx.lineTo(22, -22);
    ctx.lineTo(18, -4);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'eren') {
    // Long Founding Titan hair
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, 18);
    ctx.lineTo(-24, -6);
    ctx.lineTo(-14, -24);
    ctx.lineTo(2, -28);
    ctx.lineTo(16, -18);
    ctx.lineTo(18, -2);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'rimuru') {
    // Long flowing sky-blue Tempest hair
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, 28);
    ctx.lineTo(-24, -4);
    ctx.lineTo(-14, -22);
    ctx.lineTo(2, -26);
    ctx.lineTo(16, -16);
    ctx.lineTo(18, -2);
    ctx.lineTo(8, -10);
    ctx.lineTo(-6, -8);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'ichigo') {
    // Spiky bright orange Soul Reaper hair
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(-28, -14);
    ctx.lineTo(-14, -18);
    ctx.lineTo(-20, -30);
    ctx.lineTo(-4, -22);
    ctx.lineTo(4, -34);
    ctx.lineTo(12, -22);
    ctx.lineTo(24, -22);
    ctx.lineTo(16, -8);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'sasuke') {
    // Spiky duckbutt raven Uchiha hair
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-28, -12);
    ctx.lineTo(-16, -18);
    ctx.lineTo(-22, -30);
    ctx.lineTo(-6, -22);
    ctx.lineTo(2, -31);
    ctx.lineTo(12, -20);
    ctx.lineTo(20, -14);
    ctx.lineTo(14, -2);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'anos') {
    // Sleek Demon King hair with sharp temple bangs
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.lineTo(-22, -16);
    ctx.lineTo(-8, -24);
    ctx.lineTo(4, -26);
    ctx.lineTo(18, -18);
    ctx.lineTo(18, 2);
    ctx.lineTo(8, -10);
    ctx.lineTo(-6, -10);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'vegeta') {
    // Authentic Super Saiyan 1 tall flame-shaped golden hair + sharp widow's peak
    ctx.fillStyle = hitFlash ? '#ffffff' : isGhost ? hairColor : '#facc15';
    ctx.beginPath();
    ctx.moveTo(-17, -2);
    ctx.lineTo(-24, -22);
    ctx.lineTo(-11, -37);
    ctx.lineTo(0, -45);
    ctx.lineTo(12, -36);
    ctx.lineTo(20, -20);
    ctx.lineTo(15, -4);
    ctx.lineTo(6, -13);
    ctx.lineTo(1, -5);
    ctx.lineTo(-5, -13);
    ctx.closePath();
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-10, -20);
      ctx.lineTo(-6, -34);
      ctx.lineTo(0, -41);
      ctx.lineTo(7, -33);
      ctx.lineTo(11, -20);
      ctx.lineTo(2, -16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-5, -30);
      ctx.lineTo(-2, -15);
      ctx.moveTo(6, -30);
      ctx.lineTo(4, -15);
      ctx.stroke();
    }
  } else if (id === 'whis') {
    // Tall swept snow-white Angel pompadour crest
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(-18, -18);
    ctx.quadraticCurveTo(-8, -42, 6, -42);
    ctx.quadraticCurveTo(18, -32, 16, -6);
    ctx.lineTo(6, -11);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'beerus') {
    // Tall pointed Sphynx cat ears + gold ear ring
    ctx.fillStyle = hitFlash ? '#ffffff' : '#a855f7';
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(-18, -38);
    ctx.lineTo(-4, -16);
    ctx.moveTo(4, -15);
    ctx.lineTo(14, -39);
    ctx.lineTo(16, -10);
    ctx.closePath();
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-10, -4, 3, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (id === 'zeno') {
    // Wide Omni-King cyan-violet crest + magenta triangular ear-horns
    ctx.fillStyle = hitFlash ? '#ffffff' : '#6366f1';
    ctx.beginPath();
    ctx.ellipse(0, -14, 15, 7, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#c026d3';
    ctx.beginPath();
    ctx.moveTo(-17, -6);
    ctx.lineTo(-27, 0);
    ctx.lineTo(-17, 6);
    ctx.moveTo(17, -6);
    ctx.lineTo(27, 0);
    ctx.lineTo(17, 6);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'jiraiya') {
    // Long flowing spiky snow-white Toad Sage mane + horned red Oil headband
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-22, 24);
    ctx.lineTo(-28, -4);
    ctx.lineTo(-18, -26);
    ctx.lineTo(-4, -34);
    ctx.lineTo(8, -24);
    ctx.lineTo(22, -20);
    ctx.lineTo(16, -4);
    ctx.closePath();
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-16, -15, 32, 7);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, -14.5, 13, 6);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(6, -1);
      ctx.lineTo(4, 7);
      ctx.stroke();
    }
  } else if (id === 'pain') {
    // Spiky orange Deva Path hair + scratched Rain headband + chakra rod studs
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(-26, -16);
    ctx.lineTo(-12, -20);
    ctx.lineTo(-6, -32);
    ctx.lineTo(6, -24);
    ctx.lineTo(20, -22);
    ctx.lineTo(16, -4);
    ctx.closePath();
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-16, -13, 32, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(1, -12.5, 13, 5);
      ctx.fillStyle = '#090b10';
      ctx.fillRect(12, 1, 2.5, 2.5);
    }
  } else if (id === 'gohan' || id === 'broly' || id === 'gokublack') {
    // Towering Beast / LSSJ Broly / SSJ Rosé spiky hair
    ctx.fillStyle = hitFlash ? '#ffffff' : hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(-34, -15);
    ctx.lineTo(-18, -20);
    ctx.lineTo(-28, -38);
    ctx.lineTo(-6, -28);
    ctx.lineTo(2, -46);
    ctx.lineTo(12, -28);
    ctx.lineTo(28, -32);
    ctx.lineTo(18, -14);
    ctx.lineTo(14, -4);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'trunks' || id === 'minato' || id === 'allmight' || id === 'asta' || id === 'megumi' || id === 'kakashi') {
    // Swept / spiky hero hair + Kakashi mask/headband
    ctx.fillStyle = hitFlash ? '#ffffff' : hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.lineTo(-28, -16);
    ctx.lineTo(-14, -22);
    ctx.lineTo(-8, -36);
    ctx.lineTo(4, -26);
    ctx.lineTo(18, -32);
    ctx.lineTo(20, -14);
    ctx.lineTo(14, -4);
    ctx.closePath();
    ctx.fill();
    if (!hitFlash && !isGhost && (id === 'kakashi' || id === 'asta')) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-16, -13, 32, 6);
      if (id === 'kakashi') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-15, 0, 32, 16);
      }
    }
  } else if (id === 'piccolo') {
    // White Namekian turban + antennae
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -16, 19, 10, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#fb923c';
    ctx.fillRect(6, -10, 4, 8);
  } else if (id === 'yuta' || id === 'aizen' || id === 'ulquiorra') {
    ctx.fillStyle = hitFlash ? '#ffffff' : hairColor;
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.lineTo(-22, -16);
    ctx.lineTo(-6, -26);
    ctx.lineTo(8, -26);
    ctx.lineTo(19, -14);
    ctx.lineTo(16, -2);
    ctx.lineTo(6, -10);
    ctx.closePath();
    ctx.fill();
    if (id === 'ulquiorra' && !hitFlash && !isGhost) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-14, -14);
      ctx.lineTo(-24, -26);
      ctx.lineTo(-6, -18);
      ctx.closePath();
      ctx.fill();
    }
  } else if (id === 'rengoku') {
    // Bright golden-crimson Flame Hashira hair
    ctx.fillStyle = hitFlash ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(-20, 14);
    ctx.lineTo(-26, -8);
    ctx.lineTo(-16, -26);
    ctx.lineTo(0, -34);
    ctx.lineTo(16, -24);
    ctx.lineTo(22, -8);
    ctx.lineTo(14, -10);
    ctx.closePath();
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-18, 2, 8, 12);
    }
  } else if (id === 'cell' || id === 'meruem') {
    // Bio-crown twin crests / helmet carapace
    ctx.fillStyle = hitFlash ? '#ffffff' : '#090b10';
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.lineTo(-20, -34);
    ctx.lineTo(-4, -18);
    ctx.lineTo(12, -34);
    ctx.lineTo(16, -12);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'kidbuu') {
    // Majin head tentacle
    ctx.fillStyle = hitFlash ? '#ffffff' : '#f472b6';
    ctx.beginPath();
    ctx.moveTo(-4, -16);
    ctx.quadraticCurveTo(-18, -36, -30, -24);
    ctx.quadraticCurveTo(-16, -18, 4, -14);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'kaido') {
    // Giant curved dragon horns + wild black mane
    ctx.fillStyle = hitFlash ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-22, 24);
    ctx.lineTo(-28, -8);
    ctx.lineTo(-12, -26);
    ctx.lineTo(14, -22);
    ctx.lineTo(18, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hitFlash ? '#ffffff' : '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(-26, -34);
    ctx.lineTo(-4, -18);
    ctx.moveTo(8, -14);
    ctx.lineTo(24, -34);
    ctx.lineTo(14, -16);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'blackbeard') {
    // Pirate tricorn hat + dark beard
    ctx.fillStyle = hitFlash ? '#ffffff' : '#090b10';
    ctx.fillRect(-26, -16, 52, 6);
    ctx.beginPath();
    ctx.arc(0, -16, 16, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-10, 6, 22, 14);
  } else if (id === 'allforone') {
    // Iconic scarred skull-helmet mask
    ctx.fillStyle = hitFlash ? '#ffffff' : '#18181b';
    ctx.beginPath();
    ctx.arc(0, -2, 17, 0, Math.PI * 2);
    ctx.fill();
    if (!hitFlash && !isGhost) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-6, 4, 18, 6);
    }
  }

  if (id !== 'gojo' && id !== 'obito' && id !== 'allforone' && !hitFlash && !isGhost) {
    const isRedEye =
      id === 'sukuna' ||
      id === 'madara' ||
      id === 'itachi' ||
      id === 'shisui' ||
      id === 'sasuke' ||
      id === 'anos' ||
      id === 'muzan' ||
      id === 'frieza' ||
      id === 'dio' ||
      id === 'light' ||
      id === 'shigaraki' ||
      id === 'gohan' ||
      id === 'kakashi' ||
      id === 'rengoku' ||
      id === 'kidbuu' ||
      id === 'gokublack';
    const isGokuInf = id === 'goku' && gokuForm === 'infinity';
    const isSsj = (id === 'goku' && !isGokuInf) || id === 'vegeta' || id === 'trunks';
    const irisColor = isGokuInf
      ? '#cbd5e1'
      : isSsj
      ? '#14b8a6'
      : isRedEye
      ? '#ef4444'
      : id === 'pain'
      ? '#a855f7'
      : id === 'jiraiya'
      ? '#f97316'
      : id === 'beerus' || id === 'kaido'
      ? '#f59e0b'
      : id === 'whis' || id === 'allmight'
      ? '#6366f1'
      : id === 'rimuru' || id === 'meruem'
      ? '#eab308'
      : id === 'ichigo' || id === 'broly' || id === 'ulquiorra'
      ? '#22c55e'
      : '#0f172a';

    // Expressive anime sclera + colored iris + pupil glint + sharp eyebrow + mouth
    if (id === 'zeno' || id === 'saitama') {
      ctx.fillStyle = '#090b10';
      ctx.beginPath();
      ctx.arc(8, -2, id === 'zeno' ? 3.6 : 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(9.2, -3.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Crisp furrowed eyebrow
      ctx.strokeStyle = isGokuInf ? '#e2e8f0' : isSsj ? '#ca8a04' : '#0f172a';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(4, -7.2);
      ctx.lineTo(14.5, -5.2);
      ctx.stroke();

      // Angled anime eye sclera
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(4.5, -5.2);
      ctx.lineTo(14.5, -4.4);
      ctx.lineTo(13.5, -0.4);
      ctx.lineTo(5.5, -0.8);
      ctx.closePath();
      ctx.fill();

      // Iris + concentric Rinnegan ripple for Pain
      ctx.fillStyle = irisColor;
      ctx.beginPath();
      ctx.arc(10.2, -2.6, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090b10';
      ctx.beginPath();
      ctx.arc(10.6, -2.6, 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(9.2, -4.0, 1.4, 1.4);

      if (id === 'pain' || id === 'madara') {
        ctx.strokeStyle = id === 'madara' ? '#818cf8' : '#3b0764';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(10.2, -2.6, 2.3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (id === 'naruto') {
        ctx.strokeStyle = '#9a3412';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(4, 3);
        ctx.lineTo(9, 3.5);
        ctx.moveTo(4, 5.5);
        ctx.lineTo(9, 5.8);
        ctx.stroke();
      }
    }

    // Determined anime mouth / smirk
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, 8.5);
    ctx.quadraticCurveTo(8, 9.8, 11.5, 7.6);
    ctx.stroke();
  }
}

export function drawProjectile(ctx: CanvasRenderingContext2D, pr: Projectile, time: number) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  if (pr.kind === 'beam') {
    const dir = pr.vx >= 0 ? 1 : -1;
    const beamLen = 470;
    const startX = pr.x - dir * beamLen;

    const grad = ctx.createLinearGradient(startX, pr.y, pr.x, pr.y);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.22, pr.color);
    grad.addColorStop(0.85, pr.coreColor);
    grad.addColorStop(1, '#ffffff');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(
      dir > 0 ? startX : pr.x,
      pr.y - pr.radius * 0.92,
      beamLen,
      pr.radius * 1.84,
      pr.radius * 0.92
    );
    ctx.fill();

    // Inner bright plasma core ribbon
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.roundRect(
      dir > 0 ? startX + beamLen * 0.16 : pr.x,
      pr.y - pr.radius * 0.3,
      beamLen * 0.84,
      pr.radius * 0.6,
      pr.radius * 0.3
    );
    ctx.fill();

    // Crackling spiral ki helix wrapping around beam
    ctx.strokeStyle = pr.coreColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const hx = (dir > 0 ? startX + beamLen * 0.12 : pr.x - beamLen * 0.88) + t * beamLen * 0.88;
      const hy = pr.y + Math.sin(t * 14 - time * 28 * dir) * pr.radius * 0.82;
      if (s === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 0.72, 0, Math.PI * 2);
    ctx.fill();
  } else if (pr.kind === 'slash') {
    const dir = pr.vx >= 0 ? 1 : -1;
    ctx.translate(pr.x, pr.y);
    ctx.scale(dir, 1);
    ctx.strokeStyle = pr.color;
    ctx.lineWidth = pr.isRage ? 16 : 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-14, 0, pr.radius * 1.25, -1.15, 1.15);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = pr.isRage ? 6 : 3;
    ctx.beginPath();
    ctx.arc(-10, 0, pr.radius * 1.15, -0.95, 0.95);
    ctx.stroke();
  } else if (pr.kind === 'kamui') {
    // Spinning Kamui Dimensional Black-Hole Vortex Projectile
    const pulse = 1 + Math.sin(time * 24) * 0.08;
    const outerR = pr.radius * 1.45 * pulse;
    const halo = ctx.createRadialGradient(pr.x, pr.y, 4, pr.x, pr.y, outerR);
    halo.addColorStop(0, '#090b10');
    halo.addColorStop(0.32, '#9333ea');
    halo.addColorStop(0.7, '#f43f5e');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, outerR, 0, Math.PI * 2);
    ctx.fill();

    // Twisted spiral vortex arms
    for (let arm = 0; arm < 5; arm++) {
      const a0 = time * -14 + (arm * Math.PI * 2) / 5;
      ctx.strokeStyle = arm % 2 === 0 ? '#f43f5e' : '#e9d5ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let s = 0; s <= 12; s++) {
        const t = s / 12;
        const r = 6 + t * pr.radius * 1.15;
        const a = a0 + t * 2.6;
        const px = pr.x + Math.cos(a) * r;
        const py = pr.y + Math.sin(a) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#07050c';
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const pulse = 1 + Math.sin(time * 28) * 0.08;
    const grad = ctx.createRadialGradient(pr.x, pr.y, 4, pr.x, pr.y, pr.radius * 1.75 * pulse);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, pr.coreColor);
    grad.addColorStop(0.7, pr.color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 1.75 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rotating outer energy corona ring
    ctx.strokeStyle = pr.coreColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 0.95 * pulse, time * 12, time * 12 + Math.PI * 1.35);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSpeedLines(ctx: CanvasRenderingContext2D, sim: FightSimulation) {
  ctx.save();
  ctx.strokeStyle = sim.rageAnnouncement?.color ?? sim.specialCinematic?.accentHex ?? '#f59e0b';
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    const y = (i / 24) * WORLD_H;
    const offset = (sim.elapsedTime * 1800 + i * 97) % 320;
    ctx.beginPath();
    ctx.moveTo(offset - 120, y);
    ctx.lineTo(offset + 280, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpecialMoveCinematicBackdrop(ctx: CanvasRenderingContext2D, sim: FightSimulation) {
  const cin = sim.specialCinematic;
  if (!cin) return;

  const caster = cin.owner === 'p1' ? sim.p1 : sim.p2;
  const target = cin.owner === 'p1' ? sim.p2 : sim.p1;
  const isCutin = cin.phase === 'cutin';
  const progress = isCutin
    ? Math.max(0, Math.min(1, 1 - sim.rageFreezeTimer / 0.88))
    : Math.max(0, Math.min(1, 1 - sim.specialCinematicTimer / sim.specialCinematicUnleashDuration));
  const time = sim.elapsedTime;
  const { style, accentHex, secondaryHex } = cin;

  ctx.save();

  // Dramatic domain darkening scrim
  const scrimAlpha = isCutin ? 0.76 : 0.62 * (1 - progress * 0.65);
  ctx.fillStyle = style === 'black_crescent' ? `rgba(3, 4, 9, ${Math.min(0.88, scrimAlpha + 0.12)})` : `rgba(5, 7, 14, ${scrimAlpha})`;
  ctx.fillRect(-140, -140, WORLD_W + 280, WORLD_H + 280);

  if (isCutin) {
    drawSpeedLines(ctx, sim);
  }

  ctx.globalCompositeOperation = 'lighter';

  // Radial power surge centered on caster during cut-in
  const auraR = (isCutin ? 150 + progress * 110 : 210 * (1 - progress * 0.4));
  const casterGrad = ctx.createRadialGradient(caster.x, caster.y - 84, 12, caster.x, caster.y - 84, auraR);
  casterGrad.addColorStop(0, '#ffffff');
  casterGrad.addColorStop(0.28, accentHex);
  casterGrad.addColorStop(0.65, `${secondaryHex}66`);
  casterGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = isCutin ? 0.55 : 0.35 * (1 - progress);
  ctx.fillStyle = casterGrad;
  ctx.beginPath();
  ctx.arc(caster.x, caster.y - 84, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Character-style-specific cinematic canvas choreography
  ctx.globalAlpha = isCutin ? 0.68 : 0.85 * (1 - progress * 0.55);

  if (style === 'time_stop') {
    // Giant Stand Clock-Face & Frozen Time Ripples
    const cx = WORLD_W * 0.5;
    const cy = WORLD_H * 0.44;
    const clockR = isCutin ? 190 + progress * 40 : 250;
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, clockR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = secondaryHex;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, clockR * 0.82, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * clockR * 0.84, cy + Math.sin(a) * clockR * 0.84);
      ctx.lineTo(cx + Math.cos(a) * clockR * 0.96, cy + Math.sin(a) * clockR * 0.96);
      ctx.stroke();
    }
    const handAngle = isCutin ? -Math.PI / 2 + progress * Math.PI * 2 : -Math.PI / 2;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(handAngle) * clockR * 0.72, cy + Math.sin(handAngle) * clockR * 0.72);
    ctx.stroke();
  } else if (style === 'slash_storm' || style === 'black_crescent') {
    // Omnidirectional Domain Slash Lattice / Mugetsu Razor Arcs
    const slashCount = isCutin ? 6 : 14;
    for (let i = 0; i < slashCount; i++) {
      const seed = (i * 1.37 + Math.floor(time * (isCutin ? 8 : 16)) * 0.43) % Math.PI;
      const sx = target.x + Math.cos(i * 2.1) * (isCutin ? 150 : 120);
      const sy = target.y - 84 + Math.sin(i * 1.7) * 95;
      const len = isCutin ? 180 : 260;
      ctx.strokeStyle = i % 2 === 0 ? accentHex : '#ffffff';
      ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(sx - Math.cos(seed) * len, sy - Math.sin(seed) * len);
      ctx.lineTo(sx + Math.cos(seed) * len, sy + Math.sin(seed) * len);
      ctx.stroke();
    }
  } else if (style === 'domain_void') {
    // Limitless Cosmic Sphere + Converging Cyan & Crimson Singularities
    const cx = caster.x + caster.facing * 92;
    const cy = caster.y - 98;
    const sep = isCutin ? 74 * (1 - progress * 0.75) : 12;
    for (const [ox, col] of [
      [-sep, '#38bdf8'],
      [sep, '#f43f5e'],
    ] as const) {
      const og = ctx.createRadialGradient(cx + ox, cy, 4, cx + ox, cy, 42);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.45, col);
      og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(cx + ox, cy, 42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 65 + Math.sin(time * 22) * 8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (style === 'shadow_surge' || style === 'beelzebuth') {
    // Abyssal Ground Magic Sigil + Rising Shadow / Gluttony Pillars
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(caster.x, GROUND_Y + 4, 150, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(target.x, GROUND_Y + 4, 130, 22, 0, 0, Math.PI * 2);
    ctx.stroke();

    const pillarCount = 5;
    for (let i = 0; i < pillarCount; i++) {
      const px = caster.x + (i - 2) * 110 * caster.facing;
      const ph = (isCutin ? 180 : 310) * (0.65 + 0.35 * Math.sin(time * 14 + i));
      const pg = ctx.createLinearGradient(px, GROUND_Y, px, GROUND_Y - ph);
      pg.addColorStop(0, accentHex);
      pg.addColorStop(0.6, `${secondaryHex}88`);
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.fillRect(px - 18, GROUND_Y - ph, 36, ph);
    }
  } else if (style === 'susanoo_cleave' || style === 'venuzdonoa') {
    // Towering Spectral Blade / Demon King Magic Circle
    const cx = caster.x + caster.facing * 40;
    const cy = caster.y - 135;
    const ringR = 135 + Math.sin(time * 16) * 10;
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = secondaryHex;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = time * 2.2 + (i * Math.PI) / 3;
      const px = cx + Math.cos(a) * ringR * 0.92;
      const py = cy + Math.sin(a) * ringR * 0.92;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (style === 'kamui_vortex') {
    // Giant Mangekyo Dimensional Spiral Vortex
    const cx = (caster.x + target.x) * 0.5;
    const cy = GROUND_Y - 110;
    for (let arm = 0; arm < 6; arm++) {
      const baseA = -time * 10 + (arm * Math.PI * 2) / 6;
      ctx.strokeStyle = arm % 2 === 0 ? accentHex : secondaryHex;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let s = 0; s <= 14; s++) {
        const t = s / 14;
        const r = 14 + t * 240;
        const a = baseA + t * 2.4;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r * 0.72;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (style === 'lightning_blitz') {
    // Jagged Godspeed / Black Flash Arena Lightning Bolts
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3.5;
    for (let b = 0; b < 5; b++) {
      let lx = caster.x;
      let ly = caster.y - 84 + (b - 2) * 26;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      for (let seg = 1; seg <= 6; seg++) {
        const t = seg / 6;
        lx = caster.x + (target.x - caster.x) * t;
        ly = caster.y - 84 + Math.sin(time * 40 + b * 2 + seg * 1.9) * 58;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }
  } else {
    // beam_wave / giant_fist / supernova_orb: Surging Energy Pillar & Shockwave Rings
    const pillarGrad = ctx.createLinearGradient(caster.x, GROUND_Y, caster.x, 40);
    pillarGrad.addColorStop(0, accentHex);
    pillarGrad.addColorStop(0.6, `${secondaryHex}55`);
    pillarGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pillarGrad;
    ctx.fillRect(caster.x - 58, 40, 116, GROUND_Y - 40);

    for (let r = 0; r < 3; r++) {
      const ringR = ((time * 260 + r * 95) % 280) + 40;
      ctx.strokeStyle = r % 2 === 0 ? accentHex : secondaryHex;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(caster.x, GROUND_Y - 6, ringR, ringR * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawAmbientParticles(ctx: CanvasRenderingContext2D, sim: FightSimulation) {
  ctx.save();
  for (const p of sim.ambientParticles) {
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    if (p.kind === 'petal') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle ?? 0);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCombatParticles(ctx: CanvasRenderingContext2D, sim: FightSimulation) {
  ctx.save();
  for (const p of sim.particles) {
    ctx.globalAlpha = Math.max(0, p.alpha);
    if (p.kind === 'ring') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'dust') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Sharp directional anime velocity star-spark
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ang = Math.atan2(p.vy, p.vx);
      const tailLen = Math.max(p.size * 2.2, Math.hypot(p.vx, p.vy) * 0.032);
      ctx.translate(p.x, p.y);
      ctx.rotate(ang);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(p.size * 1.4, 0);
      ctx.lineTo(0, p.size * 0.55);
      ctx.lineTo(-tailLen, 0);
      ctx.lineTo(0, -p.size * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawCallouts(ctx: CanvasRenderingContext2D, sim: FightSimulation) {
  ctx.save();
  ctx.textAlign = 'center';
  for (const c of sim.callouts) {
    const alpha = Math.min(1, (c.life / c.maxLife) * 1.4);
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${Math.round(28 * c.scale)}px 'Big Shoulders Display', sans-serif`;
    ctx.strokeStyle = '#090b10';
    ctx.lineWidth = 5;
    ctx.strokeText(c.text, c.x, c.y);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, c.x, c.y);
  }
  ctx.restore();
}

/** Character-specific victory background aura & signature VFX */
function drawVictoryBackdropVfx(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const { id, palette } = f.profile;
  const vt = f.stateTimer;
  const pulse = 1 + Math.sin(time * 12) * 0.08;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Universal radiant floor spotlight under victorious fighter
  const spotGrad = ctx.createRadialGradient(f.x, GROUND_Y + 4, 8, f.x, GROUND_Y + 4, 130 * pulse);
  spotGrad.addColorStop(0, `${palette.aura}88`);
  spotGrad.addColorStop(0.55, `${palette.aura}28`);
  spotGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spotGrad;
  ctx.beginPath();
  ctx.ellipse(f.x, GROUND_Y + 6, 128 * pulse, 28 * pulse, 0, 0, Math.PI * 2);
  ctx.fill();

  if (id === 'goku') {
    const isInf = f.gokuForm === 'infinity';
    const aura = ctx.createRadialGradient(f.x, f.y - 88, 12, f.x, f.y - 88, 140 * pulse);
    aura.addColorStop(0, isInf ? 'rgba(248, 250, 252, 0.94)' : 'rgba(254, 240, 138, 0.92)');
    aura.addColorStop(0.45, isInf ? 'rgba(56, 189, 248, 0.52)' : 'rgba(250, 204, 21, 0.48)');
    aura.addColorStop(1, isInf ? 'rgba(129, 140, 248, 0)' : 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y - 92, 96 * pulse, 136 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isInf ? '#e0f2fe' : f.gokuForm === 'ssj2' ? '#7dd3fc' : '#fef08a';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < (isInf || f.gokuForm === 'ssj2' ? 6 : 4); i++) {
      const ang = time * 5 + i * 1.05;
      const sx = f.x + Math.cos(ang) * 58;
      const sy = f.y - 84 + Math.sin(ang) * 72;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang + 0.5) * 18, sy - 14);
      ctx.lineTo(sx + Math.cos(ang - 0.3) * 32, sy - 4);
      ctx.stroke();
    }
  } else if (id === 'gojo') {
    // Orbiting Blue (cyan) & Red (crimson) converging into Hollow Purple halo
    const haloGrad = ctx.createRadialGradient(f.x, f.y - 102, 10, f.x, f.y - 102, 118 * pulse);
    haloGrad.addColorStop(0, 'rgba(192, 132, 252, 0.72)');
    haloGrad.addColorStop(0.55, 'rgba(168, 85, 247, 0.3)');
    haloGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 102, 118 * pulse, 0, Math.PI * 2);
    ctx.fill();

    const orbitAng = time * 3.6;
    const blueX = f.x + Math.cos(orbitAng) * 76;
    const blueY = f.y - 104 + Math.sin(orbitAng) * 26;
    const redX = f.x + Math.cos(orbitAng + Math.PI) * 76;
    const redY = f.y - 104 + Math.sin(orbitAng + Math.PI) * 26;

    for (const orb of [
      { x: blueX, y: blueY, c: '#38bdf8' },
      { x: redX, y: redY, c: '#f43f5e' },
    ]) {
      const og = ctx.createRadialGradient(orb.x, orb.y, 2, orb.x, orb.y, 24);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.45, orb.c);
      og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'naruto') {
    // Glowing Kurama Nine-Tails chakra cloak + 5 animated swaying tails
    const kurama = ctx.createRadialGradient(f.x, f.y - 82, 14, f.x, f.y - 82, 118 * pulse);
    kurama.addColorStop(0, 'rgba(253, 224, 71, 0.7)');
    kurama.addColorStop(0.55, 'rgba(249, 115, 22, 0.35)');
    kurama.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = kurama;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y - 82, 85 * pulse, 112 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(time * 7 + i * 0.9) * 18;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - 62);
      ctx.quadraticCurveTo(
        f.x + i * 38 + sway,
        f.y - 115,
        f.x + i * 62 + sway * 1.4,
        f.y - 155 + Math.abs(i) * 14
      );
      ctx.stroke();
    }
  } else if (id === 'zoro') {
    // Swirling emerald Santoryu Dragon Twister rings
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const yOff = ((time * 120 + i * 42) % 168);
      const rad = 42 + (yOff / 168) * 58;
      ctx.globalAlpha = 0.85 * (1 - yOff / 180);
      ctx.beginPath();
      ctx.ellipse(f.x, f.y - yOff, rad, rad * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (id === 'tanjiro') {
    // Hinokami Kagura dual Sun Flame & Water Dragon rings
    for (let i = 0; i < 2; i++) {
      const ang = time * 4 + i * Math.PI;
      ctx.strokeStyle = i === 0 ? '#f97316' : '#38bdf8';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(f.x, f.y - 88, 76, ang, ang + Math.PI * 1.25);
      ctx.stroke();
    }
  } else if (id === 'yuji') {
    // Black Flash crackling crimson & obsidian lightning arcs
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + Math.sin(time * 14 + i) * 0.25;
      const r1 = 36;
      const r2 = 96 + Math.sin(time * 18 + i) * 14;
      ctx.beginPath();
      ctx.moveTo(f.x + Math.cos(ang) * r1, f.y - 82 + Math.sin(ang) * r1);
      ctx.lineTo(
        f.x + Math.cos(ang + 0.18) * ((r1 + r2) * 0.5),
        f.y - 82 + Math.sin(ang - 0.18) * ((r1 + r2) * 0.5)
      );
      ctx.lineTo(f.x + Math.cos(ang) * r2, f.y - 82 + Math.sin(ang) * r2);
      ctx.stroke();
    }
  } else if (id === 'jinwoo' || id === 'beru') {
    // Surging Shadow Monarch violet-cyan pillars rising from the floor
    for (let i = -2; i <= 2; i++) {
      const px = f.x + i * 44;
      const h = 110 + Math.sin(time * 6 + i * 1.3) * 35;
      const pg = ctx.createLinearGradient(px, f.y, px, f.y - h);
      pg.addColorStop(0, 'rgba(124, 58, 237, 0.72)');
      pg.addColorStop(0.65, 'rgba(56, 189, 248, 0.35)');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.fillRect(px - 10, f.y - h, 20, h);
    }
  } else if (id === 'itachi') {
    // Orbiting dark-crimson Mangekyo crows
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 6; i++) {
      const ang = time * 2.8 + (i * Math.PI * 2) / 6;
      const cx = f.x + Math.cos(ang) * 86;
      const cy = f.y - 98 + Math.sin(ang * 1.4) * 38;
      ctx.fillStyle = '#0f1117';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 2);
      ctx.quadraticCurveTo(cx - 4, cy - 8, cx, cy);
      ctx.quadraticCurveTo(cx + 4, cy - 8, cx + 10, cy + 2);
      ctx.stroke();
      ctx.fill();
    }
  } else if (id === 'shisui') {
    // Body Flicker emerald speed-mirage clones flanking left & right
    const spread = Math.min(72, 24 + vt * 55);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.globalAlpha = 0.32 + Math.sin(time * 12) * 0.1;
      drawFighterBody(ctx, f, f.x + dir * spread, f.y, f.facing, 'victory', time, true);
      ctx.restore();
    }
  } else if (id === 'sukuna') {
    // Malevolent Shrine crimson Torii silhouette + flashing Dismantle slashes
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.moveTo(f.x - 86, f.y - 165);
    ctx.lineTo(f.x + 86, f.y - 165);
    ctx.moveTo(f.x - 68, f.y - 142);
    ctx.lineTo(f.x + 68, f.y - 142);
    ctx.moveTo(f.x - 52, f.y - 165);
    ctx.lineTo(f.x - 56, f.y - 10);
    ctx.moveTo(f.x + 52, f.y - 165);
    ctx.lineTo(f.x + 56, f.y - 10);
    ctx.stroke();

    // Crisscrossing razor slash flashes
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const phase = (time * 3 + i * 0.7) % 1;
      ctx.globalAlpha = (1 - phase) * 0.85;
      const sx = f.x + Math.cos(i * 1.9) * 75;
      const sy = f.y - 90 + Math.sin(i * 2.1) * 55;
      ctx.beginPath();
      ctx.moveTo(sx - 28, sy - 18);
      ctx.lineTo(sx + 28, sy + 18);
      ctx.stroke();
    }
  } else if (id === 'muzan') {
    // Unfurling crimson biokinetic blood whips
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      if (i === 0) continue;
      const wave = Math.sin(time * 6 + i * 1.4) * 26;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y - 84);
      ctx.quadraticCurveTo(f.x + i * 48, f.y - 130 + wave, f.x + i * 86, f.y - 76 - wave);
      ctx.stroke();
    }
  } else if (id === 'frieza') {
    // Imperial violet energy halo around levitating Frieza
    const fg = ctx.createRadialGradient(f.x, f.y - 108, 12, f.x, f.y - 108, 115 * pulse);
    fg.addColorStop(0, 'rgba(217, 70, 239, 0.62)');
    fg.addColorStop(0.6, 'rgba(126, 34, 206, 0.25)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 108, 115 * pulse, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'madara') {
    // Madara Uchiha: Twin Eternal Mangekyo + Rinnegan celestial crest glowing behind him
    ctx.strokeStyle = '#818cf8';
    ctx.lineWidth = 3.2;
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 122, 52 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 122, 34, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = time * 2.8 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(f.x + Math.cos(a) * 34, f.y - 122 + Math.sin(a) * 34, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'obito') {
    // Giant Kamui Dimensional Spiral Portal behind Obito
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.85;
    for (let arm = 0; arm < 5; arm++) {
      const base = time * -4.2 + (arm * Math.PI * 2) / 5;
      ctx.beginPath();
      for (let s = 0; s <= 16; s++) {
        const t = s / 16;
        const r = 12 + t * 92 * pulse;
        const a = base + t * 2.8;
        const px = f.x + Math.cos(a) * r;
        const py = f.y - 104 + Math.sin(a) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (id === 'dio') {
    // Za Warudo golden time-stop clock ring expanding around DIO
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3.5;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 104, 88 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    // Clock tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(f.x + Math.cos(a) * 76, f.y - 104 + Math.sin(a) * 76);
      ctx.lineTo(f.x + Math.cos(a) * 88, f.y - 104 + Math.sin(a) * 88);
      ctx.stroke();
    }
  } else if (id === 'kira') {
    // Killer Queen explosive pink-magenta shockwave rings
    for (let i = 0; i < 3; i++) {
      const r = 34 + ((time * 95 + i * 38) % 114);
      ctx.strokeStyle = i % 2 === 0 ? '#ec4899' : '#facc15';
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.85 * (1 - r / 150);
      ctx.beginPath();
      ctx.arc(f.x, f.y - 88, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (id === 'giorno' || id === 'jotaro') {
    // Radiant JoJo Stand Golden/Violet Menacing Aura Rings
    const halo = ctx.createRadialGradient(f.x, f.y - 90, 10, f.x, f.y - 90, 118 * pulse);
    halo.addColorStop(0, `${palette.beamCore}99`);
    halo.addColorStop(0.55, `${palette.aura}44`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 90, 118 * pulse, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'edward') {
    // Glowing cyan Alchemy Transmutation Circle rotating behind Edward
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 92, 82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = time * 1.4 + (i * Math.PI) / 3;
      const px = f.x + Math.cos(a) * 80;
      const py = f.y - 92 + Math.sin(a) * 80;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (id === 'luffy') {
    // Gear 5 Sun God glowing white-gold floating cloud ring
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 8;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 96, 76 * pulse, -Math.PI * 0.85, Math.PI * 0.15);
    ctx.stroke();
  } else if (id === 'killua' || id === 'deku' || id === 'eren') {
    // Crackling Godspeed / Full Cowling / Titan Transformation Lightning
    ctx.strokeStyle = id === 'killua' ? '#38bdf8' : id === 'deku' ? '#4ade80' : '#a3e635';
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 6; i++) {
      const a = time * 6 + i * 1.05;
      const x1 = f.x + Math.cos(a) * 32;
      const y1 = f.y - 90 + Math.sin(a) * 44;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + Math.cos(a + 0.4) * 28, y1 - 22);
      ctx.lineTo(x1 + Math.cos(a - 0.3) * 52, y1 - 6);
      ctx.stroke();
    }
  } else if (id === 'light' || id === 'shigaraki') {
    // Dark crimson Shinigami wings / Decay aura waves
    const dg = ctx.createRadialGradient(f.x, f.y - 92, 10, f.x, f.y - 92, 120 * pulse);
    dg.addColorStop(0, 'rgba(220, 38, 38, 0.72)');
    dg.addColorStop(0.6, 'rgba(127, 29, 29, 0.25)');
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 92, 120 * pulse, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'hisoka') {
    // Orbiting glowing pink-white Bungee Gum playing cards
    for (let i = 0; i < 6; i++) {
      const a = time * 3.4 + (i * Math.PI) / 3;
      const cx = f.x + Math.cos(a) * 74;
      const cy = f.y - 94 + Math.sin(a) * 34;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 2;
      ctx.fillRect(cx - 6, cy - 9, 12, 18);
      ctx.strokeRect(cx - 6, cy - 9, 12, 18);
    }
  } else if (id === 'levi' || id === 'bradley') {
    // Spinning ODM / Wrath blade wind rings
    ctx.strokeStyle = id === 'levi' ? '#4ade80' : '#ef4444';
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 3; i++) {
      const yOff = (time * 130 + i * 52) % 156;
      ctx.globalAlpha = 0.8 * (1 - yOff / 165);
      ctx.beginPath();
      ctx.ellipse(f.x, f.y - yOff, 46 + yOff * 0.28, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (id === 'rimuru') {
    // Gluttonous King Beelzebuth dark-indigo aura + orbiting Megiddo light droplets
    const bg = ctx.createRadialGradient(f.x, f.y - 94, 12, f.x, f.y - 94, 122 * pulse);
    bg.addColorStop(0, 'rgba(139, 92, 246, 0.72)');
    bg.addColorStop(0.55, 'rgba(56, 189, 248, 0.3)');
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 94, 122 * pulse, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 8; i++) {
      const a = time * 3.2 + (i * Math.PI * 2) / 8;
      const dx = f.x + Math.cos(a) * 82;
      const dy = f.y - 102 + Math.sin(a) * 32;
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'ichigo') {
    // Black-crimson Bankai Getsuga Tenshou crescent waves
    for (let i = 0; i < 3; i++) {
      const a = time * 3.4 + (i * Math.PI * 2) / 3;
      ctx.strokeStyle = i % 2 === 0 ? '#dc2626' : '#fca5a5';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(f.x, f.y - 88, 76, a, a + 1.45);
      ctx.stroke();
    }
  } else if (id === 'sasuke') {
    // Rotating violet Rinnegan crest + electric-cyan Chidori arcs
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 122, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    for (let i = 0; i < 5; i++) {
      const a = time * 7 + i * 1.25;
      ctx.beginPath();
      ctx.moveTo(f.x + Math.cos(a) * 28, f.y - 86 + Math.sin(a) * 36);
      ctx.lineTo(f.x + Math.cos(a + 0.3) * 68, f.y - 86 + Math.sin(a - 0.2) * 62);
      ctx.stroke();
    }
  } else if (id === 'anos') {
    // Giant Demon King of Tyranny crimson hexagram circle
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 96, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = time * 1.8 + (i * Math.PI) / 3;
      const px = f.x + Math.cos(a) * 88;
      const py = f.y - 96 + Math.sin(a) * 88;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (id === 'vegeta') {
    // Super Saiyan 1 blazing golden aura + crackling ki lightning
    const vg = ctx.createRadialGradient(f.x, f.y - 84, 12, f.x, f.y - 84, 128 * pulse);
    vg.addColorStop(0, 'rgba(254, 240, 138, 0.88)');
    vg.addColorStop(0.5, 'rgba(250, 204, 21, 0.45)');
    vg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = vg;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y - 84, 88 * pulse, 122 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.8;
    for (let i = 0; i < 4; i++) {
      const ang = time * 5.5 + i * 1.57;
      const sx = f.x + Math.cos(ang) * 56;
      const sy = f.y - 84 + Math.sin(ang) * 70;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang + 0.45) * 20, sy - 14);
      ctx.lineTo(sx + Math.cos(ang - 0.35) * 34, sy - 2);
      ctx.stroke();
    }
  } else if (id === 'whis') {
    // Celestial cyan-gold Temporal Angel rings rotating behind Whis
    for (let r = 0; r < 2; r++) {
      ctx.strokeStyle = r === 0 ? '#38bdf8' : '#fef08a';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y - 98, 76 + r * 18, 24, r === 0 ? 0.35 : -0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (id === 'beerus') {
    // Violet-magenta Hakai Destroyer energy flare
    const hg = ctx.createRadialGradient(f.x, f.y - 98, 12, f.x, f.y - 98, 118 * pulse);
    hg.addColorStop(0, 'rgba(168, 85, 247, 0.72)');
    hg.addColorStop(0.55, 'rgba(249, 115, 22, 0.3)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(f.x, f.y - 98, 118 * pulse, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'zeno') {
    // Orbiting miniature glowing golden 12-Universe spheres
    for (let i = 0; i < 6; i++) {
      const ang = time * 2.4 + (i * Math.PI * 2) / 6;
      const ox = f.x + Math.cos(ang) * 82;
      const oy = f.y - 102 + Math.sin(ang) * 32;
      const og = ctx.createRadialGradient(ox, oy, 1, ox, oy, 12);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.5, '#facc15');
      og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(ox, oy, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'jiraiya') {
    // Toad Sage blazing crimson-orange Senjutsu flame ring
    const jg = ctx.createRadialGradient(f.x, f.y - 84, 14, f.x, f.y - 84, 114 * pulse);
    jg.addColorStop(0, 'rgba(249, 115, 22, 0.7)');
    jg.addColorStop(0.55, 'rgba(250, 204, 21, 0.3)');
    jg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y - 84, 82 * pulse, 108 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'pain') {
    // Expanding Shinra Tensei violet Rinnegan gravity shockwave rings
    for (let i = 0; i < 3; i++) {
      const r = 34 + ((time * 92 + i * 38) % 116);
      ctx.strokeStyle = i % 2 === 0 ? '#a855f7' : '#e9d5ff';
      ctx.lineWidth = 3.2;
      ctx.globalAlpha = 0.85 * (1 - r / 152);
      ctx.beginPath();
      ctx.arc(f.x, f.y - 96, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/** Spectral JoJo Stand manifestation hovering behind Jotaro, Giorno, DIO, and Kira */
function drawStandAura(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const { id, palette } = f.profile;
  const floatY = Math.sin(time * 5.2) * 7;
  const isPunching = f.state === 'rage' || f.state === 'special' || f.state === 'jab3';
  const standX = f.x - f.facing * (isPunching ? 18 : 42);
  const standY = f.y - 26 + floatY;

  ctx.save();
  ctx.translate(standX, standY);
  ctx.scale(f.facing, 1);
  ctx.globalCompositeOperation = 'lighter';

  // Radiant Stand energy halo
  const halo = ctx.createRadialGradient(0, -86, 10, 0, -86, 86);
  halo.addColorStop(0, `${palette.beamCore}88`);
  halo.addColorStop(0.5, `${palette.aura}44`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -86, 86, 0, Math.PI * 2);
  ctx.fill();

  // Spectral muscular Stand torso & shoulders
  ctx.fillStyle = `${palette.aura}66`;
  ctx.strokeStyle = palette.beamCore;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-26, -116);
  ctx.lineTo(28, -116);
  ctx.lineTo(16, -54);
  ctx.lineTo(-16, -54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stand head (Killer Queen cat ears, The World crown, Star Platinum hair, GER crest)
  ctx.beginPath();
  ctx.arc(2, -134, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (id === 'kira') {
    // Killer Queen cat ears
    ctx.beginPath();
    ctx.moveTo(-10, -144);
    ctx.lineTo(-14, -162);
    ctx.lineTo(-2, -148);
    ctx.moveTo(14, -144);
    ctx.lineTo(18, -162);
    ctx.lineTo(6, -148);
    ctx.fill();
    ctx.stroke();
  } else if (id === 'dio' || id === 'giorno') {
    // The World / Gold Experience Requiem pointed helmet crown
    ctx.beginPath();
    ctx.moveTo(-12, -144);
    ctx.lineTo(2, -168);
    ctx.lineTo(16, -144);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Star Platinum wild hair & headband
    ctx.beginPath();
    ctx.moveTo(-12, -142);
    ctx.lineTo(-26, -162);
    ctx.lineTo(-6, -156);
    ctx.lineTo(2, -168);
    ctx.lineTo(14, -150);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Glowing Stand eyes
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(5, -137, 7, 3);

  // Rapid ORA / MUDA Stand Rush Fists when attacking
  if (isPunching) {
    ctx.fillStyle = `${palette.beamCore}aa`;
    for (let i = 0; i < 4; i++) {
      const fx = 42 + ((time * 420 + i * 26) % 68);
      const fy = -110 + i * 16 + Math.sin(time * 30 + i) * 8;
      ctx.beginPath();
      ctx.arc(fx, fy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Floating iconic JoJo menacing "ゴゴゴ" glyphs during victory or Rage
  if (f.state === 'victory' || f.state === 'rage') {
    ctx.scale(f.facing, 1); // un-flip text so glyphs always face right
    ctx.font = "900 22px 'Big Shoulders Display', sans-serif";
    ctx.fillStyle = '#d946ef';
    ctx.strokeStyle = '#090b10';
    ctx.lineWidth = 3;
    const gBob = Math.sin(time * 5) * 6;
    ctx.strokeText('ゴ', -68, -138 + gBob);
    ctx.fillText('ゴ', -68, -138 + gBob);
    ctx.strokeText('ゴ', 58, -114 - gBob);
    ctx.fillText('ゴ', 58, -114 - gBob);
  }

  ctx.restore();
}

/** Character-specific foreground props held during victory poses */
function drawVictoryForegroundProps(ctx: CanvasRenderingContext2D, f: FighterEntity, time: number) {
  const { id } = f.profile;
  const dir = f.facing;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  if (id === 'naruto') {
    // Spinning bright cyan Rasengan held overhead
    const rx = f.x + dir * 18;
    const ry = f.y - 178 + Math.sin(f.stateTimer * 4.5) * 3;
    const rg = ctx.createRadialGradient(rx, ry, 3, rx, ry, 30);
    rg.addColorStop(0, '#ffffff');
    rg.addColorStop(0.45, '#38bdf8');
    rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(rx, ry, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(rx, ry, 18, time * 14, time * 14 + Math.PI * 1.4);
    ctx.stroke();
  } else if (id === 'frieza') {
    // Miniature crackling Supernova star balanced above raised fingertip
    const sx = f.x + dir * 12;
    const sy = f.y - 208 + Math.sin(f.stateTimer * 3.6) * 6;
    const pulse = 1 + Math.sin(time * 16) * 0.1;
    const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, 38 * pulse);
    sg.addColorStop(0, '#ffffff');
    sg.addColorStop(0.35, '#fb923c');
    sg.addColorStop(0.7, '#d946ef');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, 38 * pulse, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'zoro') {
    // Crossed glowing emerald katanas
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.x - 42, f.y - 135);
    ctx.lineTo(f.x + 48, f.y - 75);
    ctx.moveTo(f.x + 42, f.y - 135);
    ctx.lineTo(f.x - 48, f.y - 75);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (id === 'tanjiro') {
    // Flaming Hinokami Nichirin blade held aloft
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.x + dir * 24, f.y - 136);
    ctx.lineTo(f.x + dir * 64, f.y - 204);
    ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else if (id === 'jinwoo') {
    // Glowing electric-cyan Shadow Monarch eye flare
    const ex = f.x + dir * 8;
    const ey = f.y - 148 + Math.sin(f.stateTimer * 3.4) * 5;
    const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, 20);
    eg.addColorStop(0, '#ffffff');
    eg.addColorStop(0.45, '#38bdf8');
    eg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, ey, 20, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'ichigo') {
    // Tensa Zangetsu black-crimson blade held high
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.x + dir * 20, f.y - 128);
    ctx.lineTo(f.x + dir * 68, f.y - 208);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (id === 'anos') {
    // Venuzdonoa crimson greatsword raised skyward
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.x + dir * 18, f.y - 140);
    ctx.lineTo(f.x + dir * 34, f.y - 224);
    ctx.stroke();
    ctx.strokeStyle = '#fecdd3';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else if (id === 'rimuru') {
    // Cute bouncy sky-blue Rimuru Slime companion at foot level
    ctx.globalCompositeOperation = 'source-over';
    const sx = f.x + dir * 56;
    const bounce = Math.abs(Math.sin(time * 5.2)) * 14;
    const sy = GROUND_Y - 12 - bounce;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(sx - 6, sy - 6, 7, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 6, sy - 1);
    ctx.lineTo(sx - 2, sy - 1);
    ctx.moveTo(sx + 4, sy - 1);
    ctx.lineTo(sx + 8, sy - 1);
    ctx.stroke();
  } else if (id === 'whis') {
    // Floating Angel Scepter held near Whis
    const sx = f.x + dir * 34;
    const sy = f.y - 164 + Math.sin(time * 4.2) * 5;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx - dir * 8, f.y - 68);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx, sy - 10, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy - 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'beerus') {
    // Glowing orange-violet Sphere of Destruction hovering over Beerus's finger
    const sx = f.x + dir * 16;
    const sy = f.y - 202 + Math.sin(f.stateTimer * 3.8) * 5;
    const pulse = 1 + Math.sin(time * 16) * 0.1;
    const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, 36 * pulse);
    sg.addColorStop(0, '#ffffff');
    sg.addColorStop(0.35, '#fb923c');
    sg.addColorStop(0.75, '#a855f7');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sx, sy, 36 * pulse, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'zeno') {
    // Bright golden Omni-King Erase Star suspended between raised hands
    const sx = f.x;
    const sy = f.y - 188 + Math.sin(time * 5.2) * 6;
    const zg = ctx.createRadialGradient(sx, sy, 3, sx, sy, 28);
    zg.addColorStop(0, '#ffffff');
    zg.addColorStop(0.45, '#fde047');
    zg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = zg;
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'jiraiya') {
    // Spinning golden-cyan Massive Sage Rasengan raised by Jiraiya
    const rx = f.x + dir * 24;
    const ry = f.y - 172 + Math.sin(f.stateTimer * 4) * 4;
    const rg = ctx.createRadialGradient(rx, ry, 4, rx, ry, 34);
    rg.addColorStop(0, '#ffffff');
    rg.addColorStop(0.45, '#38bdf8');
    rg.addColorStop(0.85, '#f97316');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(rx, ry, 34, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'pain') {
    // Orbiting Chibaku Tensei dark gravity orb + floating black chakra receiver rods
    const ox = f.x;
    const oy = f.y - 208 + Math.sin(time * 3.4) * 5;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#090b10';
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ox, oy, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(f.x + s * 44, f.y - 126);
      ctx.lineTo(f.x + s * 62, f.y - 68);
      ctx.stroke();
    }
  }

  ctx.restore();
}

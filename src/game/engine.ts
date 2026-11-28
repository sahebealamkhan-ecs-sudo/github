import {
  DynamicImpactPayload,
  ImpactAttackType,
  ImpactIntensityTier,
  soundEngine,
} from './audio';
import {
  DIFFICULTY_CONFIGS,
  DifficultyLevel,
  FighterId,
  FighterProfile,
  GameMode,
  getFighterById,
  getGokuFormForRound,
  GokuForm,
  isDragonBallFighter,
  pickCpuRivalForPlayer,
  ROUNDS,
  RoundConfig,
} from './roster';
import { getSpecialCinematicMeta, SpecialCinematicStyle } from './specialCinematics';
import { createStageHazard, StageHazard } from './stageHazards';
import { getHomeWorldTheme, StageThemeId } from './stageThemes';
import { getCharacterTaunt } from './taunts';
import {
  createWeatherState,
  pickWeatherForStage,
  reseedWeatherKind,
  updateWeatherState,
  WeatherKind,
  WeatherSelectionMode,
  WeatherState,
} from './weather';

export const WORLD_W = 1280;
export const WORLD_H = 720;
export const GROUND_Y = 592;
export const STAGE_LEFT = 110;
export const STAGE_RIGHT = 1170;
export const MAX_HP = 1000;
export const MAX_RAGE = 100;
export const COMBO_IDLE_TIMEOUT = 2.0;

export function getFighterMaxHp(
  _slot: FighterSlot,
  _profile: FighterProfile,
  _mode: GameMode
): number {
  return MAX_HP;
}

export type ActionState =
  | 'idle'
  | 'walk'
  | 'dash'
  | 'jump'
  | 'guard'
  | 'jab1'
  | 'jab2'
  | 'jab3'
  | 'kick'
  | 'special'
  | 'rage'
  | 'taunt'
  | 'hitstun'
  | 'launched'
  | 'knockdown'
  | 'victory'
  | 'defeat';

export type FighterSlot = 'p1' | 'p2';

export interface FighterEntity {
  slot: FighterSlot;
  profile: FighterProfile;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  displayHp: number;
  rage: number;
  state: ActionState;
  stateTimer: number;
  stateDuration: number;
  attackHitApplied: boolean;
  hitFlashTimer: number;
  specialCooldown: number;
  comboCount: number;
  comboDamage: number;
  comboResetTimer: number;
  maxCombo: number;
  totalDamageDealt: number;
  attacksAttempted: number;
  attacksLanded: number;
  dashDir: 1 | -1;
  bufferedAttack: 'jab' | 'kick' | 'special' | 'rage' | null;
  bufferTimer: number;
  tauntCooldown: number;
  tauntUseCount: number;
  kamuiPhaseTimer: number;
  awakenedSfxPlayed: boolean;
  gokuForm?: GokuForm;
  infinityPowered?: boolean;
  afterimages: Array<{ x: number; y: number; facing: 1 | -1; alpha: number; state: ActionState }>;
}

export interface Projectile {
  id: number;
  owner: FighterSlot;
  x: number;
  y: number;
  vx: number;
  radius: number;
  damage: number;
  color: string;
  coreColor: string;
  kind: 'orb' | 'slash' | 'beam' | 'supernova' | 'kamui';
  life: number;
  maxLife: number;
  isRage: boolean;
  hitApplied: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  kind: 'spark' | 'ring' | 'dust' | 'petal' | 'ember' | 'slashLine';
  angle?: number;
}

export interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface RoundResult {
  roundNumber: 1 | 2 | 3;
  roundName: string;
  winner: 'p1' | 'p2' | 'draw';
  p1RemainingHp: number;
  p2RemainingHp: number;
  p2Id?: FighterId;
  p2Name?: string;
}

export interface TauntCallout {
  owner: FighterSlot;
  fighter: FighterProfile;
  line: string;
  badge: string;
  key: number;
}

export interface SpecialCinematicSnapshot {
  owner: FighterSlot;
  fighter: FighterProfile;
  moveName: string;
  incantation: string;
  badge: string;
  style: SpecialCinematicStyle;
  accentHex: string;
  secondaryHex: string;
  phase: 'cutin' | 'unleash';
  key: number;
}

export interface HudSnapshot {
  mode: GameMode;
  p1Hp: number;
  p1MaxHp: number;
  p1DisplayHp: number;
  p1Rage: number;
  p1Combo: number;
  p1ComboDmg: number;
  p1ComboTimerPct: number;
  p1ComboPowerBonus: number;
  p1Wins: number;
  p2Hp: number;
  p2MaxHp: number;
  p2DisplayHp: number;
  p2Rage: number;
  p2Combo: number;
  p2ComboDmg: number;
  p2ComboTimerPct: number;
  p2ComboPowerBonus: number;
  p2Wins: number;
  p2Profile: FighterProfile;
  roundNumber: 1 | 2 | 3;
  roundName: string;
  roundSubtitle: string;
  difficulty: DifficultyLevel;
  timer: number;
  bannerText: string | null;
  bannerSubtext: string | null;
  bannerKey: number;
  rageAnnouncement: { text: string; color: string; owner: FighterSlot } | null;
  specialCinematic: SpecialCinematicSnapshot | null;
  tauntCallout: TauntCallout | null;
  matchFinished: boolean;
  roundPhase: RoundPhase;
  roundWinner: 'p1' | 'p2' | 'draw' | null;
  victoryFighter: FighterProfile | null;
  roundResults: RoundResult[];
  p1MaxCombo: number;
  p1TotalDamage: number;
  p1HitsAttempted: number;
  p1HitsLanded: number;
  p1HitAccuracy: number;
  p2MaxCombo: number;
  p2TotalDamage: number;
  p2HitsAttempted: number;
  p2HitsLanded: number;
  p2HitAccuracy: number;
  weatherKind: WeatherKind;
  weatherIntensity: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  justJab: boolean;
  justKick: boolean;
  justSpecial: boolean;
  justRage: boolean;
  justJump: boolean;
  justTaunt: boolean;
  dashLeft: boolean;
  dashRight: boolean;
}

export const EMPTY_INPUT: InputState = {
  left: false,
  right: false,
  up: false,
  down: false,
  justJab: false,
  justKick: false,
  justSpecial: false,
  justRage: false,
  justJump: false,
  justTaunt: false,
  dashLeft: false,
  dashRight: false,
};

interface AttackDef {
  startup: number;
  active: number;
  recovery: number;
  range: number;
  damage: number;
  knockbackX: number;
  launchY: number;
  hitstop: number;
  heavy: boolean;
  rageGain: number;
}

const ATTACK_DEFS: Record<'jab1' | 'jab2' | 'jab3' | 'kick' | 'special' | 'rage', AttackDef> = {
  jab1: {
    startup: 0.07,
    active: 0.09,
    recovery: 0.14,
    range: 118,
    damage: 56,
    knockbackX: 110,
    launchY: 0,
    hitstop: 0.032,
    heavy: false,
    rageGain: 8,
  },
  jab2: {
    startup: 0.08,
    active: 0.09,
    recovery: 0.16,
    range: 126,
    damage: 72,
    knockbackX: 150,
    launchY: -90,
    hitstop: 0.044,
    heavy: false,
    rageGain: 10,
  },
  jab3: {
    startup: 0.11,
    active: 0.1,
    recovery: 0.24,
    range: 138,
    damage: 104,
    knockbackX: 430,
    launchY: -220,
    hitstop: 0.072,
    heavy: true,
    rageGain: 14,
  },
  kick: {
    startup: 0.09,
    active: 0.13,
    recovery: 0.18,
    range: 146,
    damage: 94,
    knockbackX: 220,
    launchY: -620,
    hitstop: 0.064,
    heavy: true,
    rageGain: 14,
  },
  special: {
    startup: 0.14,
    active: 0.16,
    recovery: 0.22,
    range: 185,
    damage: 118,
    knockbackX: 380,
    launchY: -260,
    hitstop: 0.07,
    heavy: true,
    rageGain: 12,
  },
  rage: {
    startup: 0.14,
    active: 0.48,
    recovery: 0.28,
    range: 900,
    damage: 230,
    knockbackX: 560,
    launchY: -400,
    hitstop: 0.11,
    heavy: true,
    rageGain: 0,
  },
};

export type RoundPhase = 'INTRO' | 'FIGHT' | 'ROUND_END' | 'MATCH_OVER';

export class FightSimulation {
  public mode: GameMode;
  public p1: FighterEntity;
  public p2: FighterEntity;
  public projectiles: Projectile[] = [];
  public particles: Particle[] = [];
  public ambientParticles: Particle[] = [];
  public callouts: FloatingCallout[] = [];

  public roundIndex = 0; // 0, 1, 2
  public difficulty: DifficultyLevel;
  public roundPhase: RoundPhase = 'INTRO';
  public roundWinner: 'p1' | 'p2' | 'draw' | null = null;
  public phaseTimer = 0;
  public roundTimer = 60;
  public roundResults: RoundResult[] = [];
  private victoryParticleAcc = 0;

  public hitstopTimer = 0;
  public tauntCallout: TauntCallout | null = null;
  private tauntCalloutTimer = 0;
  private tauntKeyCounter = 0;
  public rageFreezeTimer = 0;
  public rageOwner: FighterSlot | null = null;
  public rageAnnouncement: { text: string; color: string; owner: FighterSlot } | null = null;
  public specialCinematic: SpecialCinematicSnapshot | null = null;
  public specialCinematicTimer = 0;
  public readonly specialCinematicUnleashDuration = 0.98;
  private specialCinematicKey = 0;
  public slowMoTimer = 0;

  public shakeIntensity = 0;
  public camX = WORLD_W / 2;
  public camZoom = 1.0;
  public lightningAlpha = 0;
  public elapsedTime = 0;

  public bannerText: string | null = null;
  public bannerSubtext: string | null = null;
  public bannerKey = 0;

  private nextProjId = 1;
  private nextHazardId = 1;
  private hazardSpawnTimer = 4.6;
  public hazards: StageHazard[] = [];
  public stageTheme: StageThemeId;
  public weatherState: WeatherState;
  private aiDecisionTimer = 0;
  private aiIntent: 'approach' | 'retreat' | 'guard' | 'idle' = 'idle';
  private lastHudHash = '';
  private p2TeamQueue: FighterProfile[] = [];
  private impactEvents: DynamicImpactPayload[] = [];

  public setStageTheme(theme: StageThemeId) {
    if (this.stageTheme === theme) return;
    this.stageTheme = theme;
    if (this.weatherState.mode === 'auto') {
      const nextKind = pickWeatherForStage(theme, this.currentRound.roundNumber);
      reseedWeatherKind(this.weatherState, nextKind, this.currentRound.roundNumber);
    }
  }

  public setWeatherMode(mode: WeatherSelectionMode) {
    this.weatherState.mode = mode;
    const nextKind =
      mode === 'auto'
        ? pickWeatherForStage(this.stageTheme, this.currentRound.roundNumber)
        : mode;
    reseedWeatherKind(this.weatherState, nextKind, this.currentRound.roundNumber);
  }

  public consumeImpactEvents(): DynamicImpactPayload[] {
    if (this.impactEvents.length === 0) return [];
    const batch = this.impactEvents;
    this.impactEvents = [];
    return batch;
  }

  constructor(
    p1Profile: FighterProfile,
    p2Profile: FighterProfile,
    difficulty: DifficultyLevel = 'MEDIUM',
    mode: GameMode = 'VS_CPU',
    stageTheme?: StageThemeId,
    weatherMode: WeatherSelectionMode = 'auto'
  ) {
    this.mode = mode;
    this.difficulty = difficulty;
    this.stageTheme = stageTheme ?? getHomeWorldTheme(p1Profile);
    this.weatherState = createWeatherState(this.stageTheme, 1, weatherMode);
    if (mode === 'VS_CPU') {
      const round2Rival = pickCpuRivalForPlayer(p1Profile.id, [p2Profile.id]);
      const round3Rival = pickCpuRivalForPlayer(p1Profile.id, [p2Profile.id, round2Rival.id]);
      this.p2TeamQueue = [p2Profile, round2Rival, round3Rival];
    } else {
      this.p2TeamQueue = [p2Profile, p2Profile, p2Profile];
    }
    const p1InitialMaxHp = getFighterMaxHp('p1', p1Profile, mode);
    const p2InitialMaxHp = getFighterMaxHp('p2', this.p2TeamQueue[0], mode);
    this.p1 = this.createFighter('p1', p1Profile, 370, 1, p1InitialMaxHp);
    this.p2 = this.createFighter('p2', this.p2TeamQueue[0], 910, -1, p2InitialMaxHp);
    this.seedAmbientParticles();
    this.startRound(0);
  }

  private createFighter(
    slot: FighterSlot,
    profile: FighterProfile,
    x: number,
    facing: 1 | -1,
    initialHp: number = MAX_HP
  ): FighterEntity {
    return {
      slot,
      profile,
      x,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing,
      hp: initialHp,
      maxHp: initialHp,
      displayHp: initialHp,
      rage: 0,
      state: 'idle',
      stateTimer: 0,
      stateDuration: 0,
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
  }

  private getFighterBySlot(slot: FighterSlot): FighterEntity {
    return slot === 'p1' ? this.p1 : this.p2;
  }

  private getEnemiesOf(attacker: FighterEntity): FighterEntity[] {
    const opp = attacker.slot === 'p1' ? this.p2 : this.p1;
    return opp.hp > 0 ? [opp] : [];
  }

  private getPrimaryTargetFor(attacker: FighterEntity): FighterEntity {
    return attacker.slot === 'p1' ? this.p2 : this.p1;
  }

  public get currentRound(): RoundConfig {
    return ROUNDS[this.roundIndex] ?? ROUNDS[2];
  }

  private seedAmbientParticles() {
    this.ambientParticles = [];
    for (let i = 0; i < 36; i++) {
      this.ambientParticles.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * WORLD_H,
        vx: -25 - Math.random() * 35,
        vy: 18 + Math.random() * 32,
        size: 3 + Math.random() * 4.5,
        color: '#fbcfe8',
        alpha: 0.4 + Math.random() * 0.45,
        life: Math.random() * 6,
        maxLife: 6,
        kind: 'petal',
        angle: Math.random() * Math.PI * 2,
      });
    }
  }

  public startRound(index: number) {
    this.roundIndex = Math.max(0, Math.min(2, index));
    const cfg = this.currentRound;

    this.roundPhase = 'INTRO';
    this.roundWinner = null;
    this.phaseTimer = 1.95;
    this.victoryParticleAcc = 0;
    this.roundTimer = cfg.timerSeconds;
    this.projectiles = [];
    this.hazards = [];
    this.hazardSpawnTimer = cfg.roundNumber === 3 ? 3.8 : 4.8;
    this.particles = [];
    this.callouts = [];
    this.hitstopTimer = 0;
    this.rageFreezeTimer = 0;
    this.rageOwner = null;
    this.rageAnnouncement = null;
    this.specialCinematic = null;
    this.specialCinematicTimer = 0;
    this.tauntCallout = null;
    this.tauntCalloutTimer = 0;
    this.slowMoTimer = 0;
    this.shakeIntensity = 0;
    this.impactEvents = [];

    if (this.weatherState && this.weatherState.mode === 'auto' && index > 0) {
      const nextWeather = pickWeatherForStage(
        this.stageTheme,
        cfg.roundNumber,
        this.weatherState.kind
      );
      reseedWeatherKind(this.weatherState, nextWeather, cfg.roundNumber);
    }

    // CPU picks a different challenger after each round; 2P Friend keeps their chosen fighter
    const roundRival = this.p2TeamQueue[this.roundIndex] ?? this.p2.profile;
    this.p2.profile = roundRival;

    // Reset both fighters for the round with balanced HP
    const p1RoundMaxHp = getFighterMaxHp('p1', this.p1.profile, this.mode);
    const p2RoundMaxHp = getFighterMaxHp('p2', roundRival, this.mode);
    this.resetFighterForRound(this.p1, 380, 1, p1RoundMaxHp);
    this.resetFighterForRound(this.p2, 900, -1, p2RoundMaxHp);

    let playedTransformAudio = false;
    for (const fighter of [this.p1, this.p2]) {
      fighter.gokuForm =
        fighter.profile.id === 'goku' ? getGokuFormForRound(cfg.roundNumber) : undefined;
      fighter.infinityPowered =
        cfg.roundNumber === 3 && isDragonBallFighter(fighter.profile);

      if (fighter.profile.id === 'goku') {
        if (cfg.roundNumber === 1) {
          this.spawnRing(fighter.x, fighter.y - 84, '#fde047', 16);
          this.spawnSparks(fighter.x, fighter.y - 84, '#facc15', 16);
        } else if (cfg.roundNumber === 2) {
          this.spawnRing(fighter.x, fighter.y - 84, '#fde047', 26);
          this.spawnRing(fighter.x, fighter.y - 84, '#38bdf8', 18);
          this.spawnSparks(fighter.x, fighter.y - 84, '#fef08a', 26);
          this.spawnCallout(fighter.x, fighter.y - 166, 'SUPER SAIYAN 2!', '#fde047', 1.25);
          if (!playedTransformAudio) {
            soundEngine.playAwakeningSurge('goku');
            playedTransformAudio = true;
          }
        } else {
          this.spawnRing(fighter.x, fighter.y - 84, '#f8fafc', 32);
          this.spawnRing(fighter.x, fighter.y - 84, '#38bdf8', 24);
          this.spawnSparks(fighter.x, fighter.y - 84, '#a5f3fc', 30);
          this.spawnCallout(fighter.x, fighter.y - 170, 'INFINITY MODE!', '#e2e8f0', 1.35);
          if (!playedTransformAudio) {
            soundEngine.playAwakeningSurge('goku');
            playedTransformAudio = true;
          }
        }
      } else if (fighter.infinityPowered) {
        this.spawnRing(fighter.x, fighter.y - 84, '#38bdf8', 26);
        this.spawnRing(fighter.x, fighter.y - 84, fighter.profile.palette.aura, 20);
        this.spawnSparks(fighter.x, fighter.y - 84, '#f8fafc', 22);
        this.spawnCallout(fighter.x, fighter.y - 166, 'INFINITY SURGE!', '#7dd3fc', 1.22);
        if (!playedTransformAudio) {
          soundEngine.playAwakeningSurge(fighter.profile.id);
          playedTransformAudio = true;
        }
      } else if (fighter.profile.id === 'vegeta') {
        this.spawnRing(fighter.x, fighter.y - 84, '#fde047', 16);
        this.spawnSparks(fighter.x, fighter.y - 84, '#facc15', 16);
      }
    }

    const roundHeadline =
      cfg.roundNumber === 1
        ? 'Round 1'
        : cfg.roundNumber === 2
        ? 'Round 2'
        : 'Infinity Round';

    const subHeadline =
      this.mode === 'VS_P2'
        ? `${cfg.name.toUpperCase()} · P1 VS P2 (${roundRival.name.toUpperCase()})`
        : this.roundIndex > 0
        ? `NEW CHALLENGER · VS ${roundRival.name.toUpperCase()}`
        : `${cfg.name.toUpperCase()} · VS ${roundRival.name.toUpperCase()}`;

    this.triggerBanner(roundHeadline, subHeadline);
    soundEngine.playRoundCall(cfg.roundNumber);
  }

  private getRoundPowerScale(f: FighterEntity): number {
    const r = this.currentRound.roundNumber;
    if (f.profile.id === 'goku') {
      if (r === 3) return 1.75;
      if (r === 2) return 1.24;
      return 1.0;
    }
    if (r === 3 && isDragonBallFighter(f.profile)) {
      return 1.6;
    }
    return 1.0;
  }

  private getRoundDefenseScale(f: FighterEntity): number {
    const r = this.currentRound.roundNumber;
    if (f.profile.id === 'goku') {
      if (r === 3) return 0.78;
      if (r === 2) return 0.92;
      return 1.0;
    }
    if (r === 3 && isDragonBallFighter(f.profile)) {
      return 0.82;
    }
    return 1.0;
  }

  private getRoundSpeedScale(f: FighterEntity): number {
    const r = this.currentRound.roundNumber;
    if (f.profile.id === 'goku') {
      if (r === 3) return 1.18;
      if (r === 2) return 1.08;
      return 1.0;
    }
    if (r === 3 && isDragonBallFighter(f.profile)) {
      return 1.14;
    }
    return 1.0;
  }

  private getRoundRageScale(f: FighterEntity): number {
    const r = this.currentRound.roundNumber;
    if (f.profile.id === 'goku') {
      if (r === 3) return 1.45;
      if (r === 2) return 1.15;
      return 1.0;
    }
    if (r === 3 && isDragonBallFighter(f.profile)) {
      return 1.35;
    }
    return 1.0;
  }

  private resetFighterForRound(
    f: FighterEntity,
    x: number,
    facing: 1 | -1,
    maxHp: number = MAX_HP
  ) {
    f.x = x;
    f.y = GROUND_Y;
    f.vx = 0;
    f.vy = 0;
    f.facing = facing;
    f.maxHp = maxHp;
    f.hp = maxHp;
    f.displayHp = maxHp;
    f.rage = 0;
    f.state = 'idle';
    f.stateTimer = 0;
    f.stateDuration = 0;
    f.attackHitApplied = false;
    f.hitFlashTimer = 0;
    f.specialCooldown = 0;
    f.comboCount = 0;
    f.comboDamage = 0;
    f.comboResetTimer = 0;
    f.bufferedAttack = null;
    f.bufferTimer = 0;
    f.tauntCooldown = 0;
    f.kamuiPhaseTimer = 0;
    f.awakenedSfxPlayed = false;
    f.gokuForm = f.profile.id === 'goku' ? getGokuFormForRound(this.currentRound.roundNumber) : undefined;
    f.infinityPowered = this.currentRound.roundNumber === 3 && isDragonBallFighter(f.profile);
    f.afterimages = [];
  }

  private triggerBanner(text: string, subtext: string | null = null) {
    this.bannerText = text;
    this.bannerSubtext = subtext;
    this.bannerKey += 1;
  }

  public step(rawDt: number, input: InputState, p2Input?: InputState): HudSnapshot | null {
    const clampedDt = Math.min(rawDt, 0.05);
    this.elapsedTime += clampedDt;

    // Decay screen shake & lightning
    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - clampedDt * 42);
    }
    if (this.lightningAlpha > 0) {
      this.lightningAlpha = Math.max(0, this.lightningAlpha - clampedDt * 2.8);
    } else if (
      (this.currentRound.stageKey === 'eclipse' && Math.random() < clampedDt * 0.14) ||
      (this.weatherState.kind === 'rain' &&
        this.weatherState.intensity > 0.68 &&
        Math.random() < clampedDt * 0.08)
    ) {
      this.lightningAlpha = 0.36;
    }

    // Update ambient stage particles & real-time battlefield weather
    this.updateAmbientParticles(clampedDt);
    updateWeatherState(
      this.weatherState,
      clampedDt,
      this.elapsedTime,
      this.stageTheme,
      this.currentRound.roundNumber
    );

    // Cinematic Special Move cut-in freeze -> transition into unleash phase
    if (this.rageFreezeTimer > 0) {
      this.rageFreezeTimer = Math.max(0, this.rageFreezeTimer - clampedDt);
      if (this.rageFreezeTimer === 0) {
        this.rageAnnouncement = null;
        if (this.specialCinematic) {
          this.specialCinematic = {
            ...this.specialCinematic,
            phase: 'unleash',
          };
          this.specialCinematicTimer = this.specialCinematicUnleashDuration;
          this.shakeIntensity = Math.max(this.shakeIntensity, 16);
          const caster = this.getFighterBySlot(this.specialCinematic.owner);
          this.spawnRing(caster.x, caster.y - 82, this.specialCinematic.accentHex, 34);
          this.spawnSparks(caster.x, caster.y - 82, this.specialCinematic.secondaryHex, 24);
        }
      }
      this.updateParticles(clampedDt * 0.45);
      this.updateCamera(clampedDt);
      return this.buildHudIfChanged();
    }

    if (this.specialCinematicTimer > 0) {
      this.specialCinematicTimer = Math.max(0, this.specialCinematicTimer - clampedDt);
      if (this.specialCinematicTimer === 0) {
        this.specialCinematic = null;
        this.rageOwner = null;
      }
    }

    // Hitstop freeze frames for heavy Tekken impacts
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - clampedDt);
      this.updateParticles(clampedDt * 0.35);
      this.updateCamera(clampedDt);
      return this.buildHudIfChanged();
    }

    // Slow-motion finish on KO
    const timeScale = this.slowMoTimer > 0 ? 0.3 : 1.0;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - clampedDt);
    }
    const dt = clampedDt * timeScale;

    // Smooth Tekken health lag bar
    this.p1.displayHp += (this.p1.hp - this.p1.displayHp) * Math.min(1, clampedDt * 6.5);
    this.p2.displayHp += (this.p2.hp - this.p2.displayHp) * Math.min(1, clampedDt * 6.5);

    if (this.roundPhase === 'INTRO') {
      this.phaseTimer -= clampedDt;
      if (this.phaseTimer <= 0.45 && this.bannerText !== 'FIGHT!') {
        this.triggerBanner('FIGHT!', null);
      }
      if (this.phaseTimer <= 0) {
        this.roundPhase = 'FIGHT';
        this.bannerText = null;
        this.bannerSubtext = null;
      }
      this.updateFighterVisualsOnly(this.p1, dt);
      this.updateFighterVisualsOnly(this.p2, dt);
      this.updateCamera(clampedDt);
      return this.buildHudIfChanged();
    }

    if (this.roundPhase === 'ROUND_END') {
      this.phaseTimer -= clampedDt;
      this.p1.stateTimer += clampedDt;
      this.p2.stateTimer += clampedDt;
      this.updateFighterPhysics(this.p1, dt);
      this.updateFighterPhysics(this.p2, dt);
      this.emitVictoryAuraParticles(clampedDt);
      this.updateParticles(dt);
      this.updateCallouts(dt);
      this.updateCamera(clampedDt);

      if (this.phaseTimer <= 0) {
        if (this.roundIndex < 2) {
          this.startRound(this.roundIndex + 1);
        } else {
          this.roundPhase = 'MATCH_OVER';
          this.bannerText = null;
          this.bannerSubtext = null;
          // Ensure overall match winner performs victory pose during summary screen
          const overallWinner = this.getOverallMatchWinner();
          if (overallWinner === 'p1') {
            this.p1.state = 'victory';
            this.p2.state = 'defeat';
          } else {
            this.p2.state = 'victory';
            this.p1.state = 'defeat';
          }
        }
      }
      return this.buildHudIfChanged();
    }

    if (this.roundPhase === 'MATCH_OVER') {
      this.p1.stateTimer += clampedDt;
      this.p2.stateTimer += clampedDt;
      this.emitVictoryAuraParticles(clampedDt);
      this.updateParticles(dt);
      this.updateCamera(clampedDt);
      return this.buildHudIfChanged();
    }

    // ACTIVE FIGHT PHASE
    this.roundTimer = Math.max(0, this.roundTimer - dt);
    if (this.tauntCalloutTimer > 0) {
      this.tauntCalloutTimer -= clampedDt;
      if (this.tauntCalloutTimer <= 0) {
        this.tauntCallout = null;
      }
    }

    // Process inputs depending on mode (VS_CPU vs VS_P2)
    this.handlePlayerInput(this.p1, input);
    if (this.mode === 'VS_P2') {
      this.handlePlayerInput(this.p2, p2Input ?? EMPTY_INPUT);
    } else {
      const aiInput = this.computeAIInput(dt);
      this.handlePlayerInput(this.p2, aiInput);
    }

    // Resolve simultaneous melee clashes before individual hitboxes connect
    this.checkMeleeClashes();

    // Update fighters
    this.updateFighter(this.p1, this.p2, dt);
    this.updateFighter(this.p2, this.p1, dt);

    // Prevent fighter overlap (pushbox separation)
    this.resolvePushbox();

    // Update projectiles & check hits
    this.updateProjectiles(dt);
    this.updateStageHazards(dt);
    this.updateParticles(dt);
    this.updateCallouts(dt);
    this.updateCamera(clampedDt);

    // Check KO or Time Over
    if (this.p1.hp <= 0 || this.p2.hp <= 0 || this.roundTimer <= 0) {
      this.finishCurrentRound();
    }

    return this.buildHudIfChanged();
  }

  private finishCurrentRound() {
    this.roundPhase = 'ROUND_END';
    this.phaseTimer = this.roundIndex === 2 ? 3.2 : 2.65;
    this.slowMoTimer = 0.72;
    this.victoryParticleAcc = 0;
    this.specialCinematic = null;
    this.specialCinematicTimer = 0;
    this.rageFreezeTimer = 0;
    this.rageAnnouncement = null;
    soundEngine.playKO();

    let winner: 'p1' | 'p2' | 'draw' = 'draw';
    if (this.p2.hp <= 0 && this.p1.hp > 0) {
      winner = 'p1';
    } else if (this.p1.hp <= 0 && this.p2.hp > 0) {
      winner = 'p2';
    } else if (this.p1.hp > this.p2.hp) {
      winner = 'p1';
    } else if (this.p2.hp > this.p1.hp) {
      winner = 'p2';
    }

    if (winner === 'p1') {
      this.p1.state = 'victory';
      this.p1.stateTimer = 0;
      this.p1.vx = 0;
      this.p2.state = 'defeat';
      this.p2.stateTimer = 0;
    } else if (winner === 'p2') {
      this.p2.state = 'victory';
      this.p2.stateTimer = 0;
      this.p2.vx = 0;
      this.p1.state = 'defeat';
      this.p1.stateTimer = 0;
    }

    this.roundWinner = winner;

    if (winner !== 'draw') {
      const champ = winner === 'p1' ? this.p1 : this.p2;
      this.spawnRing(champ.x, champ.y - 78, champ.profile.palette.aura, 28);
      this.spawnSparks(champ.x, champ.y - 84, champ.profile.palette.beamCore, 24);
    }

    this.roundResults.push({
      roundNumber: this.currentRound.roundNumber,
      roundName: this.currentRound.name,
      winner,
      p1RemainingHp: Math.max(0, Math.round(this.p1.hp)),
      p2RemainingHp: Math.max(0, Math.round(this.p2.hp)),
      p2Id: this.p2.profile.id,
      p2Name: this.p2.profile.name,
    });

    const isTimeOver = this.p1.hp > 0 && this.p2.hp > 0;
    const headline = isTimeOver ? 'TIME OVER' : 'K.O.!';
    const winnerName =
      this.mode === 'VS_P2'
        ? winner === 'p1'
          ? `PLAYER 1 (${this.p1.profile.name.toUpperCase()}) WINS ROUND ${this.currentRound.roundNumber}`
          : winner === 'p2'
          ? `PLAYER 2 (${this.p2.profile.name.toUpperCase()}) WINS ROUND ${this.currentRound.roundNumber}`
          : `ROUND ${this.currentRound.roundNumber} DRAW`
        : winner === 'p1'
        ? `YOU WIN ROUND ${this.currentRound.roundNumber} · ${this.p1.profile.name.toUpperCase()}`
        : winner === 'p2'
        ? `YOU LOSE ROUND ${this.currentRound.roundNumber} · ${this.p2.profile.name.toUpperCase()} WINS`
        : `ROUND ${this.currentRound.roundNumber} DRAW`;

    if (winner !== 'draw') {
      soundEngine.playHurtGrunt(true, true);
    }

    this.triggerBanner(headline, winnerName);
    this.shakeIntensity = 18;
  }

  private getOverallMatchWinner(): 'p1' | 'p2' {
    const p1Wins = this.roundResults.filter((r) => r.winner === 'p1').length;
    const p2Wins = this.roundResults.filter((r) => r.winner === 'p2').length;
    if (p1Wins > p2Wins) return 'p1';
    if (p2Wins > p1Wins) return 'p2';
    return this.p1.totalDamageDealt >= this.p2.totalDamageDealt ? 'p1' : 'p2';
  }

  private emitVictoryAuraParticles(dt: number) {
    const champs: FighterEntity[] = [];
    if (this.p1.state === 'victory') champs.push(this.p1);
    if (this.p2.state === 'victory') champs.push(this.p2);
    if (champs.length === 0) return;

    this.victoryParticleAcc += dt;
    if (this.victoryParticleAcc < 0.065) return;
    this.victoryParticleAcc = 0;

    for (const champ of champs) {
      const { aura, beamCore, accent } = champ.profile.palette;
      const ox = (Math.random() - 0.5) * 96;
      const oy = -16 - Math.random() * 110;
      this.particles.push({
        x: champ.x + ox,
        y: champ.y + oy,
        vx: (Math.random() - 0.5) * 35,
        vy: -130 - Math.random() * 140,
        size: 3 + Math.random() * 4.5,
        color: Math.random() < 0.45 ? beamCore : Math.random() < 0.75 ? aura : accent,
        alpha: 0.95,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        kind: 'ember',
      });
    }
  }

  private handlePlayerInput(f: FighterEntity, inp: InputState) {
    // Buffer attack inputs so combos feel crisp and never drop fast presses
    if (inp.justRage) {
      if (f.rage >= MAX_RAGE) {
        f.bufferedAttack = 'rage';
        f.bufferTimer = 0.28;
      } else if ((f.slot !== 'p2' || this.mode === 'VS_P2') && f.state !== 'rage') {
        this.spawnCallout(f.x, f.y - 155, `FINAL POWER ${Math.round(f.rage)}% · NEED 100%`, '#38bdf8', 0.85);
      }
    } else if (inp.justSpecial && f.specialCooldown <= 0) {
      f.bufferedAttack = 'special';
      f.bufferTimer = 0.2;
    } else if (inp.justKick) {
      f.bufferedAttack = 'kick';
      f.bufferTimer = 0.2;
    } else if (inp.justJab) {
      f.bufferedAttack = 'jab';
      f.bufferTimer = 0.2;
    }

    // Cannot act while hitstunned, launched, knocked down, or in victory/defeat
    if (
      f.state === 'hitstun' ||
      f.state === 'launched' ||
      f.state === 'knockdown' ||
      f.state === 'victory' ||
      f.state === 'defeat'
    ) {
      return;
    }

    // Spacebar Ultimate Attack instantly cancels any normal/special/dash move when charged
    if (f.bufferedAttack === 'rage' && f.rage >= MAX_RAGE && f.state !== 'rage') {
      this.startAttack(f, 'rage');
      f.bufferedAttack = null;
      return;
    }

    // Allow fluid Tekken-style combo chaining across jab1 -> jab2 -> jab3 / kick / special AND kick -> jab1 / special
    const canComboCancel =
      ((f.state === 'jab1' || f.state === 'jab2') &&
        f.stateTimer >= ATTACK_DEFS[f.state].startup + 0.03) ||
      (f.state === 'kick' && f.stateTimer >= ATTACK_DEFS.kick.startup + 0.07) ||
      (f.state === 'jab3' &&
        f.attackHitApplied &&
        f.stateTimer >= ATTACK_DEFS.jab3.startup + 0.05);

    if (canComboCancel && f.bufferedAttack) {
      if (f.bufferedAttack === 'jab') {
        const nextState = f.state === 'jab1' ? 'jab2' : f.state === 'jab2' ? 'jab3' : 'jab1';
        this.startAttack(f, nextState);
        f.bufferedAttack = null;
        return;
      }
      if (f.bufferedAttack === 'kick' && f.state !== 'kick') {
        this.startAttack(f, 'kick');
        f.bufferedAttack = null;
        return;
      }
      if (f.bufferedAttack === 'special' && f.specialCooldown <= 0) {
        this.startAttack(f, 'special');
        f.bufferedAttack = null;
        return;
      }
      if (f.bufferedAttack === 'rage' && f.rage >= MAX_RAGE) {
        this.startAttack(f, 'rage');
        f.bufferedAttack = null;
        return;
      }
    }

    // Busy in an attack, dash, or early part of taunt
    const inEarlyTaunt = f.state === 'taunt' && f.stateTimer < 0.42;
    if (
      f.state === 'jab1' ||
      f.state === 'jab2' ||
      f.state === 'jab3' ||
      f.state === 'kick' ||
      f.state === 'special' ||
      f.state === 'rage' ||
      f.state === 'dash' ||
      inEarlyTaunt
    ) {
      return;
    }

    // Consume buffered attacks from neutral/walk/guard/jump/late-taunt
    if (f.bufferedAttack) {
      if (f.bufferedAttack === 'rage' && f.rage >= MAX_RAGE) {
        this.startAttack(f, 'rage');
        f.bufferedAttack = null;
        return;
      }
      if (f.bufferedAttack === 'special' && f.specialCooldown <= 0) {
        this.startAttack(f, 'special');
        f.bufferedAttack = null;
        return;
      }
      if (f.bufferedAttack === 'kick') {
        this.startAttack(f, 'kick');
        f.bufferedAttack = null;
        return;
      }
      if (f.bufferedAttack === 'jab') {
        this.startAttack(f, 'jab1');
        f.bufferedAttack = null;
        return;
      }
    }

    const grounded = f.y >= GROUND_Y - 1;

    const speedScale = this.getRoundSpeedScale(f);

    // Dash (overrides guard so player never feels stuck)
    if (grounded && (inp.dashLeft || inp.dashRight)) {
      f.state = 'dash';
      f.stateTimer = 0;
      f.stateDuration = 0.2;
      f.dashDir = inp.dashRight ? 1 : -1;
      f.vx = f.dashDir * 680 * f.profile.speedFactor * speedScale;
      soundEngine.playDashStep();
      this.spawnDust(f.x, GROUND_Y, -f.dashDir);
      return;
    }

    // Character Taunt ('T' / 'O' key or button) — voice line + animation + swagger Super Meter boost
    if (grounded && inp.justTaunt && f.state !== 'taunt') {
      if (f.tauntCooldown <= 0) {
        this.startTaunt(f);
      } else if (f.slot !== 'p2' || this.mode === 'VS_P2') {
        this.spawnCallout(f.x, f.y - 146, 'TAUNT READY SOON', '#94a3b8', 0.65);
      }
      return;
    }

    // Keep playing late taunt unless player actively moves, jumps, or guards
    if (f.state === 'taunt' && !inp.left && !inp.right && !inp.down && !inp.up && !inp.justJump) {
      f.vx = 0;
      return;
    }

    // Jump (takes priority over holding guard so jump never gets blocked)
    if (grounded && (inp.justJump || inp.up)) {
      f.state = 'jump';
      f.vy = -740;
      f.stateTimer = 0;
      soundEngine.playJump();
      this.spawnDust(f.x, GROUND_Y, 0);
      return;
    }

    // Guard (hold S / Down / Circle when grounded and not actively walking left/right)
    if (grounded && inp.down && !(inp.left !== inp.right)) {
      f.state = 'guard';
      f.vx *= 0.72;
      return;
    }

    // Movement
    const moveSpeed = 320 * f.profile.speedFactor * speedScale;
    if (inp.left && !inp.right) {
      f.vx = -moveSpeed;
      if (grounded) f.state = 'walk';
    } else if (inp.right && !inp.left) {
      f.vx = moveSpeed;
      if (grounded) f.state = 'walk';
    } else {
      f.vx *= grounded ? 0.65 : 0.96;
      if (Math.abs(f.vx) < 8) f.vx = 0;
      if (grounded) f.state = 'idle';
    }
  }

  private startAttack(f: FighterEntity, attack: 'jab1' | 'jab2' | 'jab3' | 'kick' | 'special' | 'rage') {
    const def = ATTACK_DEFS[attack];
    f.state = attack;
    f.stateTimer = 0;
    f.stateDuration = def.startup + def.active + def.recovery;
    f.attackHitApplied = false;
    f.attacksAttempted += 1;

    // Slight forward martial arts lunge + attack effort sound (maarne ki awaaz)
    const pitchOffset = f.slot === 'p1' ? 18 : -22;
    if (attack === 'jab1' || attack === 'jab2' || attack === 'jab3') {
      f.vx = f.facing * 150;
      soundEngine.playWhoosh(attack === 'jab3');
      soundEngine.playAttackEffort(attack === 'jab3', pitchOffset);
    } else if (attack === 'kick') {
      f.vx = f.facing * 200;
      soundEngine.playWhoosh(true);
      soundEngine.playAttackEffort(true, pitchOffset);
    } else if (attack === 'special') {
      f.specialCooldown = 1.75;
      if (f.profile.hasKamui) {
        f.kamuiPhaseTimer = 0.54;
        f.vx = f.facing * 720;
        this.spawnRing(f.x, f.y - 78, '#9333ea', 20);
        this.spawnSparks(f.x, f.y - 78, '#f43f5e', 14);
        this.spawnCallout(f.x, f.y - 156, 'KAMUI PHASE!', '#c084fc', 1.0);
        soundEngine.playKamuiWarp(false);
      } else {
        f.vx = f.profile.specialType === 'rush' ? f.facing * 560 : -f.facing * 40;
        soundEngine.playSpecial();
      }
      soundEngine.playAttackEffort(true, pitchOffset + 25);
    } else if (attack === 'rage') {
      const opp = this.getPrimaryTargetFor(f);
      f.facing = opp.x >= f.x ? 1 : -1;
      f.rage = 0;
      f.vx = 0;
      const baseMeta = getSpecialCinematicMeta(f.profile);
      const isGokuInf = f.profile.id === 'goku' && f.gokuForm === 'infinity';
      const isGokuSsj2 = f.profile.id === 'goku' && f.gokuForm === 'ssj2';
      const meta = isGokuInf
        ? {
            ...baseMeta,
            badge: 'Infinity Mode Finisher',
            incantation: 'Autonomous Infinity — SILVER KAMEHAMEHA!',
            accentHex: '#e2e8f0',
            secondaryHex: '#38bdf8',
          }
        : isGokuSsj2
        ? {
            ...baseMeta,
            badge: 'Super Saiyan 2 Finisher',
            accentHex: '#fde047',
            secondaryHex: '#7dd3fc',
          }
        : baseMeta;
      const taunt = getCharacterTaunt(f.profile.id);
      if (f.profile.hasKamui) {
        f.kamuiPhaseTimer = 0.75;
        soundEngine.playKamuiWarp(true);
      }
      soundEngine.playSpecialCinematic(
        meta.style,
        meta.incantation,
        taunt.voicePitch,
        taunt.voiceRate
      );
      this.rageFreezeTimer = 0.88;
      this.rageOwner = f.slot;
      this.specialCinematicKey += 1;
      this.specialCinematic = {
        owner: f.slot,
        fighter: f.profile,
        moveName: isGokuInf
          ? 'Infinity Kamehameha'
          : isGokuSsj2
          ? 'SSJ2 Super Kamehameha'
          : f.profile.rageArtName,
        incantation: meta.incantation,
        badge: meta.badge,
        style: meta.style,
        accentHex: meta.accentHex,
        secondaryHex: meta.secondaryHex,
        phase: 'cutin',
        key: this.specialCinematicKey,
      };
      this.specialCinematicTimer = 0;
      this.rageAnnouncement = {
        text: `${(isGokuInf ? 'Infinity Kamehameha' : isGokuSsj2 ? 'SSJ2 Super Kamehameha' : f.profile.rageArtName).toUpperCase()}!`,
        color: meta.accentHex,
        owner: f.slot,
      };
      this.shakeIntensity = 14;
      this.spawnRing(f.x, f.y - 78, meta.accentHex, 30);
      this.spawnSparks(f.x, f.y - 84, meta.secondaryHex, 20);
    }
  }

  private startTaunt(f: FighterEntity) {
    const opp = this.getPrimaryTargetFor(f);
    f.facing = opp.x >= f.x ? 1 : -1;
    f.state = 'taunt';
    f.stateTimer = 0;
    f.stateDuration = 0.85;
    f.tauntCooldown = 2.0;
    f.vx = 0;

    // Swagger Special Meter bonus (+6%) when pulling off a taunt
    const prevRage = f.rage;
    f.rage = Math.min(MAX_RAGE, f.rage + 6);
    if (prevRage < MAX_RAGE && f.rage >= MAX_RAGE) {
      this.spawnCallout(f.x, f.y - 182, 'SPECIAL 100%!', '#facc15', 1.2);
      this.spawnRing(f.x, f.y - 78, '#facc15', 22);
      soundEngine.playMaxPowerReady();
    }

    const taunt = getCharacterTaunt(f.profile.id);
    const line = taunt.lines[f.tauntUseCount % taunt.lines.length];
    f.tauntUseCount += 1;

    this.tauntKeyCounter += 1;
    this.tauntCallout = {
      owner: f.slot,
      fighter: f.profile,
      line,
      badge: taunt.badge,
      key: this.tauntKeyCounter,
    };
    this.tauntCalloutTimer = 2.6;

    this.spawnRing(f.x, f.y - 78, f.profile.palette.aura, 18);
    this.spawnSparks(f.x, f.y - 84, f.profile.palette.beamCore, 10);
    this.spawnCallout(f.x, f.y - 156, taunt.badge.toUpperCase(), f.profile.palette.beamCore, 1.0);

    soundEngine.playCharacterTaunt(f.profile.id, line, taunt.voicePitch, taunt.voiceRate);
  }

  private updateFighterVisualsOnly(f: FighterEntity, dt: number) {
    f.stateTimer += dt;
    if (f.hitFlashTimer > 0) f.hitFlashTimer = Math.max(0, f.hitFlashTimer - dt);
  }

  private updateFighterPhysics(f: FighterEntity, dt: number) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    if (f.y < GROUND_Y) {
      f.vy += 1950 * dt;
    } else {
      const impactVy = f.vy;
      f.y = GROUND_Y;
      f.vy = 0;
      if (f.state === 'launched') {
        this.spawnDust(f.x, GROUND_Y, 0);
        if (impactVy > 260) {
          f.state = 'knockdown';
          f.stateTimer = 0;
          f.stateDuration = 0.36;
          f.vx *= 0.35;
          this.shakeIntensity = Math.max(this.shakeIntensity, 6);
          soundEngine.playLand(true);
        } else {
          f.state = 'idle';
          f.stateTimer = 0;
          if (impactVy > 120) soundEngine.playLand(false);
        }
      } else {
        if (impactVy > 280) {
          this.spawnDust(f.x, GROUND_Y, 0);
          soundEngine.playLand(false);
        }
        if (f.state === 'jump') {
          f.state = 'idle';
          f.stateTimer = 0;
        }
      }
    }

    if (f.x < STAGE_LEFT) {
      f.x = STAGE_LEFT;
      f.vx = 0;
    } else if (f.x > STAGE_RIGHT) {
      f.x = STAGE_RIGHT;
      f.vx = 0;
    }
  }

  private updateFighter(f: FighterEntity, opp: FighterEntity, dt: number) {
    f.stateTimer += dt;
    if (f.hitFlashTimer > 0) f.hitFlashTimer = Math.max(0, f.hitFlashTimer - dt);
    if (f.specialCooldown > 0) f.specialCooldown = Math.max(0, f.specialCooldown - dt);
    if (f.tauntCooldown > 0) f.tauntCooldown = Math.max(0, f.tauntCooldown - dt);
    if (f.kamuiPhaseTimer > 0) f.kamuiPhaseTimer = Math.max(0, f.kamuiPhaseTimer - dt);
    if (f.bufferTimer > 0) {
      f.bufferTimer -= dt;
      if (f.bufferTimer <= 0) f.bufferedAttack = null;
    }
    if (f.comboResetTimer > 0) {
      f.comboResetTimer -= dt;
      if (f.comboResetTimer <= 0) {
        f.comboCount = 0;
        f.comboDamage = 0;
      }
    }

    // Clear any residual afterimage trails
    if (f.afterimages.length > 0) {
      f.afterimages.length = 0;
    }
    if (f.state === 'taunt' && Math.random() < 0.35) {
      this.particles.push({
        x: f.x + (Math.random() - 0.5) * 64,
        y: f.y - 18 - Math.random() * 88,
        vx: (Math.random() - 0.5) * 32,
        vy: -75 - Math.random() * 75,
        size: 2.5 + Math.random() * 3.5,
        color: Math.random() < 0.5 ? f.profile.palette.beamCore : f.profile.palette.aura,
        alpha: 0.9,
        life: 0.25 + Math.random() * 0.2,
        maxLife: 0.45,
        kind: 'ember',
      });
    }

    if (f.hp <= 0) {
      if (f.state !== 'defeat') {
        f.state = 'defeat';
        f.stateTimer = 0;
        f.vx = 0;
      }
      this.updateFighterPhysics(f, dt);
      return;
    }

    // Auto-face opponent when neutral/walking/guarding on ground
    if (
      f.y >= GROUND_Y - 1 &&
      (f.state === 'idle' || f.state === 'walk' || f.state === 'guard')
    ) {
      f.facing = opp.x >= f.x ? 1 : -1;
    }

    // Physics
    this.updateFighterPhysics(f, dt);

    // Friction on ground during attacks/hitstun
    if (f.y >= GROUND_Y - 1 && f.state !== 'walk' && f.state !== 'dash') {
      f.vx *= Math.pow(0.08, dt);
      if (Math.abs(f.vx) < 6) f.vx = 0;
    }

    // Attack active frames & projectile spawns
    if (
      f.state === 'jab1' ||
      f.state === 'jab2' ||
      f.state === 'jab3' ||
      f.state === 'kick' ||
      f.state === 'special' ||
      f.state === 'rage'
    ) {
      const def = ATTACK_DEFS[f.state];
      const inActive = f.stateTimer >= def.startup && f.stateTimer <= def.startup + def.active;

      if (inActive && !f.attackHitApplied) {
        if (f.state === 'special' && f.profile.specialType === 'projectile') {
          f.attackHitApplied = true;
          this.spawnProjectile(f, false);
        } else if (f.state === 'rage') {
          f.attackHitApplied = true;
          this.spawnProjectile(f, true);
        } else {
          // Melee hitbox check against all valid active enemies
          const enemies = this.getEnemiesOf(f);
          let connected = false;
          const verticalReach = f.state === 'kick' || f.state === 'special' ? 148 : 126;
          for (const target of enemies) {
            const dx = (target.x - f.x) * f.facing;
            const dy = Math.abs(target.y - f.y);
            if (dx >= -28 && dx <= def.range && dy <= verticalReach) {
              this.applyHit(
                f,
                target,
                def,
                f.state === 'special' ? f.profile.specialName : undefined,
                f.state as ImpactAttackType
              );
              connected = true;
            }
          }
          if (connected) {
            f.attackHitApplied = true;
          }
        }
      }

      if (f.stateTimer >= f.stateDuration) {
        f.state = f.y < GROUND_Y - 1 ? 'jump' : 'idle';
        f.stateTimer = 0;
      }
    } else if (f.state === 'launched') {
      if (f.y >= GROUND_Y - 1 && f.stateTimer >= 0.42) {
        f.state = 'idle';
        f.stateTimer = 0;
      }
    } else if (
      f.state === 'dash' ||
      f.state === 'hitstun' ||
      f.state === 'knockdown' ||
      f.state === 'taunt'
    ) {
      if (f.stateTimer >= f.stateDuration) {
        f.state = f.y < GROUND_Y - 1 ? 'jump' : 'idle';
        f.stateTimer = 0;
      }
    }
  }

  private spawnProjectile(f: FighterEntity, isRage: boolean) {
    const p = f.profile;
    const isBeam = isRage && p.rageArtType === 'beam';
    const isSlash =
      (isRage && p.rageArtType === 'slash') ||
      (!isRage && (p.id === 'sukuna' || p.id === 'ichigo'));
    const isOrb = isRage && p.rageArtType === 'orb';
    const isKamui = isRage && p.rageArtType === 'kamui';

    const isGokuInf = p.id === 'goku' && f.gokuForm === 'infinity';
    const isGokuSsj2 = p.id === 'goku' && f.gokuForm === 'ssj2';
    const projColor = isGokuInf ? '#38bdf8' : f.infinityPowered ? '#7dd3fc' : p.palette.aura;
    const projCore = isGokuInf ? '#f8fafc' : isGokuSsj2 ? '#e0f2fe' : p.palette.beamCore;

    const proj: Projectile = {
      id: this.nextProjId++,
      owner: f.slot,
      x: f.x + f.facing * (isRage ? 72 : 58),
      y: f.y - 82,
      vx: f.facing * (isKamui ? 920 : isRage ? 1140 : 760),
      radius: isKamui ? 84 : isRage ? (isBeam ? (isGokuInf ? 78 : 68) : 78) : isGokuInf ? 32 : 26,
      damage: isRage ? ATTACK_DEFS.rage.damage : ATTACK_DEFS.special.damage,
      color: projColor,
      coreColor: projCore,
      kind: isKamui ? 'kamui' : isBeam ? 'beam' : isSlash ? 'slash' : isOrb ? 'supernova' : 'orb',
      life: isKamui ? 1.05 : isRage ? 1.0 : 1.15,
      maxLife: isKamui ? 1.05 : isRage ? 1.0 : 1.15,
      isRage,
      hitApplied: false,
    };
    this.projectiles.push(proj);
    this.spawnRing(proj.x, proj.y, proj.color, isRage ? 26 : 12);
    soundEngine.playProjectileLaunch(proj.kind, isRage);
  }

  private checkMeleeClashes() {
    if (this.p1.hp <= 0 || this.p2.hp <= 0) return;

    const getActiveMelee = (
      f: FighterEntity
    ): { attackType: ImpactAttackType; def: AttackDef } | null => {
      if (f.attackHitApplied) return null;
      if (
        f.state !== 'jab1' &&
        f.state !== 'jab2' &&
        f.state !== 'jab3' &&
        f.state !== 'kick' &&
        !(f.state === 'special' && f.profile.specialType === 'rush')
      ) {
        return null;
      }
      const def = ATTACK_DEFS[f.state];
      const inActive = f.stateTimer >= def.startup && f.stateTimer <= def.startup + def.active;
      return inActive ? { attackType: f.state, def } : null;
    };

    const a1 = getActiveMelee(this.p1);
    const a2 = getActiveMelee(this.p2);
    if (!a1 || !a2) return;

    const p1FacesP2 = (this.p2.x >= this.p1.x ? 1 : -1) === this.p1.facing;
    const p2FacesP1 = (this.p1.x >= this.p2.x ? 1 : -1) === this.p2.facing;
    if (!p1FacesP2 || !p2FacesP1) return;

    const dist = Math.abs(this.p1.x - this.p2.x);
    const maxReach = Math.max(a1.def.range, a2.def.range) + 18;
    if (dist > maxReach || Math.abs(this.p1.y - this.p2.y) > 110) return;

    this.p1.attackHitApplied = true;
    this.p2.attackHitApplied = true;
    this.p1.vx = -this.p1.facing * 265;
    this.p2.vx = -this.p2.facing * 265;
    this.hitstopTimer = 0.085;
    this.shakeIntensity = Math.max(this.shakeIntensity, 10);

    const clashX = (this.p1.x + this.p2.x) * 0.5;
    const clashY = (this.p1.y + this.p2.y) * 0.5 - 84;
    this.spawnSparks(clashX, clashY, '#fef08a', 24);
    this.spawnRing(clashX, clashY, '#ffffff', 28);
    this.spawnRing(clashX, clashY, '#38bdf8', 18);
    this.spawnCallout(clashX, clashY - 58, 'CLASH!', '#fef08a', 1.25);

    const dominant = a1.def.damage >= a2.def.damage ? a1 : a2;
    const intensity = Math.min(
      1.2,
      (a1.def.heavy || a2.def.heavy ? 0.72 : 0.45) +
        Math.min(0.3, Math.max(this.p1.comboCount, this.p2.comboCount) * 0.04)
    );
    this.impactEvents.push({
      kind: 'melee_clash',
      attackType: dominant.attackType,
      attackerId: this.p1.profile.id,
      defenderId: this.p2.profile.id,
      damage: Math.max(a1.def.damage, a2.def.damage),
      comboCount: Math.max(this.p1.comboCount, this.p2.comboCount, 1),
      isHeavy: a1.def.heavy || a2.def.heavy,
      isLauncher: false,
      isBlocked: false,
      isKO: false,
      intensity,
      tier: a1.def.heavy || a2.def.heavy ? 'heavy' : 'medium',
    });
  }

  private updateProjectiles(dt: number) {
    // Move projectiles & emit trail sparks
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.life -= dt;

      if (Math.random() < 0.75) {
        this.particles.push({
          x: pr.x + (Math.random() - 0.5) * pr.radius,
          y: pr.y + (Math.random() - 0.5) * pr.radius,
          vx: -pr.vx * 0.15 + (Math.random() - 0.5) * 80,
          vy: (Math.random() - 0.5) * 90,
          size: pr.isRage ? 6 + Math.random() * 6 : 3 + Math.random() * 4,
          color: pr.coreColor,
          alpha: 0.9,
          life: 0.22,
          maxLife: 0.22,
          kind: 'spark',
        });
      }
    }

    // Check opposing projectile clashes before fighter collisions
    const consumedIndices = new Set<number>();
    for (let i = 0; i < this.projectiles.length; i++) {
      if (consumedIndices.has(i)) continue;
      const prA = this.projectiles[i];
      if (prA.hitApplied) continue;

      for (let j = i + 1; j < this.projectiles.length; j++) {
        if (consumedIndices.has(j)) continue;
        const prB = this.projectiles[j];
        if (prB.hitApplied || prA.owner === prB.owner) continue;

        const dx = Math.abs(prA.x - prB.x);
        const dy = Math.abs(prA.y - prB.y);
        if (dx <= prA.radius + prB.radius + 14 && dy <= prA.radius + prB.radius + 32) {
          const cx = (prA.x + prB.x) * 0.5;
          const cy = (prA.y + prB.y) * 0.5;
          const fighterA = this.getFighterBySlot(prA.owner);
          const fighterB = this.getFighterBySlot(prB.owner);

          if (prA.isRage !== prB.isRage) {
            const loserIdx = prA.isRage ? j : i;
            const winnerProj = prA.isRage ? prA : prB;
            consumedIndices.add(loserIdx);
            this.spawnSparks(cx, cy, winnerProj.coreColor, 26);
            this.spawnRing(cx, cy, winnerProj.color, 30);
            this.spawnCallout(cx, cy - 52, 'OVERPOWER!', '#fde047', 1.2);
            this.shakeIntensity = Math.max(this.shakeIntensity, 10);
            this.impactEvents.push({
              kind: 'projectile_clash',
              attackType: 'rage',
              attackerId: fighterA.profile.id,
              defenderId: fighterB.profile.id,
              damage: winnerProj.damage,
              comboCount: Math.max(fighterA.comboCount, fighterB.comboCount, 1),
              isHeavy: true,
              isLauncher: false,
              isBlocked: false,
              isKO: false,
              intensity: 1.12,
              tier: 'ultimate',
            });
          } else {
            consumedIndices.add(i);
            consumedIndices.add(j);
            const isUltClash = prA.isRage && prB.isRage;
            this.spawnSparks(cx, cy, '#fef08a', isUltClash ? 36 : 24);
            this.spawnRing(cx, cy, '#ffffff', isUltClash ? 38 : 26);
            this.spawnCallout(
              cx,
              cy - 54,
              isUltClash ? 'ULTIMATE CLASH!' : 'BEAM CLASH!',
              '#fef08a',
              1.25
            );
            this.hitstopTimer = Math.max(this.hitstopTimer, 0.075);
            this.shakeIntensity = Math.max(this.shakeIntensity, isUltClash ? 14 : 10);
            this.impactEvents.push({
              kind: 'projectile_clash',
              attackType: isUltClash ? 'rage' : 'special',
              attackerId: fighterA.profile.id,
              defenderId: fighterB.profile.id,
              damage: Math.max(prA.damage, prB.damage),
              comboCount: Math.max(fighterA.comboCount, fighterB.comboCount, 1),
              isHeavy: true,
              isLauncher: false,
              isBlocked: false,
              isKO: false,
              intensity: isUltClash ? 1.25 : 0.8,
              tier: isUltClash ? 'ultimate' : 'heavy',
            });
          }
          break;
        }
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      if (consumedIndices.has(i)) {
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      const attacker = this.getFighterBySlot(pr.owner);
      const targets = this.getEnemiesOf(attacker);

      // Kamui Dimension & Rimuru Beelzebuth gravitational pull on nearby targets
      if ((pr.kind === 'kamui' || (pr.isRage && attacker.profile.id === 'rimuru')) && !pr.hitApplied) {
        for (const target of targets) {
          if (target.kamuiPhaseTimer > 0) continue;
          const pullDist = pr.x - target.x;
          if (Math.abs(pullDist) < 360 && Math.abs(pullDist) > 18) {
            target.x = Math.max(
              STAGE_LEFT,
              Math.min(STAGE_RIGHT, target.x + Math.sign(pullDist) * 230 * dt)
            );
          }
        }
      }

      if (!pr.hitApplied) {
        for (const target of targets) {
          const dx = Math.abs(pr.x - target.x);
          const dy = Math.abs(pr.y - (target.y - 78));
          if (dx <= pr.radius + 42 && dy <= pr.radius + 76) {
            if (target.kamuiPhaseTimer > 0) {
              this.spawnRing(target.x, target.y - 78, '#9333ea', 20);
              this.spawnCallout(target.x, target.y - 150, 'PHASED!', '#c084fc', 0.9);
              continue;
            }
            pr.hitApplied = true;
            const def = pr.isRage ? ATTACK_DEFS.rage : ATTACK_DEFS.special;
            this.applyHit(
              attacker,
              target,
              def,
              pr.isRage ? attacker.profile.rageArtName : attacker.profile.specialName,
              pr.isRage ? 'rage' : 'special'
            );
            if (!pr.isRage) break;
          }
        }
        if (pr.hitApplied && !pr.isRage) {
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      if (pr.life <= 0 || pr.x < -120 || pr.x > WORLD_W + 120) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  private computeImpactIntensity(
    attackType: ImpactAttackType,
    damage: number,
    comboCount: number,
    isHeavy: boolean,
    isLauncher: boolean,
    isKO: boolean
  ): { intensity: number; tier: ImpactIntensityTier } {
    const baseByMove: Record<ImpactAttackType, number> = {
      jab1: 0.22,
      jab2: 0.34,
      kick: 0.56,
      jab3: 0.68,
      special: 0.78,
      rage: 1.02,
    };
    const comboBoost = Math.min(0.42, Math.max(0, comboCount - 1) * 0.048);
    const dmgBoost = Math.min(0.18, Math.max(0, (damage - 50) / 900));
    const intensity = Math.min(
      1.35,
      baseByMove[attackType] + comboBoost + dmgBoost + (isLauncher ? 0.14 : 0) + (isKO ? 0.24 : 0)
    );

    let tier: ImpactIntensityTier = 'light';
    if (attackType === 'rage' || intensity >= 1.05) {
      tier = 'ultimate';
    } else if (intensity >= 0.82 || comboCount >= 8 || isKO) {
      tier = 'critical';
    } else if (intensity >= 0.54 || isHeavy) {
      tier = 'heavy';
    } else if (intensity >= 0.32 || comboCount >= 3) {
      tier = 'medium';
    }

    return { intensity, tier };
  }

  private applyHit(
    attacker: FighterEntity,
    defender: FighterEntity,
    def: AttackDef,
    moveLabel?: string,
    attackType: ImpactAttackType = def.heavy ? 'kick' : 'jab1'
  ) {
    // Kamui Space-Time Intangibility: incoming attacks pass harmlessly through!
    if (defender.kamuiPhaseTimer > 0) {
      this.spawnRing(defender.x, defender.y - 78, '#9333ea', 22);
      this.spawnSparks(defender.x, defender.y - 78, '#c084fc', 10);
      this.spawnCallout(defender.x, defender.y - 150, 'PHASED!', '#c084fc', 0.95);
      soundEngine.playKamuiWarp(false);
      return;
    }
    const cfg = this.currentRound;
    const diffCfg = DIFFICULTY_CONFIGS[this.difficulty];
    const isGuarding =
      defender.state === 'guard' &&
      defender.facing !== attacker.facing &&
      defender.y >= GROUND_Y - 1;

    const isHeroAttacker = attacker.slot !== 'p2';
    const diffDamageScale =
      this.mode === 'VS_P2'
        ? 1.0
        : isHeroAttacker
        ? diffCfg.playerDamageMult
        : diffCfg.enemyDamageMult;

    const roundPowerScale = this.getRoundPowerScale(attacker);
    const roundDefenseScale = this.getRoundDefenseScale(defender);

    const rawDamage =
      def.damage *
      attacker.profile.powerFactor *
      roundPowerScale *
      (1 / defender.profile.defenseFactor) *
      roundDefenseScale *
      cfg.damageMultiplier *
      diffDamageScale;

    const finalDamage = Math.max(8, Math.round(isGuarding ? rawDamage * 0.2 : rawDamage));

    defender.hp = Math.max(0, defender.hp - finalDamage);
    defender.hitFlashTimer = 0.11;
    this.triggerLowHpAwakeningSfx(defender);

    // Super Meter gain: balanced meter buildup proportional to damage dealt or taken
    const prevAttackerSuper = attacker.rage;
    const prevDefenderSuper = defender.rage;
    const dealtMeterScale = MAX_HP;
    const takenMeterScale = Math.max(MAX_HP, defender.maxHp * 0.72);

    if (def.rageGain > 0) {
      const dealtSuperGain =
        Math.max(isGuarding ? 3 : 6, (finalDamage / dealtMeterScale) * (isGuarding ? 72 : 120)) *
        cfg.rageGainMultiplier *
        this.getRoundRageScale(attacker) *
        diffCfg.rageGainMult;
      attacker.rage = Math.min(MAX_RAGE, attacker.rage + dealtSuperGain);
    }

    const takenSuperGain =
      Math.max(isGuarding ? 4 : 7, (finalDamage / takenMeterScale) * (isGuarding ? 78 : 132)) *
      cfg.rageGainMultiplier *
      this.getRoundRageScale(defender);
    defender.rage = Math.min(MAX_RAGE, defender.rage + takenSuperGain);

    const hitX = (attacker.x + defender.x) / 2;
    const hitY = defender.y - 84;

    if (prevDefenderSuper < MAX_RAGE && defender.rage >= MAX_RAGE) {
      this.spawnRing(defender.x, defender.y - 78, '#fde047', 24);
      this.spawnCallout(
        defender.x,
        defender.y - 175,
        'SPECIAL 100%!',
        defender.slot === 'p1' ? '#fde047' : '#fb7185',
        1.15
      );
      if (defender.slot === 'p1') soundEngine.playMaxPowerReady();
    }

    if (isGuarding) {
      if (prevAttackerSuper < MAX_RAGE && attacker.rage >= MAX_RAGE) {
        this.spawnRing(attacker.x, attacker.y - 78, '#fde047', 24);
        this.spawnCallout(
          attacker.x,
          attacker.y - 175,
          'SPECIAL 100%!',
          attacker.slot === 'p1' ? '#fde047' : '#fb7185',
          1.15
        );
        if (attacker.slot === 'p1') soundEngine.playMaxPowerReady();
      }
      defender.vx = attacker.facing * (def.knockbackX * 0.55);
      this.hitstopTimer = 0.028;
      this.shakeIntensity = Math.max(this.shakeIntensity, 4);
      const guardImpact = this.computeImpactIntensity(
        attackType,
        finalDamage,
        1,
        def.heavy,
        false,
        defender.hp <= 0
      );
      this.impactEvents.push({
        kind: 'block',
        attackType,
        attackerId: attacker.profile.id,
        defenderId: defender.profile.id,
        damage: finalDamage,
        comboCount: 0,
        isHeavy: def.heavy,
        isLauncher: false,
        isBlocked: true,
        isKO: defender.hp <= 0,
        intensity: guardImpact.intensity,
        tier: guardImpact.tier,
      });
      this.spawnSparks(hitX, hitY, '#38bdf8', 10);
      this.spawnRing(hitX, hitY, '#38bdf8', 14);
      this.spawnCallout(defender.x, defender.y - 145, 'GUARD', '#7dd3fc', 0.9);
      return;
    }

    // Unblocked clean hit!
    attacker.attacksLanded += 1;
    attacker.comboCount += 1;
    attacker.comboDamage += finalDamage;
    attacker.comboResetTimer = COMBO_IDLE_TIMEOUT;
    attacker.maxCombo = Math.max(attacker.maxCombo, attacker.comboCount);
    attacker.totalDamageDealt += finalDamage;

    if (prevAttackerSuper < MAX_RAGE && attacker.rage >= MAX_RAGE) {
      this.spawnRing(attacker.x, attacker.y - 78, '#fde047', 24);
      this.spawnCallout(
        attacker.x,
        attacker.y - 175,
        'MAX FINAL POWER!',
        attacker.slot === 'p1' ? '#fde047' : '#fb7185',
        1.2
      );
      if (attacker.slot === 'p1') soundEngine.playMaxPowerReady();
    }

    // Interrupt defender's active combo streak on getting hit
    defender.comboCount = 0;
    defender.comboDamage = 0;
    defender.comboResetTimer = 0;

    defender.vx = attacker.facing * def.knockbackX;
    if (def.launchY < -300) {
      defender.vy = def.launchY;
      defender.state = 'launched';
      defender.stateTimer = 0;
      defender.stateDuration = 0.9;
    } else {
      if (defender.y < GROUND_Y - 1) {
        defender.vy = Math.min(defender.vy, -240);
        defender.state = 'launched';
      } else {
        defender.state = 'hitstun';
        defender.stateTimer = 0;
        defender.stateDuration = def.heavy ? 0.36 : 0.24;
      }
    }

    const isLauncher = def.launchY < -500;
    const isKO = defender.hp <= 0;
    const hitImpact = this.computeImpactIntensity(
      attackType,
      finalDamage,
      attacker.comboCount,
      def.heavy,
      isLauncher,
      isKO
    );

    this.hitstopTimer = def.hitstop;
    this.shakeIntensity = Math.max(this.shakeIntensity, def.heavy ? 12 : 5);
    this.impactEvents.push({
      kind: 'hit',
      attackType,
      attackerId: attacker.profile.id,
      defenderId: defender.profile.id,
      damage: finalDamage,
      comboCount: attacker.comboCount,
      isHeavy: def.heavy,
      isLauncher,
      isBlocked: false,
      isKO,
      intensity: hitImpact.intensity,
      tier: hitImpact.tier,
    });
    soundEngine.playHurtGrunt(def.heavy, isKO);

    const sparkColor =
      attacker.profile.id === 'goku' && attacker.gokuForm === 'infinity'
        ? '#38bdf8'
        : attacker.profile.palette.aura;
    const ringColor =
      attacker.profile.id === 'goku' && attacker.gokuForm === 'infinity'
        ? '#f8fafc'
        : attacker.profile.palette.beamCore;
    this.spawnSparks(hitX, hitY, sparkColor, def.heavy ? 22 : 12);
    this.spawnRing(hitX, hitY, ringColor, def.heavy ? 24 : 14);

    if (isLauncher) {
      this.spawnCallout(defender.x, defender.y - 150, 'LAUNCH!', '#fde047', 1.15);
    } else if (moveLabel) {
      this.spawnCallout(defender.x, defender.y - 150, moveLabel.toUpperCase(), attacker.profile.palette.beamCore, 1.1);
    } else if (attacker.comboCount >= 3) {
      this.spawnCallout(defender.x, defender.y - 150, `${attacker.comboCount} HIT!`, '#fbbf24', 1.15);
    }
  }

  private triggerLowHpAwakeningSfx(f: FighterEntity) {
    if (f.awakenedSfxPlayed || f.hp <= 0 || f.hp / f.maxHp > 0.3) return;
    f.awakenedSfxPlayed = true;
    this.spawnRing(f.x, f.y - 82, f.profile.palette.aura, 26);
    this.spawnSparks(f.x, f.y - 82, f.profile.palette.beamCore, 16);
    soundEngine.playAwakeningSurge(f.profile.id);
  }

  private updateStageHazards(dt: number) {
    // Pause hazard spawn countdown during cinematic specials
    if (this.specialCinematic || this.rageFreezeTimer > 0) return;

    const maxActive = this.currentRound.roundNumber === 3 ? 2 : 1;
    this.hazardSpawnTimer -= dt;
    if (this.hazardSpawnTimer <= 0 && this.hazards.length < maxActive) {
      const midX = (this.p1.x + this.p2.x) * 0.5;
      const offset = (Math.random() - 0.5) * 340;
      let targetX = midX + offset;
      // Avoid spawning right on top of an existing hazard
      for (const existing of this.hazards) {
        if (Math.abs(targetX - existing.x) < 190) {
          targetX = targetX >= existing.x ? existing.x + 220 : existing.x - 220;
        }
      }
      const spawned = createStageHazard(this.nextHazardId++, this.stageTheme, targetX);
      this.hazards.push(spawned);
      soundEngine.playStageHazard(spawned.kind, 'warning');
      this.hazardSpawnTimer =
        this.currentRound.roundNumber === 3
          ? 4.6 + Math.random() * 2.4
          : 6.0 + Math.random() * 2.8;
    }

    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.timer += dt;

      if (h.phase === 'warning') {
        if (h.timer >= h.warningDuration) {
          h.phase = 'active';
          h.timer = 0;
          soundEngine.playStageHazard(h.kind, 'active');
          this.shakeIntensity = Math.max(this.shakeIntensity, h.kind === 'debris' ? 4 : 6);
          if (h.kind !== 'debris') {
            this.spawnSparks(h.x, GROUND_Y - 14, h.color, 14);
            this.spawnRing(h.x, GROUND_Y - 14, h.coreColor, 18);
          }
        }
        continue;
      }

      // Active hazard movement (falling debris plummeting down)
      if (h.kind === 'debris' && h.y < GROUND_Y - 38) {
        const prevY = h.y;
        h.y = Math.min(GROUND_Y - 38, h.y + h.vy * dt);
        if (prevY < GROUND_Y - 38 && h.y >= GROUND_Y - 38) {
          this.shakeIntensity = Math.max(this.shakeIntensity, 8);
          this.spawnDust(h.x, GROUND_Y, 0);
          this.spawnSparks(h.x, GROUND_Y - 20, h.color, 16);
          this.spawnRing(h.x, GROUND_Y - 16, h.coreColor, 20);
        }
      } else if (h.kind === 'electric' && Math.random() < 0.45) {
        this.particles.push({
          x: h.x + (Math.random() - 0.5) * h.width,
          y: GROUND_Y - 8 - Math.random() * 48,
          vx: (Math.random() - 0.5) * 140,
          vy: -40 - Math.random() * 90,
          size: 2.5 + Math.random() * 2.5,
          color: h.coreColor,
          alpha: 0.9,
          life: 0.16,
          maxLife: 0.16,
          kind: 'spark',
        });
      }

      // Interactive counterplay: melee attacks or projectiles can shatter destructible hazards!
      if (h.destructible && !h.destroyed) {
        for (const f of [this.p1, this.p2]) {
          if (
            f.hp > 0 &&
            !f.attackHitApplied &&
            (f.state === 'jab1' ||
              f.state === 'jab2' ||
              f.state === 'jab3' ||
              f.state === 'kick' ||
              f.state === 'special')
          ) {
            const def = ATTACK_DEFS[f.state];
            if (f.stateTimer >= def.startup && f.stateTimer <= def.startup + def.active) {
              const dx = (h.x - f.x) * f.facing;
              const hazardBottom = h.kind === 'debris' ? h.y + 42 : GROUND_Y;
              const hazardTop = h.kind === 'debris' ? h.y - 60 : GROUND_Y - h.height;
              const withinY = f.y >= hazardTop - 40 && f.y - 120 <= hazardBottom;
              if (dx >= -20 && dx <= def.range + h.width * 0.4 && withinY) {
                h.destroyed = true;
                f.attackHitApplied = true;
                f.rage = Math.min(MAX_RAGE, f.rage + 8);
                this.hitstopTimer = Math.max(this.hitstopTimer, 0.05);
                this.shakeIntensity = Math.max(this.shakeIntensity, 7);
                this.spawnSparks(h.x, Math.min(GROUND_Y - 40, h.y), h.coreColor, 22);
                this.spawnRing(h.x, Math.min(GROUND_Y - 40, h.y), '#ffffff', 22);
                this.spawnCallout(h.x, Math.min(GROUND_Y - 90, h.y - 45), 'SHATTER! +8%', '#fde047', 1.1);
                this.impactEvents.push({
                  kind: 'melee_clash',
                  attackType: f.state,
                  attackerId: f.profile.id,
                  defenderId: f.profile.id,
                  damage: 0,
                  comboCount: Math.max(1, f.comboCount),
                  isHeavy: def.heavy,
                  isLauncher: false,
                  isBlocked: false,
                  isKO: false,
                  intensity: def.heavy ? 0.68 : 0.45,
                  tier: def.heavy ? 'heavy' : 'medium',
                });
                break;
              }
            }
          }
        }

        if (!h.destroyed) {
          for (let pIdx = this.projectiles.length - 1; pIdx >= 0; pIdx--) {
            const pr = this.projectiles[pIdx];
            if (pr.hitApplied) continue;
            const dx = Math.abs(pr.x - h.x);
            const hy = h.kind === 'debris' ? h.y : GROUND_Y - h.height * 0.45;
            const dy = Math.abs(pr.y - hy);
            if (dx <= pr.radius + h.width * 0.45 && dy <= pr.radius + h.height * 0.5) {
              h.destroyed = true;
              if (!pr.isRage) {
                this.projectiles.splice(pIdx, 1);
              }
              this.spawnSparks(h.x, hy, h.coreColor, 20);
              this.spawnRing(h.x, hy, h.color, 20);
              this.spawnCallout(h.x, hy - 48, 'SHATTER!', '#fde047', 1.05);
              break;
            }
          }
        }
      }

      if (!h.destroyed) {
        for (const f of [this.p1, this.p2]) {
          if (h.hitSlots.has(f.slot) || f.hp <= 0 || f.kamuiPhaseTimer > 0) continue;
          const withinX = Math.abs(f.x - h.x) <= h.width * 0.5 + 22;
          if (!withinX) continue;

          let withinY = false;
          if (h.kind === 'debris') {
            withinY = h.y + 42 >= f.y - 122 && h.y - 45 <= f.y;
          } else if (h.jumpable) {
            withinY = f.y >= GROUND_Y - h.height;
          } else {
            withinY = f.y >= GROUND_Y - h.height - 16;
          }
          if (!withinY) continue;

          h.hitSlots.add(f.slot);
          const opp = this.getPrimaryTargetFor(f);
          const isGuarding = f.state === 'guard' && f.y >= GROUND_Y - 1;
          const rawHazardDmg = isGuarding
            ? h.damage * 0.25
            : h.damage * (0.92 + this.roundIndex * 0.08);
          const dmg = Math.max(isGuarding ? 4 : 6, Math.round(rawHazardDmg));

          f.hp = Math.max(0, f.hp - dmg);
          f.hitFlashTimer = 0.11;
          f.rage = Math.min(MAX_RAGE, f.rage + (isGuarding ? 4 : 8));
          this.triggerLowHpAwakeningSfx(f);

          const pushDir: 1 | -1 = f.x >= h.x ? 1 : -1;
          if (isGuarding) {
            f.vx = pushDir * 190;
            this.spawnSparks(f.x, f.y - 75, '#38bdf8', 12);
            this.spawnCallout(f.x, f.y - 145, 'GUARD', '#7dd3fc', 0.95);
            this.impactEvents.push({
              kind: 'block',
              attackType: 'special',
              attackerId: opp.profile.id,
              defenderId: f.profile.id,
              damage: dmg,
              comboCount: 0,
              isHeavy: true,
              isLauncher: false,
              isBlocked: true,
              isKO: f.hp <= 0,
              intensity: 0.62,
              tier: 'heavy',
            });
          } else {
            f.comboCount = 0;
            f.comboDamage = 0;
            f.comboResetTimer = 0;
            f.vx = pushDir * 290;
            if (h.knockbackY < -300) {
              f.vy = h.knockbackY * 0.72;
              f.state = 'launched';
              f.stateTimer = 0;
              f.stateDuration = 0.65;
            } else {
              f.state = 'hitstun';
              f.stateTimer = 0;
              f.stateDuration = 0.28;
            }
            this.hitstopTimer = Math.max(this.hitstopTimer, 0.045);
            this.shakeIntensity = Math.max(this.shakeIntensity, 9);
            this.spawnSparks(f.x, f.y - 78, h.color, 18);
            this.spawnRing(f.x, f.y - 78, h.coreColor, 18);
            this.spawnCallout(f.x, f.y - 154, h.label, h.coreColor, 1.15);
            soundEngine.playHurtGrunt(true, f.hp <= 0);
            this.impactEvents.push({
              kind: 'hit',
              attackType: 'special',
              attackerId: opp.profile.id,
              defenderId: f.profile.id,
              damage: dmg,
              comboCount: 1,
              isHeavy: true,
              isLauncher: h.knockbackY < -420,
              isBlocked: false,
              isKO: f.hp <= 0,
              intensity: f.hp <= 0 ? 1.1 : 0.72,
              tier: f.hp <= 0 ? 'critical' : 'heavy',
            });
          }
        }
      }

      if (h.destroyed || h.timer >= h.activeDuration) {
        this.hazards.splice(i, 1);
      }
    }
  }

  private resolvePushbox() {
    if (this.p1.hp <= 0 || this.p2.hp <= 0) return;
    if (this.p1.kamuiPhaseTimer > 0 || this.p2.kamuiPhaseTimer > 0) return;
    const dx = this.p2.x - this.p1.x;
    const dy = Math.abs(this.p2.y - this.p1.y);
    const minDist = 72;
    if (Math.abs(dx) < minDist && dy < 95) {
      const overlap = (minDist - Math.abs(dx)) * 0.5;
      const dir = dx >= 0 ? 1 : -1;
      this.p1.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, this.p1.x - dir * overlap));
      this.p2.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, this.p2.x + dir * overlap));
    }
  }

  private computeAIInput(dt: number): InputState {
    const cfg = this.currentRound;
    const diffCfg = DIFFICULTY_CONFIGS[this.difficulty];
    const aggro = Math.min(1.25, cfg.aiAggression * diffCfg.aiAggressionMult);
    const blockChance = Math.min(0.82, cfg.aiBlockChance * diffCfg.aiBlockMult);
    const comboChance = Math.min(0.92, cfg.aiComboChance * diffCfg.aiComboMult);

    const inp: InputState = { ...EMPTY_INPUT };

    const targetHero = this.getPrimaryTargetFor(this.p2);
    const dist = Math.abs(targetHero.x - this.p2.x);
    const heroIsLeft = targetHero.x < this.p2.x;
    const heroAttacking =
      targetHero.state === 'jab1' ||
      targetHero.state === 'jab2' ||
      targetHero.state === 'jab3' ||
      targetHero.state === 'kick' ||
      targetHero.state === 'special' ||
      targetHero.state === 'rage';

    // React to incoming projectile or close attack or stage hazard
    const incomingProj = this.projectiles.some(
      (p) => p.owner !== 'p2' && Math.abs(p.x - this.p2.x) < 220
    );
    const nearbyHazard = this.hazards.find(
      (h) => !h.destroyed && Math.abs(h.x - this.p2.x) < h.width * 0.58 + 20
    );

    if (
      nearbyHazard &&
      nearbyHazard.jumpable &&
      nearbyHazard.phase === 'active' &&
      this.p2.y >= GROUND_Y - 1 &&
      Math.random() < blockChance * 0.8
    ) {
      inp.justJump = true;
    }

    this.aiDecisionTimer -= dt;
    if (this.aiDecisionTimer <= 0) {
      this.aiDecisionTimer = diffCfg.aiDecisionDelay + Math.max(0, 1 - aggro) * 0.22;

      if (nearbyHazard && Math.random() < blockChance * 0.9) {
        if (nearbyHazard.jumpable && nearbyHazard.timer > nearbyHazard.warningDuration * 0.6) {
          inp.justJump = true;
          this.aiIntent = 'approach';
        } else if (Math.abs(this.p2.x - nearbyHazard.x) < nearbyHazard.width * 0.5) {
          this.aiIntent = this.p2.x < nearbyHazard.x ? 'retreat' : 'approach';
          if (Math.random() < 0.45) this.aiIntent = 'guard';
        } else {
          this.aiIntent = 'guard';
        }
      } else if ((heroAttacking && dist < 175) || incomingProj) {
        if (Math.random() < blockChance) {
          this.aiIntent = 'guard';
        } else if (Math.random() < 0.35 && dist > 120) {
          this.aiIntent = 'retreat';
        } else {
          this.aiIntent = 'approach';
        }
      } else if (dist > 280) {
        this.aiIntent = 'approach';
      } else if (dist < 115) {
        this.aiIntent = Math.random() < 0.25 ? 'retreat' : 'approach';
      } else {
        this.aiIntent = Math.random() < aggro ? 'approach' : 'idle';
      }

      // Offensive triggers & occasional rival taunt when hero is knocked down or at safe range
      if (this.p2.rage >= MAX_RAGE && dist < 620 && Math.random() < 0.35 * aggro) {
        inp.justRage = true;
      } else if (
        this.p2.tauntCooldown <= 0 &&
        !incomingProj &&
        !this.tauntCallout &&
        ((targetHero.state === 'knockdown' && Math.random() < 0.16) ||
          (dist > 360 && Math.random() < 0.05))
      ) {
        inp.justTaunt = true;
      } else if (dist < 138) {
        const roll = Math.random();
        if (roll < 0.48 * aggro) {
          inp.justJab = true;
        } else if (roll < 0.72 * aggro) {
          inp.justKick = true;
        } else if (this.p2.specialCooldown <= 0 && roll < 0.85 * aggro) {
          inp.justSpecial = true;
        }
      } else if (dist > 240 && dist < 640 && this.p2.specialCooldown <= 0) {
        if (Math.random() < 0.34 * aggro) {
          inp.justSpecial = true;
        } else if (Math.random() < 0.28 * aggro) {
          if (heroIsLeft) inp.dashLeft = true;
          else inp.dashRight = true;
        }
      }
    }

    // Chain follow-up combo if AI landed jab1/jab2
    if (
      (this.p2.state === 'jab1' || this.p2.state === 'jab2') &&
      this.p2.attackHitApplied &&
      Math.random() < comboChance * 0.35
    ) {
      if (Math.random() < 0.65) inp.justJab = true;
      else inp.justKick = true;
    }

    if (this.aiIntent === 'guard') {
      inp.down = true;
    } else if (this.aiIntent === 'approach' && dist > 96) {
      if (heroIsLeft) inp.left = true;
      else inp.right = true;
    } else if (this.aiIntent === 'retreat') {
      if (heroIsLeft) inp.right = true;
      else inp.left = true;
    }

    return inp;
  }

  private trimParticles(maxCount = 180) {
    if (this.particles.length > maxCount) {
      this.particles.splice(0, this.particles.length - maxCount);
    }
  }

  private spawnSparks(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 160 + Math.random() * 440;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 3 + Math.random() * 5,
        color: i % 3 === 0 ? '#ffffff' : color,
        alpha: 1,
        life: 0.2 + Math.random() * 0.22,
        maxLife: 0.42,
        kind: 'spark',
      });
    }
    this.trimParticles();
  }

  private spawnRing(x: number, y: number, color: string, size: number) {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size,
      color,
      alpha: 0.9,
      life: 0.24,
      maxLife: 0.24,
      kind: 'ring',
    });
    this.trimParticles();
  }

  private spawnDust(x: number, y: number, dir: number) {
    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y - 4,
        vx: dir * (70 + Math.random() * 110) + (Math.random() - 0.5) * 70,
        vy: -25 - Math.random() * 65,
        size: 8 + Math.random() * 10,
        color: '#cbd5e1',
        alpha: 0.42,
        life: 0.35,
        maxLife: 0.35,
        kind: 'dust',
      });
    }
    this.trimParticles();
  }

  private spawnCallout(x: number, y: number, text: string, color: string, scale = 1) {
    this.callouts.push({
      x,
      y,
      vy: -65,
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
      scale,
    });
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'ring') {
        p.size += dt * 420;
        p.alpha = (p.life / p.maxLife) * 0.85;
      } else if (p.kind === 'dust') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.size += dt * 18;
        p.alpha = (p.life / p.maxLife) * 0.4;
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 680 * dt;
        p.alpha = p.life / p.maxLife;
      }
    }
  }

  private updateAmbientParticles(dt: number) {
    const isEclipse = this.currentRound.stageKey === 'eclipse';
    for (const p of this.ambientParticles) {
      if (isEclipse) {
        p.kind = 'ember';
        p.color = '#fb923c';
        p.x += (p.vx * 0.4 + Math.sin(this.elapsedTime * 2 + p.life) * 20) * dt;
        p.y -= (48 + p.size * 8) * dt;
        if (p.y < -10) {
          p.y = WORLD_H + 10;
          p.x = Math.random() * WORLD_W;
        }
      } else {
        p.kind = 'petal';
        p.color = this.currentRound.stageKey === 'temple_storm' ? '#fde68a' : '#fbcfe8';
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle = (p.angle ?? 0) + dt * 2.1;
        if (p.x < -15 || p.y > WORLD_H + 15) {
          p.x = Math.random() * (WORLD_W + 220);
          p.y = -12;
        }
      }
    }
  }

  private updateCallouts(dt: number) {
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.y += c.vy * dt;
      c.vy *= 0.94;
      c.life -= dt;
      if (c.life <= 0) this.callouts.splice(i, 1);
    }
  }

  private updateCamera(dt: number) {
    const midX = (this.p1.x + this.p2.x) * 0.5;
    const dist = Math.abs(this.p2.x - this.p1.x);

    const victoryChamp =
      (this.roundPhase === 'ROUND_END' && this.slowMoTimer <= 0.15) ||
      this.roundPhase === 'MATCH_OVER'
        ? this.p1.state === 'victory'
          ? this.p1
          : this.p2.state === 'victory'
          ? this.p2
          : null
        : null;

    const targetZoom =
      this.rageFreezeTimer > 0
        ? 1.24
        : this.specialCinematicTimer > 0
        ? 1.14
        : victoryChamp
        ? 1.22
        : Math.max(1.0, Math.min(1.12, 1.18 - dist / 1450));

    const targetX =
      this.rageFreezeTimer > 0 && this.rageOwner
        ? this.getFighterBySlot(this.rageOwner).x
        : victoryChamp
        ? victoryChamp.x
        : midX;

    this.camX += (targetX - this.camX) * Math.min(1, dt * 6.5);
    this.camZoom += (targetZoom - this.camZoom) * Math.min(1, dt * 6.5);
  }

  public getHudSnapshot(): HudSnapshot {
    const p1Wins = this.roundResults.filter((r) => r.winner === 'p1').length;
    const p2Wins = this.roundResults.filter((r) => r.winner === 'p2').length;

    const victoryFighter =
      this.roundPhase === 'MATCH_OVER'
        ? this.getOverallMatchWinner() === 'p1'
          ? this.p1.profile
          : this.p2.profile
        : this.roundPhase === 'ROUND_END'
        ? this.roundWinner === 'p1'
          ? this.p1.profile
          : this.roundWinner === 'p2'
          ? this.p2.profile
          : null
        : null;

    return {
      mode: this.mode,
      p1Hp: Math.round(this.p1.hp),
      p1MaxHp: this.p1.maxHp,
      p1DisplayHp: Math.round(this.p1.displayHp),
      p1Rage: Math.round(this.p1.rage),
      p1Combo: this.p1.comboCount,
      p1ComboDmg: this.p1.comboDamage,
      p1ComboTimerPct:
        this.p1.comboCount > 0
          ? Math.max(0, Math.min(100, Math.round((this.p1.comboResetTimer / COMBO_IDLE_TIMEOUT) * 100)))
          : 0,
      p1ComboPowerBonus: 0,
      p1Wins,
      p2Hp: Math.round(this.p2.hp),
      p2MaxHp: this.p2.maxHp,
      p2DisplayHp: Math.round(this.p2.displayHp),
      p2Rage: Math.round(this.p2.rage),
      p2Combo: this.p2.comboCount,
      p2ComboDmg: this.p2.comboDamage,
      p2ComboTimerPct:
        this.p2.comboCount > 0
          ? Math.max(0, Math.min(100, Math.round((this.p2.comboResetTimer / COMBO_IDLE_TIMEOUT) * 100)))
          : 0,
      p2ComboPowerBonus: 0,
      p2Wins,
      p2Profile: this.p2.profile,
      roundNumber: this.currentRound.roundNumber,
      roundName: this.currentRound.name,
      roundSubtitle: this.currentRound.subtitle,
      difficulty: this.difficulty,
      timer: Math.ceil(this.roundTimer),
      bannerText: this.bannerText,
      bannerSubtext: this.bannerSubtext,
      bannerKey: this.bannerKey,
      rageAnnouncement: this.rageAnnouncement,
      specialCinematic: this.specialCinematic,
      tauntCallout: this.tauntCallout,
      matchFinished: this.roundPhase === 'MATCH_OVER',
      roundPhase: this.roundPhase,
      roundWinner: this.roundWinner,
      victoryFighter,
      roundResults: [...this.roundResults],
      p1MaxCombo: this.p1.maxCombo,
      p1TotalDamage: this.p1.totalDamageDealt,
      p1HitsAttempted: this.p1.attacksAttempted,
      p1HitsLanded: this.p1.attacksLanded,
      p1HitAccuracy:
        this.p1.attacksAttempted > 0
          ? Math.min(100, Math.round((this.p1.attacksLanded / this.p1.attacksAttempted) * 100))
          : 0,
      p2MaxCombo: this.p2.maxCombo,
      p2TotalDamage: this.p2.totalDamageDealt,
      p2HitsAttempted: this.p2.attacksAttempted,
      p2HitsLanded: this.p2.attacksLanded,
      p2HitAccuracy:
        this.p2.attacksAttempted > 0
          ? Math.min(100, Math.round((this.p2.attacksLanded / this.p2.attacksAttempted) * 100))
          : 0,
      weatherKind: this.weatherState.kind,
      weatherIntensity: Math.round(this.weatherState.intensity * 100),
    };
  }

  private buildHudIfChanged(): HudSnapshot | null {
    const snap = this.getHudSnapshot();
    const cinKey = snap.specialCinematic ? `${snap.specialCinematic.key}-${snap.specialCinematic.phase}` : 'none';
    const p1TimerBucket = snap.p1Combo > 0 ? Math.ceil(snap.p1ComboTimerPct / 10) : 0;
    const p2TimerBucket = snap.p2Combo > 0 ? Math.ceil(snap.p2ComboTimerPct / 10) : 0;
    const weatherBucket = Math.round(snap.weatherIntensity / 15);
    const hash = `${snap.mode}|${snap.p1Hp}|${snap.p1MaxHp}|${snap.p1Rage}|${snap.p1Combo}|${p1TimerBucket}|${snap.p2Hp}|${snap.p2MaxHp}|${snap.p2Rage}|${snap.p2Combo}|${p2TimerBucket}|${snap.timer}|${snap.roundNumber}|${snap.roundPhase}|${snap.roundWinner ?? ''}|${snap.bannerKey}|${snap.bannerText}|${snap.rageAnnouncement?.text ?? ''}|${cinKey}|${snap.tauntCallout?.key ?? 0}|${snap.matchFinished}|${snap.weatherKind}|${weatherBucket}`;
    if (hash === this.lastHudHash) return null;
    this.lastHudHash = hash;
    return snap;
  }
}

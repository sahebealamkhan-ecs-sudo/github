import { FighterId } from './roster';
import { SpecialCinematicStyle } from './specialCinematics';
import { StageHazardKind } from './stageHazards';

export type ImpactKind = 'hit' | 'block' | 'melee_clash' | 'projectile_clash';
export type ImpactAttackType = 'jab1' | 'jab2' | 'jab3' | 'kick' | 'special' | 'rage';
export type ImpactIntensityTier = 'light' | 'medium' | 'heavy' | 'critical' | 'ultimate';

export interface DynamicImpactPayload {
  kind: ImpactKind;
  attackType: ImpactAttackType;
  attackerId: FighterId;
  defenderId: FighterId;
  damage: number;
  comboCount: number;
  isHeavy: boolean;
  isLauncher: boolean;
  isBlocked: boolean;
  isKO: boolean;
  intensity: number;
  tier: ImpactIntensityTier;
}

const BLADE_FIGHTERS = new Set<FighterId>([
  'zoro',
  'ichigo',
  'tanjiro',
  'levi',
  'bradley',
  'sukuna',
  'anos',
  'trunks',
  'asta',
  'rengoku',
  'gokublack',
  'ulquiorra',
  'minato',
]);

const ELECTRIC_FIGHTERS = new Set<FighterId>([
  'sasuke',
  'killua',
  'deku',
  'jinwoo',
  'gojo',
  'frieza',
  'vegeta',
  'whis',
  'beerus',
  'zeno',
  'pain',
  'gohan',
  'piccolo',
  'kakashi',
  'yuta',
  'megumi',
  'allmight',
  'broly',
  'cell',
  'kidbuu',
  'aizen',
  'kaido',
  'blackbeard',
  'meruem',
  'allforone',
]);

// Rising anime D-minor / pentatonic scale frequencies for combo streak clash escalation
const COMBO_CLASH_SCALE = [
  440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0,
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicEnabled = true;
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  // "Your Name" (Kimi no Na wa) inspired lyrical D-Major anime piano & celesta progression (32 steps)
  private readonly yourNameMelody: readonly number[] = [
    // Phrase 1: Gmaj7 -> A6 (Sparkling rising motif)
    739.99, 587.33, 659.25, 739.99, 880.0, 739.99, 659.25, 587.33,
    659.25, 739.99, 880.0, 987.77, 880.0, 739.99, 659.25, 0,
    // Phrase 2: Bm7 -> F#m7 -> Gmaj7 -> A (Emotional soaring cadence)
    739.99, 880.0, 1174.66, 987.77, 880.0, 739.99, 659.25, 587.33,
    659.25, 739.99, 587.33, 659.25, 739.99, 880.0, 659.25, 587.33,
  ];

  private readonly yourNameHarmony: readonly number[] = [
    392.0, 0, 493.88, 0, 440.0, 0, 554.37, 0,
    440.0, 0, 554.37, 0, 493.88, 0, 440.0, 0,
    493.88, 0, 587.33, 0, 369.99, 0, 440.0, 0,
    392.0, 0, 493.88, 0, 440.0, 0, 554.37, 0,
  ];

  private readonly yourNameBass: readonly number[] = [
    196.0, 0, 0, 0, 220.0, 0, 0, 0,
    220.0, 0, 0, 0, 185.0, 0, 0, 0,
    246.94, 0, 0, 0, 185.0, 0, 0, 0,
    196.0, 0, 0, 0, 220.0, 0, 0, 0,
  ];

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusicLoop();
      this.stopVoiceLines();
    } else if (this.musicEnabled) {
      this.startMusic();
    }
  }

  public stopVoiceLines() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech synthesis cancellation restrictions
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled && !this.muted) {
      this.startMusic();
    } else {
      this.stopMusicLoop();
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public startMusic() {
    if (this.muted || !this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.bgmTimer !== null) return;

    const tick = () => {
      if (this.muted || !this.musicEnabled) {
        this.stopMusicLoop();
        return;
      }
      this.playYourNameStep();
      this.bgmStep = (this.bgmStep + 1) % this.yourNameMelody.length;
    };

    tick();
    this.bgmTimer = window.setInterval(tick, 240);
  }

  public stopMusicLoop() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private playPianoNote(
    ctx: AudioContext,
    freq: number,
    duration: number,
    peakGain: number,
    withSparkle = false
  ) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(withSparkle ? 3200 : 1900, now);
    filter.frequency.exponentialRampToValueAtTime(680, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + duration);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.linearRampToValueAtTime(peakGain * (withSparkle ? 0.34 : 0.16), now + 0.012);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0005, now + duration * 0.55);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.03);
    overtone.stop(now + duration + 0.03);
  }

  private playYourNameStep() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const step = this.bgmStep % this.yourNameMelody.length;
    const mel = this.yourNameMelody[step];
    const harm = this.yourNameHarmony[step];
    const bass = this.yourNameBass[step];

    if (mel > 0) {
      this.playPianoNote(ctx, mel, 0.56, 0.072, true);
    }

    if (harm > 0) {
      this.playPianoNote(ctx, harm, 0.72, 0.045, false);
    }

    if (bass > 0) {
      const now = ctx.currentTime;
      const pad = ctx.createOscillator();
      const padGain = ctx.createGain();
      pad.type = 'sine';
      pad.frequency.setValueAtTime(bass, now);
      padGain.gain.setValueAtTime(0.0001, now);
      padGain.gain.linearRampToValueAtTime(0.068, now + 0.06);
      padGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.05);
      pad.connect(padGain);
      padGain.connect(ctx.destination);
      pad.start(now);
      pad.stop(now + 1.08);
    }
  }

  private playNoise(
    duration: number,
    filterFreq: number,
    volume: number,
    type: BiquadFilterType = 'bandpass'
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleRate = ctx.sampleRate;
    const frameCount = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (frameCount * 0.35));
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  public playWhoosh(heavy = false) {
    this.playNoise(heavy ? 0.16 : 0.09, heavy ? 520 : 980, heavy ? 0.2 : 0.12, 'bandpass');
  }

  /** Anime flash-step / Shunpo dash burst */
  public playDashStep() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const zip = ctx.createOscillator();
    const zipGain = ctx.createGain();
    zip.type = 'triangle';
    zip.frequency.setValueAtTime(680, now);
    zip.frequency.exponentialRampToValueAtTime(140, now + 0.12);
    zipGain.gain.setValueAtTime(0.001, now);
    zipGain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    zipGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    zip.connect(zipGain);
    zipGain.connect(ctx.destination);
    zip.start(now);
    zip.stop(now + 0.14);

    this.playNoise(0.11, 2200, 0.18, 'highpass');
  }

  /** Springy martial arts jump takeoff */
  public playJump() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.13);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);

    this.playNoise(0.09, 1350, 0.11, 'bandpass');
  }

  /** Ground landing thud or heavy knockdown slam */
  public playLand(heavySlam = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(heavySlam ? 135 : 95, now);
    thud.frequency.exponentialRampToValueAtTime(heavySlam ? 28 : 42, now + (heavySlam ? 0.24 : 0.09));
    thudGain.gain.setValueAtTime(0.001, now);
    thudGain.gain.linearRampToValueAtTime(heavySlam ? 0.34 : 0.13, now + 0.008);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + (heavySlam ? 0.26 : 0.1));
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + (heavySlam ? 0.27 : 0.11));

    this.playNoise(
      heavySlam ? 0.2 : 0.06,
      heavySlam ? 420 : 620,
      heavySlam ? 0.24 : 0.09,
      'lowpass'
    );
  }

  /** Radiant anime ki chime when Super Meter hits 100% */
  public playMaxPowerReady() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [587.33, 880.0, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + idx * 0.045 + 0.26);
      gain.gain.setValueAtTime(0.0005, now + idx * 0.045);
      gain.gain.linearRampToValueAtTime(0.11, now + idx * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + idx * 0.045 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.3);
    });

    this.playNoise(0.18, 2100, 0.11, 'bandpass');
  }

  /** Golden Super Saiyan / Low-HP Awakening aura burst (<30% HP) */
  public playAwakeningSurge(fighterId: FighterId) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const isSaiyan = fighterId === 'goku' || fighterId === 'vegeta' || fighterId === 'gohan' || fighterId === 'trunks';

    // Deep aura ignition boom
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(145, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.42);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.32, now + 0.025);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.46);

    // Rising energy transformation flare
    const flare = ctx.createOscillator();
    const flareFilter = ctx.createBiquadFilter();
    const flareGain = ctx.createGain();
    flare.type = 'sawtooth';
    flare.frequency.setValueAtTime(isSaiyan ? 196 : 164.81, now);
    flare.frequency.exponentialRampToValueAtTime(isSaiyan ? 784 : 622.25, now + 0.36);
    flareFilter.type = 'bandpass';
    flareFilter.frequency.setValueAtTime(1450, now);
    flareGain.gain.setValueAtTime(0.001, now);
    flareGain.gain.linearRampToValueAtTime(0.14, now + 0.04);
    flareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    flare.connect(flareFilter);
    flareFilter.connect(flareGain);
    flareGain.connect(ctx.destination);
    flare.start(now);
    flare.stop(now + 0.5);

    // Sparkling electric aura crackle + harmonic chord
    this.playNoise(0.36, 2800, 0.2, 'highpass');
    [523.25, 783.99, 1046.5].forEach((freq, idx) => {
      const bell = ctx.createOscillator();
      const bellGain = ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq, now + 0.08 + idx * 0.04);
      bellGain.gain.setValueAtTime(0.0005, now + 0.08 + idx * 0.04);
      bellGain.gain.linearRampToValueAtTime(0.075, now + 0.1 + idx * 0.04);
      bellGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.42 + idx * 0.04);
      bell.connect(bellGain);
      bellGain.connect(ctx.destination);
      bell.start(now + 0.08 + idx * 0.04);
      bell.stop(now + 0.46 + idx * 0.04);
    });
  }

  /** Distinct launch sound when ki orbs, crescent slashes, beams, or supernovas fire */
  public playProjectileLaunch(
    kind: 'orb' | 'slash' | 'beam' | 'supernova' | 'kamui',
    isRage = false
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'kamui') {
      this.playKamuiWarp(isRage);
      return;
    }

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (kind === 'slash') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(isRage ? 920 : 760, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + (isRage ? 0.28 : 0.17));
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(520, now);
      this.playNoise(isRage ? 0.24 : 0.14, 2400, isRage ? 0.22 : 0.14, 'highpass');
    } else if (kind === 'beam') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(1120, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.34);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2600, now);
      this.playNoise(0.28, 1300, 0.2, 'bandpass');
    } else if (kind === 'supernova') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.38);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);
      this.playNoise(0.32, 720, 0.22, 'lowpass');
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.15);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now);
      this.playNoise(0.11, 1500, 0.13, 'bandpass');
    }

    const dur = isRage ? 0.36 : 0.19;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isRage ? 0.22 : 0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /** Space-time Kamui vortex distortion sound for Obito Uchiha */
  public playKamuiWarp(heavy = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = heavy ? 0.55 : 0.34;

    const osc = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavy ? 540 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(heavy ? 75 : 130, now + dur);

    mod.type = 'triangle';
    mod.frequency.setValueAtTime(22, now);
    modGain.gain.setValueAtTime(heavy ? 95 : 55, now);

    mod.connect(modGain);
    modGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(heavy ? 0.22 : 0.15, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    mod.start(now);
    osc.stop(now + dur + 0.03);
    mod.stop(now + dur + 0.03);

    this.playNoise(dur * 0.8, heavy ? 1200 : 1600, heavy ? 0.18 : 0.12, 'bandpass');
  }

  /** Martial arts attack shout / strike effort ("HAA!" / "YAH!") */
  public playAttackEffort(heavy = false, pitchOffset = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = heavy ? 0.17 : 0.1;

    const osc = ctx.createOscillator();
    const formant = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    const baseFreq = (heavy ? 185 : 225) + pitchOffset;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, now + dur * 0.4);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, now + dur);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(heavy ? 1050 : 1280, now);
    formant.Q.setValueAtTime(3.2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(heavy ? 0.16 : 0.1, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(formant);
    formant.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /** Pain / hit-reaction grunt when taking damage ("UGH!" / "GAH!") */
  public playHurtGrunt(heavy = false, isKO = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = isKO ? 0.42 : heavy ? 0.24 : 0.14;

    const osc = ctx.createOscillator();
    const formant = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    const startFreq = isKO ? 210 : heavy ? 195 : 175;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(isKO ? 72 : heavy ? 96 : 115, now + dur);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(isKO ? 620 : 760, now);
    formant.frequency.exponentialRampToValueAtTime(420, now + dur);
    formant.Q.setValueAtTime(2.6, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isKO ? 0.28 : heavy ? 0.22 : 0.14, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(formant);
    formant.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  public playHit(heavy: boolean, blocked: boolean) {
    this.playDynamicImpact({
      kind: blocked ? 'block' : 'hit',
      attackType: heavy ? 'kick' : 'jab1',
      attackerId: 'goku',
      defenderId: 'madara',
      damage: heavy ? 94 : 56,
      comboCount: 1,
      isHeavy: heavy,
      isLauncher: false,
      isBlocked: blocked,
      isKO: false,
      intensity: heavy ? 0.6 : 0.25,
      tier: heavy ? 'heavy' : 'light',
    });
  }

  /**
   * Dynamic Impact Audio System:
   * Synthesizes distinct impact, guard-deflect, combo-escalating hit, melee clash,
   * and projectile clash sounds scaled by attack intensity, combo count, and fighter style.
   */
  public playDynamicImpact(impact: DynamicImpactPayload) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clampedIntensity = Math.max(0.15, Math.min(1.4, impact.intensity));

    const playOsc = (
      type: OscillatorType,
      freqStart: number,
      freqEnd: number,
      delay: number,
      dur: number,
      peakGain: number,
      filterType?: BiquadFilterType,
      filterFreq?: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(24, freqStart), now + delay);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + delay + dur);
      }

      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(peakGain, now + delay + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);

      if (filterType && filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(filterFreq, now + delay);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.025);
    };

    // 1. MELEE WEAPON / FIST CLASH (Simultaneous opposing strikes colliding)
    if (impact.kind === 'melee_clash') {
      const clashPitch = 1380 + clampedIntensity * 380;
      playOsc('triangle', clashPitch, clashPitch * 1.16, 0, 0.22, 0.16);
      playOsc('sine', clashPitch * 1.49, clashPitch * 1.38, 0.008, 0.28, 0.14);
      playOsc('sine', clashPitch * 2.12, clashPitch * 1.95, 0.014, 0.2, 0.08);
      playOsc('sine', 210 + clampedIntensity * 50, 44, 0, 0.18, 0.34);
      this.playNoise(0.16, 2600, 0.26, 'highpass');
      this.playNoise(0.12, 1350, 0.22, 'bandpass');
      return;
    }

    // 2. PROJECTILE / ENERGY BEAM CLASH
    if (impact.kind === 'projectile_clash') {
      const isUltimate = impact.tier === 'ultimate';
      playOsc(
        'sawtooth',
        isUltimate ? 520 : 680,
        isUltimate ? 1680 : 1240,
        0,
        0.11,
        isUltimate ? 0.16 : 0.12,
        'bandpass',
        1800
      );
      playOsc(
        'sawtooth',
        isUltimate ? 1420 : 1120,
        95,
        0.06,
        isUltimate ? 0.36 : 0.24,
        isUltimate ? 0.16 : 0.11,
        'lowpass',
        2100
      );
      playOsc('sine', isUltimate ? 175 : 145, 28, 0, isUltimate ? 0.34 : 0.22, isUltimate ? 0.44 : 0.32);
      if (isUltimate) {
        playOsc('triangle', 1560, 2340, 0.02, 0.25, 0.12);
      }
      this.playNoise(isUltimate ? 0.3 : 0.2, 1950, isUltimate ? 0.3 : 0.22, 'bandpass');
      return;
    }

    // 3. BLOCKED / GUARDED DEFLECT (Scales with incoming attack intensity)
    if (impact.kind === 'block' || impact.isBlocked) {
      const deflectStart = 580 + clampedIntensity * 340;
      playOsc('triangle', deflectStart, 180 + clampedIntensity * 60, 0, 0.09 + clampedIntensity * 0.05, 0.2 + clampedIntensity * 0.1);
      if (clampedIntensity >= 0.55) {
        // Heavy guard shock ring + shield thump
        playOsc('sine', 1320, 880, 0.01, 0.14, 0.09);
        playOsc('sine', 135, 48, 0, 0.12, 0.18 + clampedIntensity * 0.12);
      }
      this.playNoise(0.06 + clampedIntensity * 0.04, 2100 + clampedIntensity * 500, 0.13 + clampedIntensity * 0.09, 'highpass');
      return;
    }

    // 4. UNBLOCKED CLEAN HIT (Scaled by attack type, damage intensity, combo streak, and fighter style)
    const comboBoost = Math.min(1, Math.max(0, impact.comboCount - 1) / 10);
    const bodyStartFreq = 138 + clampedIntensity * 68 + comboBoost * 28;
    const bodyEndFreq = impact.isKO || impact.tier === 'ultimate' ? 24 : impact.isHeavy ? 32 : 42;
    const bodyDuration = 0.11 + clampedIntensity * 0.12 + (impact.isKO ? 0.14 : 0);
    const bodyGain = Math.min(0.56, 0.28 + clampedIntensity * 0.22);

    // Core martial body thud
    playOsc('sine', bodyStartFreq, bodyEndFreq, 0, bodyDuration, bodyGain);

    // Crisp martial slap / kinetic crack
    const crackFreq =
      impact.tier === 'ultimate'
        ? 820
        : impact.tier === 'critical'
        ? 1050
        : impact.isHeavy
        ? 1240
        : 1780;
    const crackVol = Math.min(0.42, 0.18 + clampedIntensity * 0.18);
    this.playNoise(0.075 + clampedIntensity * 0.085, crackFreq, crackVol, 'bandpass');

    // Archetype signature transient (sword blade ring vs electric/ki crackle)
    if (BLADE_FIGHTERS.has(impact.attackerId)) {
      const ringBase = impact.isHeavy ? 1860 : 2180;
      playOsc('sine', ringBase, ringBase * 1.24, 0.006, 0.11 + clampedIntensity * 0.09, 0.055 + clampedIntensity * 0.05);
    } else if (ELECTRIC_FIGHTERS.has(impact.attackerId)) {
      this.playNoise(0.08 + clampedIntensity * 0.06, 3100, 0.09 + clampedIntensity * 0.08, 'highpass');
    }

    // Combo Escalation Harmonics (builds anime momentum as consecutive hits land)
    if (impact.comboCount >= 2) {
      const scaleIdx = Math.min(COMBO_CLASH_SCALE.length - 1, impact.comboCount - 2);
      const clashTone = COMBO_CLASH_SCALE[scaleIdx];
      playOsc(
        'triangle',
        clashTone,
        clashTone * 1.04,
        0.012,
        0.12 + comboBoost * 0.12,
        0.06 + comboBoost * 0.065
      );
    }

    // Tiered Anime Clash Layers for Heavy, Launcher, High-Combo (5+, 8+, 12+), Ultimate, or KO
    if (impact.comboCount >= 5 || impact.isLauncher || impact.tier === 'critical' || impact.tier === 'ultimate' || impact.isKO) {
      const shimmerFreq = impact.isLauncher ? 1320 : 980 + Math.min(800, impact.comboCount * 55);
      playOsc('sine', shimmerFreq, shimmerFreq * 1.28, 0.015, 0.19, 0.075 + comboBoost * 0.05);
    }

    if (impact.comboCount >= 8 || impact.tier === 'critical' || impact.tier === 'ultimate' || impact.isKO) {
      // Overdrive anime clash sweep + crisp high-frequency burst
      playOsc(
        'sawtooth',
        impact.tier === 'ultimate' ? 420 : 320,
        impact.tier === 'ultimate' ? 1120 : 780,
        0.01,
        0.18,
        0.085,
        'bandpass',
        1600
      );
      this.playNoise(0.16, 2500, 0.18, 'highpass');
    }

    if (impact.tier === 'ultimate' || impact.isKO || impact.comboCount >= 12) {
      // Seismic finisher boom + triumphant clash chord
      playOsc('sine', 115, 22, 0.02, 0.36, 0.32);
      playOsc('triangle', 659.25, 987.77, 0.02, 0.26, 0.08);
    }
  }

  public playSpecial() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.28);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  public playRageArt() {
    this.playSpecialCinematic('beam_wave');
  }

  public playSpecialCinematic(
    style: SpecialCinematicStyle,
    incantation?: string,
    voicePitch = 1.0,
    voiceRate = 1.04
  ) {
    const ctx = this.ensureContext();
    if (ctx) {
      const now = ctx.currentTime;

      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(style === 'time_stop' ? 165 : 140, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.65);
      subGain.gain.setValueAtTime(0.45, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.74);

      const lead = ctx.createOscillator();
      const leadGain = ctx.createGain();
      lead.type = style === 'domain_void' || style === 'beelzebuth' ? 'triangle' : 'sawtooth';

      if (style === 'time_stop') {
        // Iconic Za Warudo bass-drop + metallic clock chime
        lead.frequency.setValueAtTime(980, now);
        lead.frequency.exponentialRampToValueAtTime(110, now + 0.55);
      } else if (style === 'slash_storm' || style === 'black_crescent' || style === 'venuzdonoa') {
        // Razor domain blade sweep
        lead.frequency.setValueAtTime(330, now);
        lead.frequency.exponentialRampToValueAtTime(1320, now + 0.18);
        lead.frequency.exponentialRampToValueAtTime(220, now + 0.68);
      } else {
        lead.frequency.setValueAtTime(220, now);
        lead.frequency.exponentialRampToValueAtTime(880, now + 0.34);
        lead.frequency.exponentialRampToValueAtTime(440, now + 0.76);
      }

      leadGain.gain.setValueAtTime(0.16, now);
      leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
      lead.connect(leadGain);
      leadGain.connect(ctx.destination);
      lead.start(now);
      lead.stop(now + 0.8);

      this.playNoise(0.48, style === 'slash_storm' ? 1950 : 780, 0.22, 'bandpass');
    }

    if (incantation && typeof window !== 'undefined' && 'speechSynthesis' in window && !this.muted) {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utterance = new SpeechSynthesisUtterance(incantation);
        utterance.pitch = Math.max(0.55, Math.min(1.55, voicePitch));
        utterance.rate = Math.max(0.85, Math.min(1.3, voiceRate));
        utterance.volume = 0.9;
        const voices = synth.getVoices();
        const preferred = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
        if (preferred) {
          utterance.voice = preferred;
        }
        synth.speak(utterance);
      } catch {
        // Ignore browser speech synthesis restrictions
      }
    }
  }

  public playRoundCall(roundNum: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const drum = ctx.createOscillator();
    const drumGain = ctx.createGain();
    drum.type = 'sine';
    drum.frequency.setValueAtTime(roundNum === 3 ? 98 : 115, now);
    drum.frequency.exponentialRampToValueAtTime(42, now + 0.35);
    drumGain.gain.setValueAtTime(0.34, now);
    drumGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    drum.connect(drumGain);
    drumGain.connect(ctx.destination);
    drum.start(now);
    drum.stop(now + 0.4);

    const gong = ctx.createOscillator();
    const gongGain = ctx.createGain();
    gong.type = 'triangle';
    gong.frequency.setValueAtTime(roundNum === 3 ? 311 : 392, now + 0.06);
    gongGain.gain.setValueAtTime(0.14, now + 0.06);
    gongGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    gong.connect(gongGain);
    gongGain.connect(ctx.destination);
    gong.start(now + 0.06);
    gong.stop(now + 0.68);
  }

  public playKO() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bass = ctx.createOscillator();
    const gain = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(160, now);
    bass.frequency.exponentialRampToValueAtTime(28, now + 0.65);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    bass.connect(gain);
    gain.connect(ctx.destination);
    bass.start(now);
    bass.stop(now + 0.72);

    this.playNoise(0.32, 600, 0.25, 'lowpass');
  }

  public playStageHazard(kind: StageHazardKind, phase: 'warning' | 'active') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (phase === 'warning') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.11);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);
      return;
    }

    if (kind === 'electric') {
      // High-voltage electric current crackle + plasma buzz
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1420, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.28);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.31);
      this.playNoise(0.24, 2900, 0.22, 'highpass');
    } else if (kind === 'debris') {
      // Heavy falling rockfall / meteor rumble
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.36);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
      this.playNoise(0.28, 520, 0.24, 'lowpass');
    } else if (kind === 'steam_vent') {
      // Pressurized steam hiss
      this.playNoise(0.42, 1650, 0.22, 'bandpass');
    } else if (kind === 'shadow_spikes') {
      // Crystalline abyssal spike eruption
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(780, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.24);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
      this.playNoise(0.18, 2200, 0.18, 'highpass');
    } else if (kind === 'sparring_trap') {
      // Spring-loaded wooden dojo trap snap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    } else {
      // Tournament ki eruption
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.18);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      this.playNoise(0.22, 1200, 0.18, 'bandpass');
    }
  }

  public playMenuClick(confirm = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(confirm ? 520 : 380, now);
    if (confirm) {
      osc.frequency.setValueAtTime(780, now + 0.05);
    }
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (confirm ? 0.16 : 0.07));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (confirm ? 0.17 : 0.08));
  }

  /** Plays a bespoke procedural victory sound signature tailored to the winning fighter */
  public playCharacterVictory(fighterId: FighterId, isMatchVictory = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const volScale = isMatchVictory ? 1.15 : 0.9;

    const playTone = (
      type: OscillatorType,
      startFreq: number,
      endFreq: number,
      delay: number,
      dur: number,
      vol: number,
      filterFreq?: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now + delay);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + delay + dur);
      }

      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(vol * volScale, now + delay + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);

      if (filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, now + delay);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.03);
    };

    switch (fighterId) {
      case 'goku': {
        // Super Saiyan golden aura power-up swell + heroic brass fanfare
        playTone('sawtooth', 146.83, 587.33, 0, 0.55, 0.14, 1800);
        this.playNoise(0.5, 1100, 0.16 * volScale, 'bandpass');
        [293.66, 369.99, 440, 587.33].forEach((freq, i) => {
          playTone('triangle', freq, freq, 0.24 + i * 0.09, 0.65, 0.13);
        });
        break;
      }
      case 'gojo': {
        // Limitless Infinity crystalline harmonic chime + Hollow Purple pulse
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
          playTone('sine', freq, freq * 1.01, i * 0.07, 0.85, 0.11);
        });
        playTone('triangle', 130.81, 65.41, 0.12, 0.75, 0.18, 520);
        break;
      }
      case 'yuji': {
        // Black Flash electric crackle + heavy martial victory sting
        this.playNoise(0.22, 2400, 0.22 * volScale, 'highpass');
        playTone('sine', 180, 42, 0.04, 0.28, 0.3);
        playTone('sawtooth', 220, 440, 0.14, 0.2, 0.12, 1600);
        playTone('triangle', 329.63, 329.63, 0.22, 0.4, 0.13);
        playTone('triangle', 440, 440, 0.34, 0.55, 0.15);
        break;
      }
      case 'zoro': {
        // Santoryu triple katana metallic ring + swirling wind slash
        [0, 0.13, 0.26].forEach((d, idx) => {
          const base = 1580 + idx * 240;
          playTone('sine', base, base * 1.25, d, 0.32, 0.11);
          playTone('triangle', base * 0.5, base * 0.52, d, 0.28, 0.08);
        });
        this.playNoise(0.42, 920, 0.18 * volScale, 'bandpass');
        break;
      }
      case 'naruto': {
        // Spinning Rasengan turbine swirl + triumphant shinobi chord
        playTone('sine', 340, 880, 0, 0.42, 0.14);
        playTone('triangle', 348, 895, 0.02, 0.42, 0.1);
        this.playNoise(0.35, 1600, 0.14 * volScale, 'bandpass');
        [392.0, 493.88, 587.33, 783.99].forEach((freq, i) => {
          playTone('triangle', freq, freq, 0.28 + i * 0.08, 0.55, 0.12);
        });
        break;
      }
      case 'tanjiro': {
        // Hinokami Kagura water-to-fire wave + bright Nichirin ring
        this.playNoise(0.45, 760, 0.17 * volScale, 'bandpass');
        playTone('sine', 440, 880, 0.05, 0.38, 0.11);
        playTone('triangle', 587.33, 587.33, 0.22, 0.72, 0.13);
        playTone('sine', 1174.66, 1174.66, 0.25, 0.65, 0.09);
        break;
      }
      case 'jinwoo': {
        // Shadow Monarch "ARISE" deep sub-bass command + electric violet shimmer
        playTone('sawtooth', 92, 48, 0, 0.85, 0.2, 340);
        playTone('sine', 110, 55, 0.02, 0.9, 0.28);
        [440, 523.25, 659.25, 880].forEach((freq, i) => {
          playTone('sine', freq, freq * 1.03, 0.22 + i * 0.08, 0.6, 0.09);
        });
        this.playNoise(0.4, 520, 0.14 * volScale, 'lowpass');
        break;
      }
      case 'madara':
      case 'itachi':
      case 'shisui': {
        // Uchiha Sharingan pulse + spectral Susanoo war gong
        const gongPitch = fighterId === 'madara' ? 146.83 : fighterId === 'itachi' ? 185.0 : 220.0;
        playTone('sine', gongPitch, gongPitch * 0.55, 0, 0.95, 0.26);
        playTone('triangle', gongPitch * 2.5, gongPitch * 2.45, 0.04, 0.8, 0.13);
        // Mangekyo eye shimmer
        playTone('sine', 987.77, 739.99, 0.18, 0.45, 0.1);
        playTone('sawtooth', gongPitch * 1.5, gongPitch * 1.5, 0.26, 0.62, 0.09, 900);
        this.playNoise(0.32, 850, 0.15 * volScale, 'bandpass');
        break;
      }
      case 'obito': {
        // Space-time Kamui spiral suction + deep Uchiha dimension gong
        this.playKamuiWarp(true);
        playTone('sine', 164.81, 82.41, 0.08, 0.95, 0.24);
        playTone('triangle', 493.88, 329.63, 0.22, 0.65, 0.12);
        break;
      }
      case 'sasuke': {
        // Crackling Chidori lightning chirp + violet Susanoo Uchiha chord
        this.playNoise(0.32, 2600, 0.22 * volScale, 'highpass');
        playTone('sawtooth', 780, 1480, 0, 0.22, 0.12, 2400);
        playTone('sine', 130.81, 65.41, 0.1, 0.85, 0.24);
        playTone('triangle', 392.0, 587.33, 0.24, 0.55, 0.12);
        break;
      }
      case 'anos': {
        // Demon King of Tyranny abyssal Venuzdonoa gong + dark destruction pulse
        playTone('sawtooth', 82.41, 41.2, 0, 0.95, 0.22, 420);
        playTone('sine', 110, 55, 0.04, 0.9, 0.28);
        [220.0, 261.63, 329.63, 440.0].forEach((freq, i) => {
          playTone('triangle', freq, freq * 0.99, 0.18 + i * 0.08, 0.65, 0.11);
        });
        this.playNoise(0.35, 920, 0.16 * volScale, 'bandpass');
        break;
      }
      case 'rimuru': {
        // Tempest Demon Lord crystalline slime chime + Beelzebuth bass swell
        [587.33, 739.99, 880.0, 1174.66].forEach((freq, i) => {
          playTone('sine', freq, freq * 1.02, i * 0.075, 0.72, 0.11);
        });
        playTone('triangle', 146.83, 73.42, 0.12, 0.75, 0.19);
        this.playNoise(0.28, 1350, 0.13 * volScale, 'bandpass');
        break;
      }
      case 'ichigo': {
        // Tensa Zangetsu Bankai blade unsheathe + Getsuga Tenshou crescent surge
        [0, 0.12].forEach((d, idx) => {
          playTone('sine', 1480 + idx * 320, 2200, d, 0.26, 0.12);
        });
        playTone('sawtooth', 196.0, 98.0, 0.08, 0.65, 0.16, 1200);
        this.playNoise(0.38, 1500, 0.22 * volScale, 'bandpass');
        break;
      }
      case 'muzan': {
        // Demon King sinister cello drone + crimson whip crack
        this.playNoise(0.12, 2600, 0.22 * volScale, 'highpass');
        playTone('sawtooth', 110, 98, 0.06, 0.85, 0.16, 480);
        playTone('sawtooth', 164.81, 155.56, 0.16, 0.78, 0.12, 620);
        break;
      }
      case 'sukuna': {
        // Malevolent Shrine temple bell + twin Dismantle slash harmonics
        playTone('triangle', 233.08, 228, 0, 0.9, 0.2);
        playTone('sine', 466.16, 456, 0.02, 0.82, 0.12);
        [0.18, 0.3].forEach((d) => {
          this.playNoise(0.11, 2200, 0.2 * volScale, 'bandpass');
          playTone('sawtooth', 620, 180, d, 0.14, 0.12, 1800);
        });
        break;
      }
      case 'frieza': {
        // Galactic Emperor energy hum + Death Beam ping + dark imperial chord
        playTone('sine', 1320, 660, 0, 0.24, 0.13);
        playTone('sawtooth', 155.56, 155.56, 0.12, 0.75, 0.13, 950);
        playTone('triangle', 233.08, 233.08, 0.22, 0.68, 0.12);
        playTone('sine', 311.13, 311.13, 0.3, 0.65, 0.11);
        break;
      }
      case 'beru': {
        // Ant King predator screech + Shadow Swarm sub-bass impact
        playTone('sawtooth', 980, 1760, 0, 0.2, 0.11, 2400);
        playTone('sawtooth', 1680, 640, 0.2, 0.28, 0.12, 2000);
        playTone('sine', 130, 40, 0.08, 0.55, 0.26);
        this.playNoise(0.3, 1800, 0.16 * volScale, 'bandpass');
        break;
      }
      case 'jotaro': {
        // Star Platinum rapid ORA barrage bursts + heroic Stardust brass chord
        [0, 0.08, 0.16, 0.24].forEach((d) => {
          playTone('sine', 190, 58, d, 0.09, 0.22);
          this.playNoise(0.06, 1500, 0.14 * volScale, 'bandpass');
        });
        [293.66, 349.23, 440.0, 587.33].forEach((freq, i) => {
          playTone('sawtooth', freq, freq, 0.3 + i * 0.07, 0.58, 0.09, 1400);
        });
        break;
      }
      case 'giorno': {
        // Golden Wind piano-style triumphant riff homage
        const riff = [493.88, 587.33, 659.25, 739.99, 987.77, 880.0, 739.99];
        riff.forEach((freq, i) => {
          playTone('triangle', freq, freq, i * 0.085, 0.42, 0.13);
        });
        break;
      }
      case 'dio': {
        // Iconic Za Warudo bass time-stop deceleration sweep + ominous ticking
        playTone('sawtooth', 420, 42, 0, 0.68, 0.2, 900);
        playTone('sine', 240, 28, 0.02, 0.78, 0.3);
        [0.42, 0.62, 0.82].forEach((d) => {
          playTone('triangle', 1200, 900, d, 0.05, 0.11);
        });
        break;
      }
      case 'kira': {
        // Killer Queen thumb-detonator click + explosive Bites the Dust boom
        playTone('triangle', 1950, 1400, 0, 0.045, 0.16);
        playTone('sine', 165, 28, 0.18, 0.65, 0.34);
        this.playNoise(0.45, 620, 0.26 * volScale, 'lowpass');
        break;
      }
      case 'levi':
      case 'bradley': {
        // Rapid ODM dual-blade / Wrath dual-saber metallic whirlwind
        [0, 0.09, 0.18, 0.28].forEach((d, idx) => {
          playTone('sine', 1680 + idx * 180, 2100 + idx * 140, d, 0.22, 0.1);
        });
        this.playNoise(0.38, 1200, 0.18 * volScale, 'bandpass');
        break;
      }
      case 'edward': {
        // Alchemy clap + shimmering cyan transmutation surge
        this.playNoise(0.08, 2200, 0.24 * volScale, 'highpass');
        [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          playTone('sine', freq, freq * 1.02, 0.1 + i * 0.06, 0.55, 0.11);
        });
        break;
      }
      case 'luffy': {
        // Gear 5 Drums of Liberation rhythmic taiko heartbeat + joyous horn
        [0, 0.16, 0.28, 0.44].forEach((d, idx) => {
          playTone('sine', idx % 2 === 0 ? 150 : 120, 46, d, 0.16, 0.28);
        });
        [329.63, 440, 523.25, 659.25].forEach((freq, i) => {
          playTone('triangle', freq, freq, 0.26 + i * 0.08, 0.55, 0.12);
        });
        break;
      }
      case 'killua':
      case 'deku': {
        // Godspeed / One For All crackling lightning surge + heroic impact
        this.playNoise(0.28, 2600, 0.2 * volScale, 'highpass');
        playTone('sawtooth', 320, 960, 0.04, 0.3, 0.11, 2000);
        playTone('sine', 170, 48, 0.18, 0.35, 0.26);
        playTone('triangle', 587.33, 880, 0.28, 0.48, 0.12);
        break;
      }
      case 'eren': {
        // Attack Titan lightning transformation roar + thunderous sub-bass
        this.playNoise(0.45, 900, 0.24 * volScale, 'bandpass');
        playTone('sawtooth', 120, 46, 0, 0.85, 0.24, 520);
        playTone('sine', 95, 32, 0.05, 0.9, 0.32);
        break;
      }
      case 'light': {
        // Death Note gothic choir chord + sharp pen scratch
        this.playNoise(0.14, 3000, 0.14 * volScale, 'highpass');
        [220.0, 261.63, 329.63, 415.3].forEach((freq, i) => {
          playTone('sawtooth', freq, freq, 0.12 + i * 0.07, 0.85, 0.09, 780);
        });
        break;
      }
      case 'hisoka': {
        // Razor playing card flicks + playful eerie carnival chime
        [0, 0.1, 0.2].forEach((d) => this.playNoise(0.07, 2400, 0.16 * volScale, 'bandpass'));
        [523.25, 622.25, 739.99, 622.25].forEach((freq, i) => {
          playTone('triangle', freq, freq, 0.18 + i * 0.09, 0.36, 0.11);
        });
        break;
      }
      case 'shigaraki': {
        // Crumbling Decay static rumble + dark bass drop
        this.playNoise(0.55, 740, 0.22 * volScale, 'lowpass');
        playTone('sawtooth', 138.59, 55, 0.05, 0.8, 0.2, 460);
        break;
      }
      case 'vegeta': {
        // Royal Saiyan Blue aura power-up + fierce Final Flash brass surge
        playTone('sawtooth', 164.81, 659.25, 0, 0.5, 0.14, 1950);
        this.playNoise(0.45, 1300, 0.17 * volScale, 'bandpass');
        [329.63, 415.3, 493.88, 659.25].forEach((freq, i) => {
          playTone('triangle', freq, freq, 0.2 + i * 0.085, 0.6, 0.13);
        });
        break;
      }
      case 'whis': {
        // Celestial Angel staff tap + sparkling harp-like harmonic chime
        playTone('sine', 1567.98, 2093.0, 0, 0.24, 0.13);
        [523.25, 659.25, 783.99, 987.77, 1318.51].forEach((freq, i) => {
          playTone('sine', freq, freq * 1.01, 0.08 + i * 0.075, 0.72, 0.11);
        });
        break;
      }
      case 'beerus': {
        // God of Destruction deep Hakai bass resonance + ominous cosmic shimmer
        playTone('sine', 110, 38, 0, 0.95, 0.3);
        playTone('sawtooth', 146.83, 138.59, 0.08, 0.82, 0.14, 620);
        playTone('sine', 880, 440, 0.22, 0.45, 0.11);
        this.playNoise(0.42, 700, 0.18 * volScale, 'bandpass');
        break;
      }
      case 'zeno': {
        // Omni-King playful celestial bell chime + reality-erase shimmer
        [783.99, 987.77, 1174.66, 1567.98].forEach((freq, i) => {
          playTone('triangle', freq, freq, i * 0.075, 0.42, 0.12);
        });
        playTone('sine', 220, 880, 0.28, 0.45, 0.14);
        break;
      }
      case 'jiraiya': {
        // Kabuki wooden clack + blazing Toad Flame surge & heroic shamisen cadence
        this.playNoise(0.08, 2200, 0.18 * volScale, 'bandpass');
        this.playNoise(0.32, 950, 0.14 * volScale, 'lowpass');
        [293.66, 392.0, 440.0, 587.33].forEach((freq, i) => {
          playTone('triangle', freq, freq, 0.1 + i * 0.085, 0.45, 0.13);
        });
        break;
      }
      case 'pain': {
        // Ominous Six Paths choir organ + deep Shinra Tensei gravity sub-drop
        playTone('sine', 130, 36, 0, 0.95, 0.32);
        [196.0, 233.08, 293.66, 392.0].forEach((freq, i) => {
          playTone('sawtooth', freq, freq, 0.08 + i * 0.08, 0.85, 0.1, 720);
        });
        this.playNoise(0.45, 620, 0.16 * volScale, 'lowpass');
        break;
      }
    }

    // Extra triumphant cadence chord on full 3-round Match Victory
    if (isMatchVictory) {
      const fanfare = [523.25, 659.25, 783.99, 1046.5];
      fanfare.forEach((freq, idx) => {
        playTone('triangle', freq, freq, 0.45 + idx * 0.1, 0.72, 0.11);
      });
    }
  }

  public playCharacterTaunt(
    fighterId: FighterId,
    line: string,
    voicePitch = 1.0,
    voiceRate = 1.05
  ) {
    if (this.muted) return;

    const ctx = this.ensureContext();
    if (ctx) {
      const now = ctx.currentTime;
      const playTone = (
        type: OscillatorType,
        freqStart: number,
        freqEnd: number,
        delay: number,
        duration: number,
        gainPeak: number
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freqStart, now + delay);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + delay + duration);

        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.linearRampToValueAtTime(gainPeak, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + duration + 0.02);
      };

      // Snappy character-archetype taunt sting
      if (
        fighterId === 'zoro' ||
        fighterId === 'tanjiro' ||
        fighterId === 'levi' ||
        fighterId === 'bradley' ||
        fighterId === 'ichigo'
      ) {
        // Sharp sword-sheath / blade-tap metallic shimmer
        playTone('sine', 1650, 2240, 0, 0.16, 0.1);
        playTone('triangle', 880, 920, 0.04, 0.22, 0.08);
        this.playNoise(0.09, 2800, 0.14, 'highpass');
      } else if (fighterId === 'jotaro' || fighterId === 'dio' || fighterId === 'giorno' || fighterId === 'kira') {
        // Dramatic Stand pose shimmer & click
        playTone('triangle', 329.63, 493.88, 0, 0.18, 0.12);
        playTone('sine', 987.77, 1318.51, 0.08, 0.22, 0.09);
      } else if (
        fighterId === 'madara' ||
        fighterId === 'itachi' ||
        fighterId === 'shisui' ||
        fighterId === 'sasuke' ||
        fighterId === 'sukuna' ||
        fighterId === 'anos'
      ) {
        // Low ominous gong / smirk resonance
        playTone('sine', 146.83, 98, 0, 0.32, 0.18);
        playTone('triangle', 440, 415.3, 0.05, 0.25, 0.09);
      } else if (fighterId === 'obito') {
        this.playKamuiWarp(false);
      } else if (fighterId === 'jinwoo' || fighterId === 'beru' || fighterId === 'muzan' || fighterId === 'shigaraki') {
        // Dark shadow pulse
        playTone('sawtooth', 120, 62, 0, 0.28, 0.1);
        playTone('sine', 523.25, 659.25, 0.07, 0.24, 0.08);
      } else if (fighterId === 'rimuru') {
        // Bouncy Tempest slime chime
        playTone('sine', 660, 1046.5, 0, 0.18, 0.1);
        playTone('triangle', 880, 1318.5, 0.06, 0.2, 0.08);
      } else {
        // Energetic anime battle shout / knuckle-crack power pop
        this.playNoise(0.07, 1900, 0.16, 'bandpass');
        playTone('triangle', 440, 659.25, 0.02, 0.18, 0.11);
        playTone('sine', 880, 1174.66, 0.08, 0.2, 0.09);
      }
    }

    // Spoken character voice line via Web Speech API
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utterance = new SpeechSynthesisUtterance(line);
        utterance.pitch = Math.max(0.5, Math.min(1.6, voicePitch));
        utterance.rate = Math.max(0.75, Math.min(1.35, voiceRate));
        utterance.volume = 0.88;
        const voices = synth.getVoices();
        const preferred = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
        if (preferred) {
          utterance.voice = preferred;
        }
        synth.speak(utterance);
      } catch {
        // Ignore restricted speech synthesis environments; SFX + visual speech bubble remain active
      }
    }
  }

  public playVictoryDialogueSequence(
    lines: readonly string[],
    voicePitch = 1.0,
    voiceRate = 1.02,
    onStepChange?: (index: number) => void,
    startIndex = 0,
    onComplete?: () => void
  ): () => void {
    let cancelled = false;
    let leadTimer: number | null = null;
    let stepTimer: number | null = null;

    const clearTimers = () => {
      if (leadTimer !== null) {
        window.clearTimeout(leadTimer);
        leadTimer = null;
      }
      if (stepTimer !== null) {
        window.clearTimeout(stepTimer);
        stepTimer = null;
      }
    };

    const cleanup = () => {
      cancelled = true;
      clearTimers();
      this.stopVoiceLines();
    };

    if (lines.length === 0) {
      onComplete?.();
      return cleanup;
    }

    const safeStart = Math.max(0, Math.min(lines.length - 1, startIndex));
    this.stopVoiceLines();

    const speakBeat = (idx: number) => {
      if (cancelled) return;
      if (idx >= lines.length) {
        onComplete?.();
        return;
      }

      onStepChange?.(idx);
      const line = lines[idx];
      const estimatedMs = Math.max(2400, Math.min(5400, 1500 + line.length * 58));

      let advanced = false;
      const advance = (gapMs: number) => {
        if (cancelled || advanced) return;
        advanced = true;
        clearTimers();
        if (idx + 1 < lines.length) {
          stepTimer = window.setTimeout(() => speakBeat(idx + 1), gapMs);
        } else {
          stepTimer = window.setTimeout(() => {
            if (!cancelled) onComplete?.();
          }, 350);
        }
      };

      const canSpeak =
        !this.muted && typeof window !== 'undefined' && 'speechSynthesis' in window;

      if (canSpeak) {
        try {
          const synth = window.speechSynthesis;
          synth.cancel();
          const utterance = new SpeechSynthesisUtterance(line);
          utterance.pitch = Math.max(0.5, Math.min(1.6, voicePitch));
          utterance.rate = Math.max(0.75, Math.min(1.35, voiceRate));
          utterance.volume = 0.92;
          const voices = synth.getVoices();
          const preferred = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
          if (preferred) {
            utterance.voice = preferred;
          }
          utterance.onend = () => advance(360);
          utterance.onerror = () => advance(estimatedMs);
          synth.speak(utterance);
          stepTimer = window.setTimeout(() => advance(320), estimatedMs + 1800);
          return;
        } catch {
          // Fall through to timed visual dialogue progression
        }
      }

      stepTimer = window.setTimeout(() => advance(280), estimatedMs);
    };

    const initialDelay = safeStart === 0 ? 320 : 40;
    leadTimer = window.setTimeout(() => speakBeat(safeStart), initialDelay);

    return cleanup;
  }
}

export const soundEngine = new SoundEngine();

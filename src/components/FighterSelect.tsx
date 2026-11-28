import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Crown,
  Gamepad2,
  Keyboard,
  Layers,
  Music,
  Shield,
  Shuffle,
  Swords,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { BOSS_FIGHT_MADARA_HP, CPU_MADARA_HP } from '../game/engine';
import {
  ConnectedGamepadInfo,
  GamepadAssignment,
  getConnectedGamepads,
  resolveGamepadIndices,
} from '../game/gamepad';
import {
  DIFFICULTY_CONFIGS,
  DifficultyLevel,
  FighterId,
  FighterProfile,
  GameMode,
  getFighterById,
  HERO_FIGHTERS,
  pickCpuRivalForPlayer,
  ROUNDS,
  VILLAIN_FIGHTERS,
} from '../game/roster';
import { STAGE_THEMES, StageSelectionMode } from '../game/stageThemes';
import { FighterPortrait, TeamEmblem } from './FighterPortrait';

interface FighterSelectProps {
  initialP1: FighterId;
  initialP2: FighterId;
  mode: GameMode;
  difficulty: DifficultyLevel;
  stageMode?: StageSelectionMode;
  gamepadAssign: GamepadAssignment;
  p1PlayerName?: string;
  p2PlayerName?: string;
  onChangeP1PlayerName?: (name: string) => void;
  onChangeP2PlayerName?: (name: string) => void;
  muted: boolean;
  musicEnabled: boolean;
  onChangeMode: (mode: GameMode) => void;
  onChangeDifficulty: (level: DifficultyLevel) => void;
  onChangeStageMode?: (stageMode: StageSelectionMode) => void;
  onChangeGamepadAssign: (assign: GamepadAssignment) => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onBack: () => void;
  onStartFight: (
    p1: FighterId,
    p2: FighterId,
    mode: GameMode
  ) => void;
}

type SelectingSlot = 'p1' | 'p2';

export const FighterSelect: React.FC<FighterSelectProps> = ({
  initialP1,
  initialP2,
  mode,
  difficulty,
  stageMode = 'random',
  gamepadAssign,
  p1PlayerName = 'Player 1',
  p2PlayerName = 'Player 2',
  onChangeP1PlayerName,
  onChangeP2PlayerName,
  muted,
  musicEnabled,
  onChangeMode,
  onChangeDifficulty,
  onChangeStageMode,
  onChangeGamepadAssign,
  onToggleMute,
  onToggleMusic,
  onBack,
  onStartFight,
}) => {
  const [p1Id, setP1Id] = useState<FighterId>(initialP1);
  const [p2Id, setP2Id] = useState<FighterId>(mode === 'BOSS_FIGHT' ? 'madara' : initialP2);
  const [selectingSlot, setSelectingSlot] = useState<SelectingSlot>('p1');
  const [gamepads, setGamepads] = useState<ConnectedGamepadInfo[]>(() => getConnectedGamepads());
  const recentCpuPicksRef = React.useRef<FighterId[]>([initialP2]);

  useEffect(() => {
    if (mode === 'BOSS_FIGHT') {
      setP2Id('madara');
      setSelectingSlot('p1');
    }
  }, [mode]);

  useEffect(() => {
    const syncGamepads = () => {
      const next = getConnectedGamepads();
      setGamepads((prev) => {
        if (
          prev.length === next.length &&
          prev.every((g, idx) => g.index === next[idx]?.index && g.label === next[idx]?.label)
        ) {
          return prev;
        }
        return next;
      });
    };

    syncGamepads();
    window.addEventListener('gamepadconnected', syncGamepads);
    window.addEventListener('gamepaddisconnected', syncGamepads);
    const intervalId = window.setInterval(syncGamepads, 500);
    return () => {
      window.removeEventListener('gamepadconnected', syncGamepads);
      window.removeEventListener('gamepaddisconnected', syncGamepads);
      window.clearInterval(intervalId);
    };
  }, []);

  const p1 = getFighterById(p1Id);
  const p2 = getFighterById(p2Id);

  const { p1GamepadIndex, p2GamepadIndex } = resolveGamepadIndices(
    gamepads,
    mode,
    gamepadAssign
  );
  const p1Gamepad = gamepads.find((g) => g.index === p1GamepadIndex) ?? null;
  const p2Gamepad = gamepads.find((g) => g.index === p2GamepadIndex) ?? null;

  const pickFreshCpuRival = (forP1Id: FighterId, currentP2Id: FighterId): FighterId => {
    const recentExcludes = Array.from(
      new Set<FighterId>([currentP2Id, ...recentCpuPicksRef.current.slice(-4)])
    );
    let next = pickCpuRivalForPlayer(forP1Id, recentExcludes);
    if (next.id === currentP2Id || next.id === forP1Id) {
      next = pickCpuRivalForPlayer(forP1Id, [currentP2Id]);
    }
    recentCpuPicksRef.current = [...recentCpuPicksRef.current.slice(-5), next.id];
    return next.id;
  };

  const handleSelectMode = (nextMode: GameMode) => {
    soundEngine.startMusic();
    soundEngine.playMenuClick(false);
    onChangeMode(nextMode);
    if (nextMode === 'BOSS_FIGHT') {
      setSelectingSlot('p1');
      setP2Id('madara');
    } else if (nextMode === 'VS_P2') {
      setSelectingSlot('p2');
    } else {
      setSelectingSlot('p1');
      if (p2Id === p1Id) {
        setP2Id(pickFreshCpuRival(p1Id, p2Id));
      }
    }
  };

  const handlePickFighter = (fighter: FighterProfile) => {
    soundEngine.startMusic();
    soundEngine.playMenuClick(false);
    if (mode === 'BOSS_FIGHT' || selectingSlot === 'p1') {
      setP1Id(fighter.id);
      if (mode === 'BOSS_FIGHT') {
        setP2Id('madara');
      } else if (mode === 'VS_CPU') {
        setP2Id(pickFreshCpuRival(fighter.id, p2Id));
      }
    } else {
      setP2Id(fighter.id);
    }
  };

  const handleRandomMatchup = () => {
    soundEngine.playMenuClick(false);
    const allFighters = [...HERO_FIGHTERS, ...VILLAIN_FIGHTERS];
    if (mode === 'BOSS_FIGHT') {
      const randomHero = HERO_FIGHTERS[Math.floor(Math.random() * HERO_FIGHTERS.length)];
      setP1Id(randomHero.id);
      setP2Id('madara');
    } else if (mode === 'VS_P2') {
      const f1 = allFighters[Math.floor(Math.random() * allFighters.length)];
      const f2Pool = allFighters.filter((f) => f.id !== f1.id);
      const f2 = f2Pool[Math.floor(Math.random() * f2Pool.length)] ?? allFighters[0];
      setP1Id(f1.id);
      setP2Id(f2.id);
    } else {
      const randomHero = HERO_FIGHTERS[Math.floor(Math.random() * HERO_FIGHTERS.length)];
      setP1Id(randomHero.id);
      setP2Id(pickFreshCpuRival(randomHero.id, p2Id));
    }
  };

  const handleSwapJoystick = () => {
    soundEngine.playMenuClick(false);
    onChangeGamepadAssign(p1GamepadIndex !== null ? 'p2' : 'p1');
  };

  return (
    <div className="relative w-full h-full bg-[#090b10] text-slate-100 flex flex-col overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 18% 0%, rgba(14, 165, 233, 0.12), transparent 44%), radial-gradient(circle at 82% 0%, rgba(225, 29, 72, 0.14), transparent 44%)',
        }}
      />

      {/* Compact Top Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-b border-white/8 shrink-0">
        <button
          type="button"
          onClick={() => {
            soundEngine.playMenuClick(false);
            onBack();
          }}
          className="flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Zero Fighter</span>
        </button>

        {/* 3-MODE SWITCHER */}
        <div
          className="flex items-center p-0.5 bg-[#121622] border border-white/12 rounded-lg"
          role="group"
          aria-label="Game Mode"
        >
          <button
            type="button"
            onClick={() => handleSelectMode('VS_CPU')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'VS_CPU'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            1P vs Computer
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode('BOSS_FIGHT')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              mode === 'BOSS_FIGHT'
                ? 'bg-gradient-to-r from-rose-600 to-indigo-600 text-white shadow-sm'
                : 'text-rose-200 hover:text-white'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            <span>Boss Fight</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectMode('VS_P2')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              mode === 'VS_P2'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>2P vs Friend</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Picker Slot Buttons */}
          <div className="flex items-center p-0.5 bg-[#121622] border border-white/10 rounded-lg">
            <button
              type="button"
              onClick={() => setSelectingSlot('p1')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                selectingSlot === 'p1'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {mode === 'BOSS_FIGHT'
                ? 'Pick Challenger (P1)'
                : mode === 'VS_CPU'
                ? 'Pick Player 1'
                : 'P1 (You)'}
            </button>

            <button
              type="button"
              disabled={mode === 'BOSS_FIGHT'}
              onClick={() => {
                if (mode !== 'BOSS_FIGHT') setSelectingSlot('p2');
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                mode === 'BOSS_FIGHT'
                  ? 'bg-rose-950/75 text-rose-300 border border-rose-500/35 cursor-not-allowed'
                  : selectingSlot === 'p2'
                  ? mode === 'VS_P2'
                    ? 'bg-sky-500 text-slate-950 cursor-pointer'
                    : 'bg-rose-500 text-white cursor-pointer'
                  : 'text-slate-400 hover:text-white cursor-pointer'
              }`}
            >
              {mode === 'BOSS_FIGHT'
                ? 'Boss: Madara (Locked)'
                : mode === 'VS_P2'
                ? 'P2 (Friend)'
                : 'Pick Rival CPU'}
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'Disable Your Name theme song' : 'Enable Your Name theme song'}
            title={musicEnabled ? 'Your Name Theme: On' : 'Your Name Theme: Off'}
            className={`flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer ${
              musicEnabled && !muted
                ? 'bg-[#121622] border-amber-400/50 text-amber-300'
                : 'bg-[#121622] border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#121622] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col justify-between px-6 py-3.5 max-w-[1380px] w-full mx-auto gap-3.5 overflow-y-auto">
        {/* Selected Matchup Preview */}
        <section className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4 bg-[#10141f] border border-white/8 rounded-xl p-3.5 shrink-0">
          <div
            onClick={() => setSelectingSlot('p1')}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              selectingSlot === 'p1'
                ? 'border-amber-400/65 bg-amber-500/6'
                : 'border-transparent hover:border-white/15'
            }`}
          >
            <FighterPreviewCard
              fighter={p1}
              slotLabel={
                mode === 'VS_P2'
                  ? `Player 1 (You · ${p1Gamepad ? p1Gamepad.label : 'Keyboard'})`
                  : `Player 1 (${p1Gamepad ? p1Gamepad.label : 'Keyboard'})`
              }
              playerName={p1PlayerName}
              onChangePlayerName={onChangeP1PlayerName}
              align="left"
            />
          </div>

          <div className="flex flex-col items-center justify-center px-2 text-center">
            <div className="text-[10px] font-mono-num font-bold uppercase tracking-widest text-slate-400 mb-0.5">
              {mode === 'BOSS_FIGHT'
                ? 'Ultimate Boss · 3 Phases'
                : mode === 'VS_P2'
                ? '2P Friend Versus'
                : 'Solo 3-Round Arcade'}
            </div>
            <div className="font-display text-4xl font-black tracking-widest text-amber-400 leading-none">
              VS
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.stopMusicLoop();
                soundEngine.playMenuClick(true);
                onStartFight(p1Id, mode === 'BOSS_FIGHT' ? 'madara' : p2Id, mode);
              }}
              className={`mt-2 flex items-center gap-2 px-6 py-2 rounded-lg active:scale-[0.98] font-display text-xl tracking-wider uppercase font-extrabold transition-all shadow-lg cursor-pointer whitespace-nowrap ${
                mode === 'BOSS_FIGHT'
                  ? 'bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-slate-950 shadow-rose-500/25'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
              }`}
            >
              {mode === 'BOSS_FIGHT' ? <Crown className="w-4 h-4" /> : <Swords className="w-4 h-4" />}
              <span>{mode === 'BOSS_FIGHT' ? 'Challenge Boss' : 'Start Fight'}</span>
            </button>
            <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-400 font-mono-num">
              {ROUNDS.map((r) => (
                <span key={r.roundNumber}>
                  R{r.roundNumber}: {mode === 'BOSS_FIGHT' ? `Phase ${r.roundNumber}` : r.name}
                </span>
              ))}
            </div>
          </div>

          <div
            onClick={() => {
              if (mode !== 'BOSS_FIGHT') setSelectingSlot('p2');
            }}
            className={`p-1.5 rounded-lg border transition-colors ${
              mode === 'BOSS_FIGHT'
                ? 'border-rose-500/65 bg-gradient-to-l from-rose-950/45 to-indigo-950/35 cursor-default'
                : selectingSlot === 'p2'
                ? mode === 'VS_P2'
                  ? 'border-sky-400/65 bg-sky-500/6 cursor-pointer'
                  : 'border-rose-400/65 bg-rose-500/6 cursor-pointer'
                : 'border-transparent hover:border-white/15 cursor-pointer'
            }`}
          >
            <FighterPreviewCard
              fighter={p2}
              slotLabel={
                mode === 'BOSS_FIGHT'
                  ? 'Ultimate Villain · Locked Boss'
                  : mode === 'VS_P2'
                  ? `Player 2 (Friend · ${p2Gamepad ? p2Gamepad.label : '2nd / Split Keyboard'})`
                  : p2.id === 'madara'
                  ? 'CPU Boss · High Armor'
                  : 'Rival CPU · Auto-Switches'
              }
              playerName={mode === 'VS_P2' ? p2PlayerName : undefined}
              onChangePlayerName={mode === 'VS_P2' ? onChangeP2PlayerName : undefined}
              bossHp={
                mode !== 'VS_P2' && p2.id === 'madara'
                  ? mode === 'BOSS_FIGHT'
                    ? BOSS_FIGHT_MADARA_HP
                    : CPU_MADARA_HP
                  : undefined
              }
              bossArmorLabel={
                mode === 'BOSS_FIGHT'
                  ? '44% Armor Resist'
                  : mode === 'VS_CPU' && p2.id === 'madara'
                  ? '28% Armor Resist'
                  : undefined
              }
              align="right"
            />
          </div>
        </section>

        {mode === 'BOSS_FIGHT' && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#1b0e18] via-[#151126] to-[#1b0e18] border border-rose-500/40 text-[11px] font-mono-num text-rose-100 shrink-0">
            <div className="flex items-center gap-2 font-bold">
              <Crown className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                BOSS FIGHT MODE: Madara Uchiha is locked as the Ultimate Villain across all 3 rounds
              </span>
            </div>
            <div className="flex items-center gap-3 text-[10px] text-amber-200">
              <span className="inline-flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-rose-300" />
                <span>{BOSS_FIGHT_MADARA_HP.toLocaleString()} HP · Heavy Damage Resistance</span>
              </span>
            </div>
          </div>
        )}

        {/* Joystick & Keyboard Controls Banner */}
        {mode === 'VS_P2' ? (
          <section
            aria-label="2P Controller and Keyboard Setup"
            className="flex flex-col gap-2 px-3.5 py-2.5 rounded-lg bg-[#0f1522] border border-sky-400/30 text-[11px] font-mono-num text-slate-200 shrink-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {gamepads.length > 0 ? (
                  <Gamepad2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Keyboard className="w-4 h-4 text-sky-400 shrink-0" />
                )}
                {gamepads.length >= 2 ? (
                  <span className="text-emerald-300 font-bold">
                    2 Joysticks Connected: {p1Gamepad?.label ?? 'Joystick #1'} (P1) &amp;{' '}
                    {p2Gamepad?.label ?? 'Joystick #2'} (P2 Friend)
                  </span>
                ) : gamepads.length === 1 ? (
                  <span className="text-emerald-300 font-bold">
                    Joystick Connected: {gamepads[0].label} →{' '}
                    <span className="text-white">
                      {p1GamepadIndex !== null ? 'Player 1 (You)' : 'Player 2 (Friend)'}
                    </span>{' '}
                    · Keyboard →{' '}
                    <span className="text-amber-300">
                      {p1GamepadIndex !== null ? 'Player 2 (Friend)' : 'Player 1 (You)'}
                    </span>
                  </span>
                ) : (
                  <span className="text-sky-200">
                    <strong>Dual / Split Keyboard Ready</strong> · Plug a USB/Bluetooth{' '}
                    <strong className="text-amber-300">Joystick</strong> &amp; press any button to connect automatically!
                  </span>
                )}
              </div>

              {gamepads.length === 1 && (
                <button
                  type="button"
                  onClick={handleSwapJoystick}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/45 text-sky-200 text-[10px] font-bold uppercase cursor-pointer transition-colors"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>Swap Joystick ({p1GamepadIndex !== null ? 'Move to P2' : 'Move to P1'})</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/8 text-[10px] md:text-[11px]">
              {p2Gamepad && !p1Gamepad ? (
                <>
                  <div>
                    <span className="text-amber-300 font-bold">P1 (KEYBOARD):</span>{' '}
                    <span className="text-slate-300">
                      ←/→ Move · ↑ Jump · ↓/D Guard · A Punch · W Kick · S Special · Space Max Power · T Taunt
                    </span>
                  </div>
                  <div>
                    <span className="text-emerald-300 font-bold">P2 ({p2Gamepad.label}):</span>{' '}
                    <span className="text-slate-300">
                      Stick/D-Pad Move · □/X Punch · △/Y Kick · ✕/A Special · ○/Down Guard · R1/R2 Max Power
                    </span>
                  </div>
                </>
              ) : p1Gamepad && !p2Gamepad ? (
                <>
                  <div>
                    <span className="text-emerald-300 font-bold">P1 ({p1Gamepad.label}):</span>{' '}
                    <span className="text-slate-300">
                      Stick/D-Pad Move · □/X Punch · △/Y Kick · ✕/A Special · ○/Down Guard · R1/R2 Max Power
                    </span>
                  </div>
                  <div>
                    <span className="text-sky-300 font-bold">P2 (2ND / SPLIT KEYBOARD):</span>{' '}
                    <span className="text-slate-300">
                      ←/→ Move · ↑ Jump · ↓ Guard · J/Num1 Punch · K/Num2 Kick · L/Num3 Special · Space/Enter/Num0 Max Power
                    </span>
                  </div>
                </>
              ) : gamepads.length >= 2 ? (
                <>
                  <div>
                    <span className="text-amber-300 font-bold">P1 ({p1Gamepad?.label ?? 'Joystick #1'}):</span>{' '}
                    <span className="text-slate-300">
                      Stick/D-Pad Move · □/X Punch · △/Y Kick · ✕/A Special · ○/Down Guard · R1/R2 Max Power
                    </span>
                  </div>
                  <div>
                    <span className="text-sky-300 font-bold">P2 ({p2Gamepad?.label ?? 'Joystick #2'}):</span>{' '}
                    <span className="text-slate-300">
                      Stick/D-Pad Move · □/X Punch · △/Y Kick · ✕/A Special · ○/Down Guard · R1/R2 Max Power
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <span className="text-amber-300 font-bold">P1 (LEFT KEYS):</span>{' '}
                    <span className="text-slate-300">
                      A/D Move (2x Dash) · W Jump · S Guard · F Punch · G Kick · H Special · R Max Power · T Taunt
                    </span>
                  </div>
                  <div>
                    <span className="text-sky-300 font-bold">P2 FRIEND (RIGHT / 2ND KEYBOARD):</span>{' '}
                    <span className="text-slate-300">
                      ←/→ Move · ↑ Jump · ↓ Guard · J/Num1 Punch · K/Num2 Kick · L/Num3 Special · Space/U/Num0 Max Power · O Taunt
                    </span>
                  </div>
                </>
              )}
            </div>
          </section>
        ) : gamepads.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#0f1522] border border-emerald-400/25 text-[11px] font-mono-num text-slate-200 shrink-0">
            <div className="flex items-center gap-2 text-emerald-300 font-bold">
              <Gamepad2 className="w-4 h-4 shrink-0" />
              <span>Joystick Connected: {gamepads[0].label} (Active for P1 alongside Keyboard)</span>
            </div>
            <span className="text-slate-300 text-[10px]">
              Stick/D-Pad Move · □/X Punch · △/Y Kick · ✕/A Special · ○/Down Guard · R1/R2 Max Power · Start Pause
            </span>
          </div>
        ) : null}

        {/* Two Distinct Team Category Columns: HEROES vs VILLAINS */}
        <section className="flex-1 min-h-[260px] overflow-y-auto pr-1 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* HEROES TEAM */}
          <div className="flex flex-col gap-2.5">
            <div className="sticky top-0 z-10 bg-[#090b10]/95 backdrop-blur-sm flex items-center justify-between border-b border-sky-400/20 pb-1.5 pt-0.5">
              <div className="flex items-center gap-2.5">
                <TeamEmblem team="HERO" className="w-5 h-5" />
                <h2 className="font-display text-2xl tracking-wider uppercase font-extrabold text-sky-300">
                  Heroes Team ({HERO_FIGHTERS.length})
                </h2>
              </div>
              <span className="text-xs text-slate-400 truncate">
                Goku · Vegeta · Gohan · Saitama · Kakashi · Minato · Gojo · Ichigo
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {HERO_FIGHTERS.map((fighter) => (
                <FighterTile
                  key={fighter.id}
                  fighter={fighter}
                  mode={mode}
                  isP1={p1Id === fighter.id}
                  isP2={p2Id === fighter.id}
                  onSelect={() => handlePickFighter(fighter)}
                />
              ))}
            </div>
          </div>

          {/* VILLAINS TEAM */}
          <div className="flex flex-col gap-2.5">
            <div className="sticky top-0 z-10 bg-[#090b10]/95 backdrop-blur-sm flex items-center justify-between border-b border-rose-400/20 pb-1.5 pt-0.5">
              <div className="flex items-center gap-2.5">
                <TeamEmblem team="VILLAIN" className="w-5 h-5" />
                <h2 className="font-display text-2xl tracking-wider uppercase font-extrabold text-rose-300">
                  Villains Team ({VILLAIN_FIGHTERS.length})
                </h2>
              </div>
              <span className="text-xs text-slate-400 truncate">
                Madara (Final Boss) · Broly · Aizen · Kaido · Sukuna · Beerus
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {VILLAIN_FIGHTERS.map((fighter) => (
                <FighterTile
                  key={fighter.id}
                  fighter={fighter}
                  mode={mode}
                  isP1={p1Id === fighter.id}
                  isP2={p2Id === fighter.id}
                  onSelect={() => handlePickFighter(fighter)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Bottom Action Bar with Easy / Medium / Hard Stage Selector */}
        <footer className="flex flex-wrap items-center justify-between gap-4 pt-1 pb-1 shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {mode === 'VS_P2' ? 'Match Arena Scaling' : 'Stage Difficulty'}
            </span>
            <div className="flex items-center p-0.5 bg-[#121622] border border-white/10 rounded-lg">
              {(['EASY', 'MEDIUM', 'HARD'] as const).map((level) => {
                const cfg = DIFFICULTY_CONFIGS[level];
                const active = difficulty === level;
                const activeStyle =
                  level === 'EASY'
                    ? 'bg-emerald-500 text-slate-950'
                    : level === 'MEDIUM'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-rose-600 text-white';
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      soundEngine.playMenuClick(false);
                      onChangeDifficulty(level);
                    }}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active ? activeStyle : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
            <span className="text-xs text-slate-400 hidden lg:inline">
              {mode === 'VS_P2'
                ? 'Balanced 1v1 between Player 1 (You) & Player 2 (Friend) via Joystick or Keyboard'
                : DIFFICULTY_CONFIGS[difficulty].subtitle}
            </span>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2.5 shrink-0">
            {onChangeStageMode && (
              <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#161c2b] border border-white/12 text-xs font-semibold text-slate-200 cursor-pointer hover:border-sky-400/50 transition-colors">
                <Layers className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="text-slate-400">Arena:</span>
                <select
                  aria-label="Select battle stage background"
                  value={stageMode}
                  onChange={(e) => {
                    soundEngine.playMenuClick(false);
                    onChangeStageMode(e.target.value as StageSelectionMode);
                  }}
                  className="bg-transparent text-slate-100 font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="random" className="bg-[#111622] text-amber-300">
                    Random Cycle (Between Matches)
                  </option>
                  <option value="p1" className="bg-[#111622] text-slate-100">
                    P1 Home World
                  </option>
                  <option value="p2" className="bg-[#111622] text-slate-100">
                    Rival Home World
                  </option>
                  {STAGE_THEMES.map((theme) => (
                    <option key={theme.id} value={theme.id} className="bg-[#111622] text-slate-100">
                      {theme.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <button
              type="button"
              onClick={handleRandomMatchup}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#161c2b] hover:bg-[#1e263a] border border-white/12 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-4 h-4" />
              <span>Random Matchup</span>
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
};

const FighterTile: React.FC<{
  fighter: FighterProfile;
  mode: GameMode;
  isP1: boolean;
  isP2: boolean;
  onSelect: () => void;
}> = ({ fighter, mode, isP1, isP2, onSelect }) => {
  const borderClass = isP1
    ? 'border-amber-400 bg-[#171d2c]'
    : isP2
    ? mode === 'VS_P2'
      ? 'border-sky-400 bg-[#111c2c]'
      : 'border-rose-500 bg-[#1c141d]'
    : fighter.isBoss
    ? 'border-indigo-400/45 bg-[#161224] hover:border-rose-400/75 hover:bg-[#1e152c]'
    : 'border-white/8 bg-[#10141f] hover:border-white/25 hover:bg-[#151a28]';

  const badges: string[] = [];
  if (isP1) badges.push('P1');
  if (isP2) {
    badges.push(mode === 'VS_P2' ? 'P2' : mode === 'BOSS_FIGHT' ? 'BOSS' : 'CPU');
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative flex flex-col gap-2 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${borderClass}`}
    >
      <div className="flex items-center gap-2.5">
        <div
          className={`w-12 h-12 rounded-md overflow-hidden shrink-0 border ${
            fighter.isBoss ? 'border-rose-400/70 shadow-[0_0_12px_rgba(99,102,241,0.45)]' : 'border-white/10'
          }`}
        >
          <FighterPortrait fighter={fighter} className="w-full h-full" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <span className="font-display text-xl font-extrabold tracking-wide uppercase text-white leading-none truncate">
              {fighter.name}
            </span>
            {badges.length > 0 ? (
              <span
                className={`text-[10px] font-mono-num font-bold shrink-0 ${
                  isP1
                    ? 'text-amber-400'
                    : mode === 'VS_P2'
                    ? 'text-sky-400'
                    : 'text-rose-400'
                }`}
              >
                {badges.join('/')}
              </span>
            ) : fighter.isBoss ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono-num font-extrabold uppercase tracking-wider text-rose-300 shrink-0">
                <Crown className="w-3 h-3 text-amber-300 shrink-0" />
                <span>BOSS</span>
              </span>
            ) : null}
          </div>
          <p className="text-[11px] text-slate-400 truncate mt-0.5">
            {fighter.isBoss ? 'Final Boss · Eternal Rinnegan' : fighter.anime}
          </p>
        </div>
      </div>

      <p className="text-[10px] text-slate-500 truncate">
        {fighter.specialName} · {fighter.rageArtName}
      </p>
    </button>
  );
};

const FighterPreviewCard: React.FC<{
  fighter: FighterProfile;
  slotLabel: string;
  playerName?: string;
  onChangePlayerName?: (name: string) => void;
  bossHp?: number;
  bossArmorLabel?: string;
  align: 'left' | 'right';
}> = ({ fighter, slotLabel, playerName, onChangePlayerName, bossHp, bossArmorLabel, align }) => {
  const isRight = align === 'right';
  const teamTextColor = fighter.isBoss
    ? 'text-rose-300'
    : fighter.team === 'HERO'
    ? 'text-sky-400'
    : 'text-rose-400';

  return (
    <div className={`flex items-center gap-3.5 ${isRight ? 'flex-row-reverse text-right' : ''}`}>
      <div
        className={`w-18 h-18 rounded-lg overflow-hidden border shrink-0 ${
          fighter.isBoss ? 'border-rose-400/80 shadow-[0_0_16px_rgba(99,102,241,0.5)]' : 'border-white/12'
        }`}
      >
        <FighterPortrait fighter={fighter} className="w-full h-full" />
      </div>

      <div className="flex-1 min-w-0">
        <div className={`flex items-center gap-2 text-xs ${isRight ? 'justify-end' : ''}`}>
          <span className="text-slate-400 font-medium truncate">{slotLabel}</span>
          <span className="text-slate-600 shrink-0" aria-hidden="true">·</span>
          <span className={`font-semibold truncate ${teamTextColor}`}>
            {fighter.isBoss ? 'FINAL BOSS' : fighter.anime}
          </span>
        </div>

        <div className="font-display text-3xl font-black tracking-wide uppercase text-white leading-tight truncate">
          {fighter.name}
        </div>

        <div
          className={`mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono-num text-slate-300 ${
            isRight ? 'justify-end' : ''
          }`}
        >
          <span>SPD {fighter.stats.speed}</span>
          <span>PWR {fighter.stats.power}</span>
          <span>DEF {fighter.stats.defense}</span>
          {bossHp !== undefined && (
            <span className="text-rose-300 font-bold">HP {bossHp.toLocaleString()}</span>
          )}
          {bossArmorLabel && (
            <span className="text-amber-300 font-bold">{bossArmorLabel}</span>
          )}
          {onChangePlayerName && playerName !== undefined && (
            <label
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-[10px] text-slate-400"
            >
              <span>Tag:</span>
              <input
                type="text"
                value={playerName}
                maxLength={18}
                placeholder={isRight ? 'Player 2' : 'Player 1'}
                aria-label={isRight ? 'Player 2 leaderboard name' : 'Player 1 leaderboard name'}
                onChange={(e) => onChangePlayerName(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className={`w-24 px-1.5 py-0.5 rounded bg-[#0b0f18] border border-white/15 focus:border-amber-400/70 focus:outline-none text-slate-100 text-[11px] font-sans ${
                  isRight ? 'text-right' : 'text-left'
                }`}
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
};


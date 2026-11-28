import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Crown,
  Flame,
  Gamepad2,
  Keyboard,
  Layers,
  MessageSquareQuote,
  Minus,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Snowflake,
  Star,
  Sun,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  COMBO_IDLE_TIMEOUT,
  FightSimulation,
  HudSnapshot,
  InputState,
  MAX_HP,
  MAX_RAGE,
  WORLD_H,
  WORLD_W,
} from '../game/engine';
import {
  ConnectedGamepadInfo,
  GamepadAssignment,
  GamepadPoller,
  getConnectedGamepads,
  mergeInputs,
  resolveGamepadIndices,
} from '../game/gamepad';
import { renderFightScene, StageImages } from '../game/renderer';
import {
  DIFFICULTY_CONFIGS,
  DifficultyLevel,
  FighterId,
  FighterProfile,
  GameMode,
  getGokuFormForRound,
  isDragonBallFighter,
  MatchHistoryEntry,
  ROUNDS,
  STAGE_ASSETS,
} from '../game/roster';
import {
  getHomeWorldTheme,
  getStageThemeMeta,
  pickRandomStageTheme,
  STAGE_THEMES,
  StageSelectionMode,
  StageThemeId,
} from '../game/stageThemes';
import { getCharacterTaunt } from '../game/taunts';
import { getCharacterVictoryProfile } from '../game/victoryDialogues';
import { getWeatherLabel, WeatherSelectionMode } from '../game/weather';
import { FightKeysModal } from './FightKeysModal';
import { FighterPortrait } from './FighterPortrait';

interface FightArenaProps {
  p1Profile: FighterProfile;
  p2Profile: FighterProfile;
  mode?: GameMode;
  difficulty: DifficultyLevel;
  stageMode?: StageSelectionMode;
  randomStageTheme?: StageThemeId;
  onChangeStageMode?: (stageMode: StageSelectionMode) => void;
  onRollRandomStage?: () => void;
  gamepadAssign?: GamepadAssignment;
  onChangeGamepadAssign?: (assign: GamepadAssignment) => void;
  muted: boolean;
  onToggleMute: () => void;
  onMatchComplete?: (entry: Omit<MatchHistoryEntry, 'id' | 'timestamp'>) => void;
  onRotateCpuRival?: (extraExcludeIds?: FighterId[]) => void;
  onChangeFighters: () => void;
  onQuitToTitle: () => void;
}

function getComboTierLabel(hits: number): string {
  if (hits >= 15) return 'GODLIKE';
  if (hits >= 10) return 'OVERDRIVE';
  if (hits >= 8) return 'UNSTOPPABLE';
  if (hits >= 6) return 'BRUTAL';
  if (hits >= 4) return 'FIERCE';
  if (hits >= 2) return 'GREAT';
  return 'HIT';
}

interface ComboMilestone {
  hits: number;
  key: number;
  title: string;
  subtitle: string;
}

function getComboMilestoneCallout(hits: number): { title: string; subtitle: string } {
  if (hits >= 20) return { title: `${hits} HIT GODLIKE!`, subtitle: 'LEGENDARY RUSH' };
  if (hits >= 15) return { title: `${hits} HIT UNSTOPPABLE!`, subtitle: 'LIMIT BREAK' };
  if (hits >= 10) return { title: `${hits} HIT OVERDRIVE!`, subtitle: 'ULTRA STREAK' };
  return { title: `${hits} HIT COMBO!`, subtitle: 'STREAK BONUS' };
}

export const FightArena: React.FC<FightArenaProps> = ({
  p1Profile,
  p2Profile,
  mode = 'VS_CPU',
  difficulty,
  stageMode: stageModeProp,
  randomStageTheme: randomStageThemeProp,
  onChangeStageMode,
  onRollRandomStage,
  gamepadAssign = 'auto',
  onChangeGamepadAssign,
  muted,
  onToggleMute,
  onMatchComplete,
  onRotateCpuRival,
  onChangeFighters,
  onQuitToTitle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const p1AuraAnchorRef = useRef<HTMLDivElement | null>(null);
  const p2AuraAnchorRef = useRef<HTMLDivElement | null>(null);
  const simRef = useRef<FightSimulation | null>(null);
  const pausedRef = useRef<boolean>(false);
  const [paused, setPaused] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const [showKeysModal, setShowKeysModal] = useState(false);
  const [matchKey, setMatchKey] = useState(0);
  const [localStageMode, setLocalStageMode] = useState<StageSelectionMode>('random');
  const [localRandomStage, setLocalRandomStage] = useState<StageThemeId>(() =>
    pickRandomStageTheme()
  );
  const effectiveStageMode = stageModeProp ?? localStageMode;
  const effectiveRandomStage = randomStageThemeProp ?? localRandomStage;
  const setEffectiveStageMode = (nextMode: StageSelectionMode) => {
    setLocalStageMode(nextMode);
    onChangeStageMode?.(nextMode);
  };
  const rollRandomStage = () => {
    if (onRollRandomStage) {
      onRollRandomStage();
    } else {
      setLocalRandomStage((prev) => pickRandomStageTheme(prev));
    }
  };
  const [stageMenuOpen, setStageMenuOpen] = useState(false);
  const [weatherMode, setWeatherMode] = useState<WeatherSelectionMode>('auto');
  const weatherModeRef = useRef<WeatherSelectionMode>('auto');
  weatherModeRef.current = weatherMode;
  const stageThemeRef = useRef<StageThemeId>(
    effectiveStageMode === 'random' ? effectiveRandomStage : getHomeWorldTheme(p1Profile)
  );
  const [victoryStep, setVictoryStep] = useState(0);
  const [victorySpeaking, setVictorySpeaking] = useState(false);
  const [victoryReplayNonce, setVictoryReplayNonce] = useState(0);
  const [victoryStartBeat, setVictoryStartBeat] = useState(0);
  const [gamepads, setGamepads] = useState<ConnectedGamepadInfo[]>(() => getConnectedGamepads());
  const gamepadAssignRef = useRef<GamepadAssignment>(gamepadAssign);
  gamepadAssignRef.current = gamepadAssign;
  const gamepadPollerRef = useRef<GamepadPoller>(new GamepadPoller());

  const { p1GamepadIndex, p2GamepadIndex } = resolveGamepadIndices(
    gamepads,
    mode,
    gamepadAssign
  );
  const p1Gamepad = gamepads.find((g) => g.index === p1GamepadIndex) ?? null;
  const p2Gamepad = gamepads.find((g) => g.index === p2GamepadIndex) ?? null;
  // If P2 uses a Joystick while P1 uses Keyboard, let P1 enjoy full solo keyboard layout
  const soloKeyboardForP1 =
    mode !== 'VS_P2' || (mode === 'VS_P2' && p2GamepadIndex !== null && p1GamepadIndex === null);

  const heldRef = useRef({ left: false, right: false, up: false, down: false });
  const edgeRef = useRef({
    justJab: false,
    justKick: false,
    justSpecial: false,
    justRage: false,
    justJump: false,
    justTaunt: false,
    dashLeft: false,
    dashRight: false,
  });
  const lastTapRef = useRef<{ dir: 'left' | 'right' | null; time: number }>({ dir: null, time: 0 });

  const heldP2Ref = useRef({ left: false, right: false, up: false, down: false });
  const edgeP2Ref = useRef({
    justJab: false,
    justKick: false,
    justSpecial: false,
    justRage: false,
    justJump: false,
    justTaunt: false,
    dashLeft: false,
    dashRight: false,
  });
  const lastTapP2Ref = useRef<{ dir: 'left' | 'right' | null; time: number }>({ dir: null, time: 0 });

  const [hud, setHud] = useState<HudSnapshot>(() => {
    const temp = new FightSimulation(p1Profile, p2Profile, difficulty, mode);
    return temp.getHudSnapshot();
  });

  // Track consecutive-hit combo notifications & 5-hit milestone pop-ups
  const [p1ComboPopKey, setP1ComboPopKey] = useState(0);
  const [p2ComboPopKey, setP2ComboPopKey] = useState(0);
  const [p1Milestone, setP1Milestone] = useState<ComboMilestone | null>(null);
  const [p2Milestone, setP2Milestone] = useState<ComboMilestone | null>(null);
  const prevCombosRef = useRef({ p1: 0, p2: 0 });
  const milestoneSeqRef = useRef(0);
  const p1MilestoneTimeoutRef = useRef<number | null>(null);
  const p2MilestoneTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (hud.p1Combo > prevCombosRef.current.p1 && hud.p1Combo >= 1) {
      setP1ComboPopKey((k) => k + 1);
      if (hud.p1Combo >= 5 && hud.p1Combo % 5 === 0) {
        const callout = getComboMilestoneCallout(hud.p1Combo);
        milestoneSeqRef.current += 1;
        setP1Milestone({
          hits: hud.p1Combo,
          key: milestoneSeqRef.current,
          title: callout.title,
          subtitle: callout.subtitle,
        });
        if (p1MilestoneTimeoutRef.current !== null) {
          window.clearTimeout(p1MilestoneTimeoutRef.current);
        }
        p1MilestoneTimeoutRef.current = window.setTimeout(() => {
          setP1Milestone(null);
          p1MilestoneTimeoutRef.current = null;
        }, 1450);
      }
    }
    if (hud.p2Combo > prevCombosRef.current.p2 && hud.p2Combo >= 1) {
      setP2ComboPopKey((k) => k + 1);
      if (hud.p2Combo >= 5 && hud.p2Combo % 5 === 0) {
        const callout = getComboMilestoneCallout(hud.p2Combo);
        milestoneSeqRef.current += 1;
        setP2Milestone({
          hits: hud.p2Combo,
          key: milestoneSeqRef.current,
          title: callout.title,
          subtitle: callout.subtitle,
        });
        if (p2MilestoneTimeoutRef.current !== null) {
          window.clearTimeout(p2MilestoneTimeoutRef.current);
        }
        p2MilestoneTimeoutRef.current = window.setTimeout(() => {
          setP2Milestone(null);
          p2MilestoneTimeoutRef.current = null;
        }, 1450);
      }
    }
    prevCombosRef.current = { p1: hud.p1Combo, p2: hud.p2Combo };
  }, [hud.p1Combo, hud.p2Combo]);

  useEffect(() => {
    if (hud.roundPhase === 'FIGHT') return;
    setP1Milestone(null);
    setP2Milestone(null);
    if (p1MilestoneTimeoutRef.current !== null) {
      window.clearTimeout(p1MilestoneTimeoutRef.current);
      p1MilestoneTimeoutRef.current = null;
    }
    if (p2MilestoneTimeoutRef.current !== null) {
      window.clearTimeout(p2MilestoneTimeoutRef.current);
      p2MilestoneTimeoutRef.current = null;
    }
  }, [hud.roundPhase, matchKey]);

  useEffect(() => {
    return () => {
      if (p1MilestoneTimeoutRef.current !== null) window.clearTimeout(p1MilestoneTimeoutRef.current);
      if (p2MilestoneTimeoutRef.current !== null) window.clearTimeout(p2MilestoneTimeoutRef.current);
    };
  }, []);

  // Trigger character-specific victory sound effects whenever a round or match win condition is met
  const lastVictorySfxKeyRef = useRef<string>('');
  useEffect(() => {
    if (!hud.victoryFighter) return;
    if (hud.roundPhase !== 'ROUND_END' && hud.roundPhase !== 'MATCH_OVER') return;

    const isMatchVictory = hud.roundPhase === 'MATCH_OVER';
    const key = `${matchKey}-${hud.roundPhase}-${hud.roundNumber}-${hud.victoryFighter.id}`;
    if (lastVictorySfxKeyRef.current === key) return;
    lastVictorySfxKeyRef.current = key;

    const fighterId = hud.victoryFighter.id;
    const delayMs = isMatchVictory ? 120 : 380;
    const timerId = window.setTimeout(() => {
      soundEngine.playCharacterVictory(fighterId, isMatchVictory);
    }, delayMs);

    return () => window.clearTimeout(timerId);
  }, [hud.roundPhase, hud.roundNumber, hud.victoryFighter, matchKey]);

  // Record finished match winner once per matchKey into App local match history
  const recordedMatchKeyRef = useRef<number>(-1);
  useEffect(() => {
    if (!hud.matchFinished || !onMatchComplete) return;
    if (recordedMatchKeyRef.current === matchKey) return;
    recordedMatchKeyRef.current = matchKey;

    const finalP2 = hud.p2Profile ?? p2Profile;
    const winnerSlot: 'p1' | 'p2' =
      hud.p1Wins > hud.p2Wins
        ? 'p1'
        : hud.p2Wins > hud.p1Wins
        ? 'p2'
        : hud.p1TotalDamage >= hud.p2TotalDamage
        ? 'p1'
        : 'p2';

    onMatchComplete({
      mode,
      p1Id: p1Profile.id,
      p2Id: finalP2.id,
      winnerSlot,
      winnerId: winnerSlot === 'p1' ? p1Profile.id : finalP2.id,
      loserId: winnerSlot === 'p1' ? finalP2.id : p1Profile.id,
      p1Wins: hud.p1Wins,
      p2Wins: hud.p2Wins,
      difficulty,
      p1MaxCombo: hud.p1MaxCombo,
      p1TotalDamage: hud.p1TotalDamage,
    });
  }, [
    hud.matchFinished,
    hud.p1Wins,
    hud.p2Wins,
    hud.p1TotalDamage,
    hud.p1MaxCombo,
    hud.p2TotalDamage,
    hud.p2Profile,
    matchKey,
    mode,
    p1Profile,
    p2Profile,
    difficulty,
    onMatchComplete,
  ]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (paused || hud.roundPhase !== 'FIGHT') {
      heldRef.current = { left: false, right: false, up: false, down: false };
      heldP2Ref.current = { left: false, right: false, up: false, down: false };
      edgeRef.current = {
        justJab: false,
        justKick: false,
        justSpecial: false,
        justRage: false,
        justJump: false,
        justTaunt: false,
        dashLeft: false,
        dashRight: false,
      };
      edgeP2Ref.current = {
        justJab: false,
        justKick: false,
        justSpecial: false,
        justRage: false,
        justJump: false,
        justTaunt: false,
        dashLeft: false,
        dashRight: false,
      };
    }
  }, [paused, hud.roundPhase, matchKey]);

  const stageImagesRef = useRef<StageImages>({ temple: null, eclipse: null });
  useEffect(() => {
    const temple = new Image();
    temple.src = STAGE_ASSETS.templeArena;
    const eclipse = new Image();
    eclipse.src = STAGE_ASSETS.eclipseArena;
    stageImagesRef.current = { temple, eclipse };
  }, []);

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
    window.addEventListener('gamepadconnected', syncGamepads);
    window.addEventListener('gamepaddisconnected', syncGamepads);
    return () => {
      window.removeEventListener('gamepadconnected', syncGamepads);
      window.removeEventListener('gamepaddisconnected', syncGamepads);
    };
  }, []);

  useEffect(() => {
    if (paused || confirmStop || showKeysModal || stageMenuOpen) {
      heldRef.current = { left: false, right: false, up: false, down: false };
      heldP2Ref.current = { left: false, right: false, up: false, down: false };
    }
  }, [paused, confirmStop, showKeysModal, stageMenuOpen]);

  useEffect(() => {
    heldRef.current = { left: false, right: false, up: false, down: false };
    heldP2Ref.current = { left: false, right: false, up: false, down: false };

    const clearAllHeld = () => {
      heldRef.current = { left: false, right: false, up: false, down: false };
      heldP2Ref.current = { left: false, right: false, up: false, down: false };
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.code === 'Escape' || e.key === 'Escape') {
        e.preventDefault();
        if (!simRef.current || simRef.current.roundPhase === 'MATCH_OVER') return;
        setConfirmStop((isStopOpen) => {
          if (isStopOpen) {
            setPaused(false);
            return false;
          }
          setPaused((prev) => !prev);
          return false;
        });
        return;
      }

      if (pausedRef.current) return;

      // Never allow HUD buttons to steal Space/Enter key presses during active combat
      if (document.activeElement instanceof HTMLButtonElement) {
        document.activeElement.blur();
      }

      const code = e.code;
      const key = e.key.toLowerCase();
      const isSpace = code === 'Space' || e.key === ' ';
      const isEnter = code === 'Enter' || key === 'enter';

      if (
        isSpace ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        (!soloKeyboardForP1 && isEnter)
      ) {
        e.preventDefault();
      }

      const now = performance.now();

      if (soloKeyboardForP1) {
        // 1P KEYBOARD (Used in 1P vs CPU, OR in 2P Friend when Friend is on Joystick)
        if (code === 'ArrowLeft' || key === 'arrowleft') {
          if (!heldRef.current.left) {
            if (lastTapRef.current.dir === 'left' && now - lastTapRef.current.time < 240) {
              edgeRef.current.dashLeft = true;
              lastTapRef.current.dir = null;
            } else {
              lastTapRef.current = { dir: 'left', time: now };
            }
          }
          heldRef.current.left = true;
        } else if (code === 'ArrowRight' || key === 'arrowright') {
          if (!heldRef.current.right) {
            if (lastTapRef.current.dir === 'right' && now - lastTapRef.current.time < 240) {
              edgeRef.current.dashRight = true;
              lastTapRef.current.dir = null;
            } else {
              lastTapRef.current = { dir: 'right', time: now };
            }
          }
          heldRef.current.right = true;
        } else if (code === 'ArrowUp' || key === 'arrowup') {
          if (!heldRef.current.up) edgeRef.current.justJump = true;
          heldRef.current.up = true;
        } else if (code === 'KeyD' || key === 'd' || code === 'ArrowDown' || key === 'arrowdown') {
          heldRef.current.down = true;
        } else if ((code === 'KeyA' || key === 'a' || code === 'KeyJ' || key === 'j') && !e.repeat) {
          edgeRef.current.justJab = true;
        } else if ((code === 'KeyW' || key === 'w' || code === 'KeyK' || key === 'k') && !e.repeat) {
          edgeRef.current.justKick = true;
        } else if ((code === 'KeyS' || key === 's' || code === 'KeyL' || key === 'l') && !e.repeat) {
          edgeRef.current.justSpecial = true;
        } else if ((isSpace || code === 'KeyU' || key === 'u') && !e.repeat) {
          edgeRef.current.justRage = true;
        } else if ((code === 'KeyT' || key === 't') && !e.repeat) {
          edgeRef.current.justTaunt = true;
        }
        return;
      }

      // 2-PLAYER DUAL / SPLIT KEYBOARD (Zero Overlap):
      // Player 1 (Left Half): A/D Move (2x Dash), W Jump, S Guard, F Attack, G Kick, H Special, R Final Power, T Taunt
      if (code === 'KeyA' || key === 'a') {
        if (!heldRef.current.left) {
          if (lastTapRef.current.dir === 'left' && now - lastTapRef.current.time < 240) {
            edgeRef.current.dashLeft = true;
            lastTapRef.current.dir = null;
          } else {
            lastTapRef.current = { dir: 'left', time: now };
          }
        }
        heldRef.current.left = true;
      } else if (code === 'KeyD' || key === 'd') {
        if (!heldRef.current.right) {
          if (lastTapRef.current.dir === 'right' && now - lastTapRef.current.time < 240) {
            edgeRef.current.dashRight = true;
            lastTapRef.current.dir = null;
          } else {
            lastTapRef.current = { dir: 'right', time: now };
          }
        }
        heldRef.current.right = true;
      } else if (code === 'KeyW' || key === 'w') {
        if (!heldRef.current.up) edgeRef.current.justJump = true;
        heldRef.current.up = true;
      } else if (code === 'KeyS' || key === 's') {
        heldRef.current.down = true;
      } else if ((code === 'KeyF' || key === 'f') && !e.repeat) {
        edgeRef.current.justJab = true;
      } else if ((code === 'KeyG' || key === 'g') && !e.repeat) {
        edgeRef.current.justKick = true;
      } else if ((code === 'KeyH' || key === 'h') && !e.repeat) {
        edgeRef.current.justSpecial = true;
      } else if ((code === 'KeyR' || key === 'r') && !e.repeat) {
        edgeRef.current.justRage = true;
      } else if ((code === 'KeyT' || key === 't') && !e.repeat) {
        edgeRef.current.justTaunt = true;
      }

      // Player 2 Friend (Right Half / 2nd Keyboard):
      // Arrows Move/Jump/Guard, J/Numpad1 Punch, K/Numpad2 Kick, L/Numpad3 Special, U/Space/Enter/Numpad0 Max Power, O Taunt
      if (code === 'ArrowLeft' || key === 'arrowleft') {
        if (!heldP2Ref.current.left) {
          if (lastTapP2Ref.current.dir === 'left' && now - lastTapP2Ref.current.time < 240) {
            edgeP2Ref.current.dashLeft = true;
            lastTapP2Ref.current.dir = null;
          } else {
            lastTapP2Ref.current = { dir: 'left', time: now };
          }
        }
        heldP2Ref.current.left = true;
      } else if (code === 'ArrowRight' || key === 'arrowright') {
        if (!heldP2Ref.current.right) {
          if (lastTapP2Ref.current.dir === 'right' && now - lastTapP2Ref.current.time < 240) {
            edgeP2Ref.current.dashRight = true;
            lastTapP2Ref.current.dir = null;
          } else {
            lastTapP2Ref.current = { dir: 'right', time: now };
          }
        }
        heldP2Ref.current.right = true;
      } else if (code === 'ArrowUp' || key === 'arrowup') {
        if (!heldP2Ref.current.up) edgeP2Ref.current.justJump = true;
        heldP2Ref.current.up = true;
      } else if (code === 'ArrowDown' || key === 'arrowdown') {
        heldP2Ref.current.down = true;
      } else if ((code === 'KeyJ' || key === 'j' || code === 'Numpad1') && !e.repeat) {
        edgeP2Ref.current.justJab = true;
      } else if ((code === 'KeyK' || key === 'k' || code === 'Numpad2') && !e.repeat) {
        edgeP2Ref.current.justKick = true;
      } else if ((code === 'KeyL' || key === 'l' || code === 'Numpad3') && !e.repeat) {
        edgeP2Ref.current.justSpecial = true;
      } else if ((code === 'KeyU' || key === 'u' || isSpace || isEnter || code === 'Numpad0') && !e.repeat) {
        edgeP2Ref.current.justRage = true;
      } else if ((code === 'KeyO' || key === 'o') && !e.repeat) {
        edgeP2Ref.current.justTaunt = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      const key = e.key.toLowerCase();
      if (code === 'Space' || e.key === ' ') {
        e.preventDefault();
      }
      if (soloKeyboardForP1) {
        if (code === 'ArrowLeft' || key === 'arrowleft') heldRef.current.left = false;
        if (code === 'ArrowRight' || key === 'arrowright') heldRef.current.right = false;
        if (code === 'ArrowUp' || key === 'arrowup') heldRef.current.up = false;
        if (code === 'KeyD' || key === 'd' || code === 'ArrowDown' || key === 'arrowdown') {
          heldRef.current.down = false;
        }
      } else {
        if (code === 'KeyA' || key === 'a') heldRef.current.left = false;
        if (code === 'KeyD' || key === 'd') heldRef.current.right = false;
        if (code === 'KeyW' || key === 'w') heldRef.current.up = false;
        if (code === 'KeyS' || key === 's') heldRef.current.down = false;

        if (code === 'ArrowLeft' || key === 'arrowleft') heldP2Ref.current.left = false;
        if (code === 'ArrowRight' || key === 'arrowright') heldP2Ref.current.right = false;
        if (code === 'ArrowUp' || key === 'arrowup') heldP2Ref.current.up = false;
        if (code === 'ArrowDown' || key === 'arrowdown') heldP2Ref.current.down = false;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) clearAllHeld();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearAllHeld);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearAllHeld);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [soloKeyboardForP1]);

  useEffect(() => {
    const sim = new FightSimulation(
      p1Profile,
      p2Profile,
      difficulty,
      mode,
      stageThemeRef.current,
      weatherModeRef.current
    );
    simRef.current = sim;
    setHud(sim.getHudSnapshot());
    setPaused(false);
    pausedRef.current = false;
    gamepadPollerRef.current.reset();

    let rafId = 0;
    let lastTime = performance.now();
    let smoothedDt = 1 / 60;
    let lastGamepadSig = '';

    const cachedRect = { width: 0, height: 0 };
    const updateCanvasRect = () => {
      const c = canvasRef.current;
      if (!c) return;
      const r = c.getBoundingClientRect();
      cachedRect.width = r.width;
      cachedRect.height = r.height;
    };
    updateCanvasRect();
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && canvasRef.current) {
      resizeObserver = new ResizeObserver(updateCanvasRect);
      resizeObserver.observe(canvasRef.current);
    }
    window.addEventListener('resize', updateCanvasRect);

    const loop = (now: number) => {
      const rawDt = Math.max(0, (now - lastTime) / 1000);
      lastTime = now;

      if (document.hidden) {
        rafId = requestAnimationFrame(loop);
        return;
      }

      smoothedDt =
        rawDt <= 0.04
          ? smoothedDt * 0.35 + rawDt * 0.65
          : Math.min(rawDt, 0.033);
      const simDt = Math.min(0.033, smoothedDt);

      const liveGamepads = getConnectedGamepads();
      let gpSig = '';
      for (let i = 0; i < liveGamepads.length; i++) {
        if (i > 0) gpSig += '|';
        gpSig += `${liveGamepads[i].index}:${liveGamepads[i].label}`;
      }
      if (gpSig !== lastGamepadSig) {
        lastGamepadSig = gpSig;
        setGamepads(liveGamepads);
      }

      const resolved = resolveGamepadIndices(liveGamepads, mode, gamepadAssignRef.current);
      const gpP1 = gamepadPollerRef.current.pollSlot(resolved.p1GamepadIndex, now);
      const gpP2 = gamepadPollerRef.current.pollSlot(resolved.p2GamepadIndex, now);

      if ((gpP1.pausePressed || gpP2.pausePressed) && sim.roundPhase !== 'MATCH_OVER') {
        setConfirmStop(false);
        setPaused((prev) => !prev);
      }

      if (!pausedRef.current) {
        const kbInput: InputState = {
          left: heldRef.current.left,
          right: heldRef.current.right,
          up: heldRef.current.up,
          down: heldRef.current.down,
          justJab: edgeRef.current.justJab,
          justKick: edgeRef.current.justKick,
          justSpecial: edgeRef.current.justSpecial,
          justRage: edgeRef.current.justRage,
          justJump: edgeRef.current.justJump,
          justTaunt: edgeRef.current.justTaunt,
          dashLeft: edgeRef.current.dashLeft,
          dashRight: edgeRef.current.dashRight,
        };

        const kbP2Input: InputState = {
          left: heldP2Ref.current.left,
          right: heldP2Ref.current.right,
          up: heldP2Ref.current.up,
          down: heldP2Ref.current.down,
          justJab: edgeP2Ref.current.justJab,
          justKick: edgeP2Ref.current.justKick,
          justSpecial: edgeP2Ref.current.justSpecial,
          justRage: edgeP2Ref.current.justRage,
          justJump: edgeP2Ref.current.justJump,
          justTaunt: edgeP2Ref.current.justTaunt,
          dashLeft: edgeP2Ref.current.dashLeft,
          dashRight: edgeP2Ref.current.dashRight,
        };

        edgeRef.current.justJab = false;
        edgeRef.current.justKick = false;
        edgeRef.current.justSpecial = false;
        edgeRef.current.justRage = false;
        edgeRef.current.justJump = false;
        edgeRef.current.justTaunt = false;
        edgeRef.current.dashLeft = false;
        edgeRef.current.dashRight = false;

        edgeP2Ref.current.justJab = false;
        edgeP2Ref.current.justKick = false;
        edgeP2Ref.current.justSpecial = false;
        edgeP2Ref.current.justRage = false;
        edgeP2Ref.current.justJump = false;
        edgeP2Ref.current.justTaunt = false;
        edgeP2Ref.current.dashLeft = false;
        edgeP2Ref.current.dashRight = false;

        const input = mergeInputs(kbInput, gpP1.input);
        const p2Input = mergeInputs(kbP2Input, gpP2.input);

        const nextHud = sim.step(simDt, input, p2Input);
        const impacts = sim.consumeImpactEvents();
        if (impacts.length > 0) {
          for (let idx = 0; idx < impacts.length; idx++) {
            soundEngine.playDynamicImpact(impacts[idx]);
          }
        }
        if (nextHud) {
          setHud(nextHud);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(1.5, window.devicePixelRatio || 1);
        const targetW = Math.round(WORLD_W * dpr);
        const targetH = Math.round(WORLD_H * dpr);
        const ctx = canvas.getContext('2d', { alpha: false });
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'medium';
          }
        }
        if (ctx) {
          renderFightScene(ctx, sim, stageImagesRef.current, stageThemeRef.current);
        }

        // Sync compositor-only CSS aura overlays (<30% HP) directly to fighter world coordinates at 60fps
        if (cachedRect.width <= 0 || cachedRect.height <= 0) {
          updateCanvasRect();
        }
        if (cachedRect.width > 0 && cachedRect.height > 0) {
          const coverScale = Math.max(cachedRect.width / WORLD_W, cachedRect.height / WORLD_H);
          const offsetX = (cachedRect.width - WORLD_W * coverScale) * 0.5;
          const offsetY = (cachedRect.height - WORLD_H * coverScale) * 0.5;
          const clampedCamX = Math.max(WORLD_W * 0.42, Math.min(WORLD_W * 0.58, sim.camX));
          const totalScale = sim.camZoom * coverScale;
          const isCombatActive = sim.roundPhase === 'FIGHT';

          const syncAuraAnchor = (
            el: HTMLDivElement | null,
            fighter: { x: number; y: number; hp: number; maxHp: number }
          ) => {
            if (!el) return;
            const active = isCombatActive && fighter.hp > 0 && fighter.hp < fighter.maxHp * 0.3;
            if (!active) {
              el.style.opacity = '0';
              return;
            }
            const canvasX = WORLD_W * 0.5 + (fighter.x - clampedCamX) * sim.camZoom;
            const canvasY = WORLD_H * 0.5 + (fighter.y - 76 - WORLD_H * 0.5) * sim.camZoom;
            const screenX = offsetX + canvasX * coverScale;
            const screenY = offsetY + canvasY * coverScale;
            el.style.opacity = '1';
            el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) scale(${totalScale.toFixed(3)})`;
          };

          syncAuraAnchor(p1AuraAnchorRef.current, sim.p1);
          syncAuraAnchor(p2AuraAnchorRef.current, sim.p2);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateCanvasRect);
      soundEngine.stopVoiceLines();
    };
  }, [p1Profile, p2Profile, mode, difficulty, matchKey]);

  const handleRestartMatch = () => {
    soundEngine.stopVoiceLines();
    soundEngine.playMenuClick(true);
    lastVictorySfxKeyRef.current = '';
    setVictoryStep(0);
    setVictorySpeaking(false);
    setVictoryStartBeat(0);
    setVictoryReplayNonce(0);
    setConfirmStop(false);
    setPaused(false);
    if (effectiveStageMode === 'random') {
      rollRandomStage();
    }
    if (mode === 'VS_CPU' && hud.matchFinished && onRotateCpuRival) {
      const usedRivals = hud.roundResults
        .map((r) => r.p2Id)
        .filter((id): id is FighterId => Boolean(id));
      onRotateCpuRival([p1Profile.id, p2Profile.id, activeP2.id, ...usedRivals]);
    }
    setMatchKey((k) => k + 1);
  };

  const handleOpenStopDialog = () => {
    soundEngine.stopVoiceLines();
    soundEngine.playMenuClick(false);
    setPaused(true);
    setConfirmStop(true);
  };

  const p1MaxHp = hud.p1MaxHp || MAX_HP;
  const p2MaxHp = hud.p2MaxHp || MAX_HP;
  const p1HpPct = Math.max(0, Math.min(100, (hud.p1Hp / p1MaxHp) * 100));
  const p2HpPct = Math.max(0, Math.min(100, (hud.p2Hp / p2MaxHp) * 100));
  const p1RagePct = Math.max(0, Math.min(100, (hud.p1Rage / MAX_RAGE) * 100));
  const p2RagePct = Math.max(0, Math.min(100, (hud.p2Rage / MAX_RAGE) * 100));

  const p1LowHpAwakened =
    hud.p1Hp > 0 && hud.p1Hp < p1MaxHp * 0.3 && hud.roundPhase === 'FIGHT' && !hud.matchFinished;
  const p2LowHpAwakened =
    hud.p2Hp > 0 && hud.p2Hp < p2MaxHp * 0.3 && hud.roundPhase === 'FIGHT' && !hud.matchFinished;

  const [p1AwakenBurstKey, setP1AwakenBurstKey] = useState(0);
  const [p2AwakenBurstKey, setP2AwakenBurstKey] = useState(0);
  const prevLowHpAwakenedRef = useRef({ p1: false, p2: false });

  useEffect(() => {
    if (p1LowHpAwakened && !prevLowHpAwakenedRef.current.p1) {
      setP1AwakenBurstKey((k) => k + 1);
    }
    if (p2LowHpAwakened && !prevLowHpAwakenedRef.current.p2) {
      setP2AwakenBurstKey((k) => k + 1);
    }
    prevLowHpAwakenedRef.current = { p1: p1LowHpAwakened, p2: p2LowHpAwakened };
  }, [p1LowHpAwakened, p2LowHpAwakened]);

  const activeP2 = hud.p2Profile ?? p2Profile;

  const p1GokuForm = p1Profile.id === 'goku' ? getGokuFormForRound(hud.roundNumber) : undefined;
  const p2GokuForm = activeP2.id === 'goku' ? getGokuFormForRound(hud.roundNumber) : undefined;
  const p1DbInfinity = hud.roundNumber === 3 && isDragonBallFighter(p1Profile);
  const p2DbInfinity = hud.roundNumber === 3 && isDragonBallFighter(activeP2);

  const p1AuraHex =
    p1GokuForm === 'infinity' || p1DbInfinity ? '#38bdf8' : p1Profile.palette.aura;
  const p1CoreHex =
    p1GokuForm === 'infinity' || p1DbInfinity
      ? '#f8fafc'
      : p1GokuForm === 'ssj2'
      ? '#7dd3fc'
      : p1Profile.id === 'vegeta'
      ? '#fef08a'
      : p1Profile.palette.beamCore;

  const p2AuraHex =
    p2GokuForm === 'infinity' || p2DbInfinity ? '#38bdf8' : activeP2.palette.aura;
  const p2CoreHex =
    p2GokuForm === 'infinity' || p2DbInfinity
      ? '#f8fafc'
      : p2GokuForm === 'ssj2'
      ? '#7dd3fc'
      : activeP2.id === 'vegeta'
      ? '#fef08a'
      : activeP2.palette.beamCore;

  const p1HomeTheme = getHomeWorldTheme(p1Profile);
  const p2HomeTheme = getHomeWorldTheme(activeP2);
  const activeStageTheme: StageThemeId =
    effectiveStageMode === 'random'
      ? effectiveRandomStage
      : effectiveStageMode === 'p1'
      ? p1HomeTheme
      : effectiveStageMode === 'p2'
      ? p2HomeTheme
      : effectiveStageMode;
  const activeStageMeta = getStageThemeMeta(activeStageTheme);
  stageThemeRef.current = activeStageTheme;

  useEffect(() => {
    simRef.current?.setStageTheme(activeStageTheme);
  }, [activeStageTheme, matchKey]);

  useEffect(() => {
    simRef.current?.setWeatherMode(weatherMode);
  }, [weatherMode, matchKey]);

  const overallWinner =
    hud.p1Wins > hud.p2Wins
      ? 'p1'
      : hud.p2Wins > hud.p1Wins
      ? 'p2'
      : hud.p1TotalDamage >= hud.p2TotalDamage
      ? 'p1'
      : 'p2';

  const postFightWinnerId: FighterId = overallWinner === 'p1' ? p1Profile.id : activeP2.id;

  useEffect(() => {
    if (!hud.matchFinished) {
      setVictoryStep(0);
      setVictorySpeaking(false);
      setVictoryStartBeat(0);
      return;
    }

    const victoryProfile = getCharacterVictoryProfile(postFightWinnerId);
    const voiceProfile = getCharacterTaunt(postFightWinnerId);
    const lines = victoryProfile.dialogueSequence.map((beat) => beat.line);

    setVictorySpeaking(true);
    const stopSequence = soundEngine.playVictoryDialogueSequence(
      lines,
      voiceProfile.voicePitch,
      voiceProfile.voiceRate,
      (idx) => setVictoryStep(idx),
      victoryStartBeat,
      () => setVictorySpeaking(false)
    );

    return () => {
      stopSequence();
      setVictorySpeaking(false);
    };
  }, [hud.matchFinished, postFightWinnerId, matchKey, victoryReplayNonce, victoryStartBeat]);

  const handlePlayVictoryBeat = (beatIndex: number, withFanfare: boolean) => {
    if (withFanfare) {
      soundEngine.playCharacterVictory(postFightWinnerId, true);
    } else {
      soundEngine.playMenuClick(true);
    }
    setVictoryStartBeat(beatIndex);
    setVictoryStep(beatIndex);
    setVictoryReplayNonce((n) => n + 1);
  };

  return (
    <div className="relative w-full h-full bg-[#090b10] overflow-hidden select-none">
      {/* Isolated Full-Viewport Canvas */}
      <canvas
        ref={canvasRef}
        width={WORLD_W}
        height={WORLD_H}
        className="w-full h-full object-cover block"
      />

      {/* ON-CHARACTER CSS TRANSFORMATION AURA OVERLAY (Triggers below 30% HP during combat) */}
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
        <div
          ref={p1AuraAnchorRef}
          className="absolute left-0 top-0 w-0 h-0 transition-opacity duration-200"
          style={
            {
              opacity: p1LowHpAwakened ? 1 : 0,
              '--aura-color': p1AuraHex,
              '--aura-core': p1CoreHex,
            } as React.CSSProperties
          }
        >
          {p1LowHpAwakened && (
            <>
              <div key={`p1-flash-${p1AwakenBurstKey}`} className="aura-awaken-flash" />
              <div className="aura-outer-halo" />
              <div className="aura-flame-blade" />
              <div
                className="aura-flame-blade-side"
                style={{ left: '-62px', animationDelay: '-0.14s' }}
              />
              <div
                className="aura-flame-blade-side"
                style={{ left: '4px', animationDelay: '-0.27s' }}
              />
              <div className="aura-ground-ring" />
              <div
                className="aura-spark-arc"
                style={{ left: '-66px', top: '-44px', '--spark-rot': '-28deg' } as React.CSSProperties}
              />
              <div
                className="aura-spark-arc"
                style={{
                  left: '34px',
                  top: '-58px',
                  animationDelay: '-0.19s',
                  '--spark-rot': '32deg',
                } as React.CSSProperties}
              />
              <div
                className="aura-spark-arc"
                style={{
                  left: '-52px',
                  top: '22px',
                  animationDelay: '-0.31s',
                  '--spark-rot': '22deg',
                } as React.CSSProperties}
              />
              <div
                className="aura-spark-arc"
                style={{
                  left: '28px',
                  top: '16px',
                  animationDelay: '-0.09s',
                  '--spark-rot': '-24deg',
                } as React.CSSProperties}
              />
            </>
          )}
        </div>

        <div
          ref={p2AuraAnchorRef}
          className="absolute left-0 top-0 w-0 h-0 transition-opacity duration-200"
          style={
            {
              opacity: p2LowHpAwakened ? 1 : 0,
              '--aura-color': p2AuraHex,
              '--aura-core': p2CoreHex,
            } as React.CSSProperties
          }
        >
          {p2LowHpAwakened && (
            <>
              <div key={`p2-flash-${p2AwakenBurstKey}`} className="aura-awaken-flash" />
              <div className="aura-outer-halo" />
              <div className="aura-flame-blade" />
              <div
                className="aura-flame-blade-side"
                style={{ left: '-62px', animationDelay: '-0.14s' }}
              />
              <div
                className="aura-flame-blade-side"
                style={{ left: '4px', animationDelay: '-0.27s' }}
              />
              <div className="aura-ground-ring" />
              <div
                className="aura-spark-arc"
                style={{ left: '-66px', top: '-44px', '--spark-rot': '-28deg' } as React.CSSProperties}
              />
              <div
                className="aura-spark-arc"
                style={{
                  left: '34px',
                  top: '-58px',
                  animationDelay: '-0.19s',
                  '--spark-rot': '32deg',
                } as React.CSSProperties}
              />
              <div
                className="aura-spark-arc"
                style={{
                  left: '-52px',
                  top: '22px',
                  animationDelay: '-0.31s',
                  '--spark-rot': '22deg',
                } as React.CSSProperties}
              />
              <div
                className="aura-spark-arc"
                style={{
                  left: '28px',
                  top: '16px',
                  animationDelay: '-0.09s',
                  '--spark-rot': '-24deg',
                } as React.CSSProperties}
              />
            </>
          )}
        </div>
      </div>

      {/* TOP TEKKEN-STYLE HUD OVERLAY */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 px-4 md:px-8 pt-4">
        <div className="max-w-[1320px] mx-auto grid grid-cols-[1fr_auto_1fr] items-start gap-3 md:gap-6">
          {/* PLAYER 1 BAR */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`relative w-10 h-10 rounded-md overflow-hidden border shrink-0 bg-[#0d111a] transition-all ${
                    p1LowHpAwakened ? 'animate-portrait-aura border-2' : 'border-amber-400/70'
                  }`}
                  style={
                    p1LowHpAwakened
                      ? {
                          borderColor: p1AuraHex,
                          boxShadow: `0 0 18px ${p1AuraHex}, 0 0 8px ${p1CoreHex}`,
                        }
                      : undefined
                  }
                >
                  <FighterPortrait fighter={p1Profile} className="w-full h-full" gokuForm={p1GokuForm} />
                  {p1LowHpAwakened && (
                    <div
                      className="pointer-events-none absolute inset-0 mix-blend-screen"
                      style={{
                        background: `radial-gradient(circle at 50% 60%, transparent 35%, ${p1AuraHex}88 100%)`,
                      }}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-2xl md:text-3xl font-black tracking-wide uppercase text-white leading-none drop-shadow truncate">
                      {p1Profile.name}
                    </span>
                    <span
                      className={`text-[11px] font-semibold shrink-0 ${
                        p1Profile.team === 'HERO' ? 'text-sky-400' : 'text-rose-400'
                      }`}
                    >
                      {p1Profile.team === 'HERO' ? 'HERO' : 'VILLAIN'}
                    </span>
                    {p1GokuForm && (
                      <span
                        className={`text-[10px] font-mono-num font-bold uppercase tracking-wider shrink-0 ${
                          p1GokuForm === 'infinity'
                            ? 'text-sky-300'
                            : p1GokuForm === 'ssj2'
                            ? 'text-amber-300'
                            : 'text-amber-400/90'
                        }`}
                      >
                        · {p1GokuForm === 'infinity' ? 'INFINITY' : p1GokuForm.toUpperCase()}
                      </span>
                    )}
                    {!p1GokuForm && p1DbInfinity && (
                      <span className="text-[10px] font-mono-num font-bold uppercase tracking-wider shrink-0 text-sky-300">
                        · INFINITY POWER
                      </span>
                    )}
                    {p1LowHpAwakened && (
                      <span
                        className="text-[10px] font-mono-num font-bold uppercase tracking-wider shrink-0 animate-rage-pulse"
                        style={{ color: p1AuraHex }}
                      >
                        ·{' '}
                        {p1GokuForm === 'infinity' || p1DbInfinity
                          ? 'INFINITY SURGE'
                          : p1GokuForm === 'ssj2'
                          ? 'SSJ2 SURGE'
                          : p1Profile.id === 'goku' || p1Profile.id === 'vegeta'
                          ? 'SSJ SURGE'
                          : 'AWAKENED'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <span
                className={`font-mono-num text-xs drop-shadow shrink-0 ${
                  p1LowHpAwakened ? 'text-amber-300 font-bold' : 'text-slate-300'
                }`}
              >
                {hud.p1Hp}/{p1MaxHp}
              </span>
            </div>

            <div
              className={`relative h-5 bg-[#090b10]/90 border rounded-sm overflow-hidden transition-all ${
                p1LowHpAwakened ? 'border-amber-300/80' : 'border-white/20'
              }`}
              style={
                p1LowHpAwakened
                  ? { boxShadow: `0 0 16px ${p1Profile.palette.aura}66` }
                  : undefined
              }
            >
              <div
                className="absolute inset-y-0 right-0 bg-amber-300/85 transition-[width] duration-300 ease-out"
                style={{ width: `${p1HpPct}%` }}
              />
              <div
                className={`absolute inset-y-0 right-0 ${
                  p1LowHpAwakened
                    ? 'bg-gradient-to-l from-rose-500 via-amber-400 to-yellow-200 animate-hp-surge'
                    : 'bg-gradient-to-l from-emerald-400 via-lime-400 to-amber-400'
                }`}
                style={{ width: `${p1HpPct}%` }}
              />
            </div>

            {/* PLAYER 1 SPECIAL METER STATUS + PERSISTENT ROUND WIN GLOWING ICONS */}
            <div className="flex items-center justify-between gap-2 mt-0.5">
              <div
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm border text-[10px] font-mono-num font-bold tracking-wider uppercase transition-all ${
                  p1RagePct >= 100
                    ? 'bg-amber-400/20 border-amber-300 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.65)] animate-rage-pulse'
                    : 'bg-[#090b10]/80 border-sky-400/30 text-sky-200/90'
                }`}
                aria-label="Player 1 Special Move Meter status"
              >
                <Zap className={`w-3 h-3 ${p1RagePct >= 100 ? 'text-amber-300 fill-amber-300' : 'text-sky-400'}`} />
                <span>
                  {p1RagePct >= 100
                    ? soloKeyboardForP1
                      ? 'MAX FINAL POWER · SPACE'
                      : 'MAX FINAL POWER · R'
                    : `FINAL POWER ${hud.p1Rage}%`}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2" aria-label="Player 1 round wins">
                <span className="text-[10px] font-mono-num uppercase tracking-wider text-amber-300/85 mr-1">
                  {hud.p1Wins} {hud.p1Wins === 1 ? 'WIN' : 'WINS'}
                </span>
              {ROUNDS.map((r) => {
                const res = hud.roundResults.find((x) => x.roundNumber === r.roundNumber);
                const won = res?.winner === 'p1';
                const lost = res?.winner === 'p2';
                const draw = res?.winner === 'draw';
                const isCurrent = !res && hud.roundNumber === r.roundNumber && !hud.matchFinished;
                return (
                  <div
                    key={r.roundNumber}
                    title={`Round ${r.roundNumber} (${r.name}): ${
                      won ? 'Player 1 Won' : lost ? 'Rival Won' : draw ? 'Draw' : isCurrent ? 'In Progress' : 'Upcoming'
                    }`}
                    className={`relative w-7 h-7 rounded-full flex items-center justify-center border transition-all duration-300 ${
                      won
                        ? 'bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 border-amber-100 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.95)] animate-round-glow'
                        : lost
                        ? 'bg-[#090b10]/85 border-rose-500/30 text-rose-500/55'
                        : draw
                        ? 'bg-slate-800/90 border-slate-400/50 text-slate-300 shadow-[0_0_8px_rgba(148,163,184,0.45)]'
                        : isCurrent
                        ? 'bg-[#121826]/90 border-amber-400/75 text-amber-300/70 shadow-[0_0_10px_rgba(251,191,36,0.3)]'
                        : 'bg-[#090b10]/75 border-white/15 text-slate-600'
                    }`}
                  >
                    {won ? (
                      <Star className="w-3.5 h-3.5 fill-slate-950 stroke-slate-950" />
                    ) : lost ? (
                      <X className="w-3 h-3" />
                    ) : draw ? (
                      <Minus className="w-3 h-3" />
                    ) : (
                      <span className="font-mono-num text-[9px] font-bold">R{r.roundNumber}</span>
                    )}
                  </div>
                );
              })}
              </div>
            </div>
          </div>

          {/* CENTER TIMER & PERSISTENT ROUND HISTORY TRACKER */}
          <div className="flex flex-col items-center justify-center px-2 md:px-3 pt-0.5">
            <div className="font-mono-num text-4xl md:text-5xl font-bold text-white leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              {String(hud.timer).padStart(2, '0')}
            </div>

            {/* Persistent Round-by-Round History Track */}
            <div
              className="mt-1.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#090b10]/88 border border-white/15 shadow-lg"
              aria-label="Round win history tracker"
            >
              {ROUNDS.map((r, idx) => {
                const res = hud.roundResults.find((x) => x.roundNumber === r.roundNumber);
                const p1Won = res?.winner === 'p1';
                const p2Won = res?.winner === 'p2';
                const draw = res?.winner === 'draw';
                const isCurrent = !res && hud.roundNumber === r.roundNumber && !hud.matchFinished;

                return (
                  <React.Fragment key={r.roundNumber}>
                    <div
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full border text-[10px] font-mono-num font-bold transition-all ${
                        p1Won
                          ? 'bg-amber-400/20 border-amber-300 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.65)] animate-round-glow'
                          : p2Won
                          ? 'bg-rose-500/20 border-rose-400 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.65)] animate-round-glow'
                          : draw
                          ? 'bg-slate-600/25 border-slate-400 text-slate-200'
                          : isCurrent
                          ? 'bg-white/10 border-white/50 text-white'
                          : 'bg-transparent border-white/10 text-slate-500'
                      }`}
                    >
                      {p1Won ? (
                        <Crown className="w-3 h-3 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
                      ) : p2Won ? (
                        <Flame className="w-3 h-3 text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.9)]" />
                      ) : draw ? (
                        <Minus className="w-3 h-3 text-slate-300" />
                      ) : (
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isCurrent ? 'bg-amber-300 animate-pulse' : 'bg-slate-600'
                          }`}
                        />
                      )}
                      <span>R{r.roundNumber}</span>
                    </div>
                    {idx < ROUNDS.length - 1 && (
                      <span className="w-2 h-[1px] bg-white/15" aria-hidden="true" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <div className="mt-1 text-center">
              <div className="font-display text-sm md:text-base tracking-[0.16em] uppercase font-extrabold text-amber-400 leading-none">
                R{hud.roundNumber} · {hud.roundName}
              </div>
              <div className="text-[10px] font-mono-num uppercase tracking-widest text-slate-300 mt-0.5 truncate max-w-[200px] mx-auto">
                {activeStageMeta.shortName}
                {effectiveStageMode === 'random' ? ' (Auto)' : ''} · {DIFFICULTY_CONFIGS[difficulty].label}
              </div>
              <div className="mt-0.5 inline-flex items-center justify-center gap-1 text-[10px] font-mono-num uppercase tracking-wider text-sky-200/90">
                {hud.weatherKind === 'rain' ? (
                  <CloudRain className="w-3 h-3 text-sky-300 shrink-0" />
                ) : hud.weatherKind === 'snow' ? (
                  <Snowflake className="w-3 h-3 text-cyan-200 shrink-0" />
                ) : hud.weatherKind === 'sandstorm' ? (
                  <Wind className="w-3 h-3 text-amber-300 shrink-0" />
                ) : (
                  <Sun className="w-3 h-3 text-amber-200 shrink-0" />
                )}
                <span>
                  {getWeatherLabel(hud.weatherKind)}
                  {hud.weatherKind !== 'clear' ? ` · ${hud.weatherIntensity}%` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* PLAYER 2 (RIVAL CPU) BAR */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 flex-row-reverse">
              <div className="flex items-center gap-2.5 flex-row-reverse min-w-0">
                <div
                  className={`relative w-10 h-10 rounded-md overflow-hidden border shrink-0 bg-[#0d111a] transition-all ${
                    p2LowHpAwakened ? 'animate-portrait-aura border-2' : 'border-rose-500/70'
                  }`}
                  style={
                    p2LowHpAwakened
                      ? {
                          borderColor: p2AuraHex,
                          boxShadow: `0 0 18px ${p2AuraHex}, 0 0 8px ${p2CoreHex}`,
                        }
                      : undefined
                  }
                >
                  <FighterPortrait fighter={activeP2} className="w-full h-full" gokuForm={p2GokuForm} />
                  {p2LowHpAwakened && (
                    <div
                      className="pointer-events-none absolute inset-0 mix-blend-screen"
                      style={{
                        background: `radial-gradient(circle at 50% 60%, transparent 35%, ${p2AuraHex}88 100%)`,
                      }}
                    />
                  )}
                </div>
                <div className="min-w-0 text-right">
                  <div className="flex items-baseline gap-2 flex-row-reverse">
                    <span className="font-display text-2xl md:text-3xl font-black tracking-wide uppercase text-white leading-none drop-shadow truncate">
                      {activeP2.name}
                    </span>
                    <span
                      className={`text-[11px] font-semibold shrink-0 ${
                        mode === 'VS_P2'
                          ? 'text-sky-400'
                          : activeP2.team === 'HERO'
                          ? 'text-sky-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {mode === 'VS_P2'
                        ? 'P2 · FRIEND'
                        : activeP2.team === 'HERO'
                        ? 'HERO'
                        : 'VILLAIN'}
                    </span>
                    {p2GokuForm && (
                      <span
                        className={`text-[10px] font-mono-num font-bold uppercase tracking-wider shrink-0 ${
                          p2GokuForm === 'infinity'
                            ? 'text-sky-300'
                            : p2GokuForm === 'ssj2'
                            ? 'text-amber-300'
                            : 'text-amber-400/90'
                        }`}
                      >
                        {p2GokuForm === 'infinity' ? 'INFINITY' : p2GokuForm.toUpperCase()} ·
                      </span>
                    )}
                    {!p2GokuForm && p2DbInfinity && (
                      <span className="text-[10px] font-mono-num font-bold uppercase tracking-wider shrink-0 text-sky-300">
                        INFINITY POWER ·
                      </span>
                    )}
                    {p2LowHpAwakened && (
                      <span
                        className="text-[10px] font-mono-num font-bold uppercase tracking-wider shrink-0 animate-rage-pulse"
                        style={{ color: p2AuraHex }}
                      >
                        {p2GokuForm === 'infinity' || p2DbInfinity
                          ? 'INFINITY SURGE'
                          : p2GokuForm === 'ssj2'
                          ? 'SSJ2 SURGE'
                          : activeP2.id === 'goku' || activeP2.id === 'vegeta'
                          ? 'SSJ SURGE'
                          : 'AWAKENED'}{' '}
                        ·
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <span
                className={`font-mono-num text-xs drop-shadow shrink-0 ${
                  p2LowHpAwakened ? 'text-amber-300 font-bold' : 'text-slate-300'
                }`}
              >
                {hud.p2Hp}/{p2MaxHp}
              </span>
            </div>

            <div
              className={`relative h-5 bg-[#090b10]/90 border rounded-sm overflow-hidden transition-all ${
                p2LowHpAwakened ? 'border-amber-300/80' : 'border-white/20'
              }`}
              style={
                p2LowHpAwakened
                  ? { boxShadow: `0 0 16px ${activeP2.palette.aura}66` }
                  : undefined
              }
            >
              <div
                className="absolute inset-y-0 left-0 bg-amber-300/85 transition-[width] duration-300 ease-out"
                style={{ width: `${p2HpPct}%` }}
              />
              <div
                className={`absolute inset-y-0 left-0 ${
                  p2LowHpAwakened
                    ? 'bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-200 animate-hp-surge'
                    : 'bg-gradient-to-r from-rose-500 via-orange-500 to-amber-400'
                }`}
                style={{ width: `${p2HpPct}%` }}
              />
            </div>

            {/* PLAYER 2 PERSISTENT ROUND WIN GLOWING ICONS + SUPER STATUS */}
            <div className="flex items-center justify-between gap-2 mt-0.5">
              <div className="flex items-center justify-start gap-2" aria-label="Rival CPU round wins">
              {ROUNDS.map((r) => {
                const res = hud.roundResults.find((x) => x.roundNumber === r.roundNumber);
                const won = res?.winner === 'p2';
                const lost = res?.winner === 'p1';
                const draw = res?.winner === 'draw';
                const isCurrent = !res && hud.roundNumber === r.roundNumber && !hud.matchFinished;
                return (
                  <div
                    key={r.roundNumber}
                    title={`Round ${r.roundNumber} (${r.name}): ${
                      won ? 'Rival Won' : lost ? 'Player 1 Won' : draw ? 'Draw' : isCurrent ? 'In Progress' : 'Upcoming'
                    }`}
                    className={`relative w-7 h-7 rounded-full flex items-center justify-center border transition-all duration-300 ${
                      won
                        ? 'bg-gradient-to-br from-rose-400 via-rose-500 to-red-600 border-rose-200 text-white shadow-[0_0_16px_rgba(244,63,94,0.95)] animate-round-glow'
                        : lost
                        ? 'bg-[#090b10]/85 border-amber-400/25 text-amber-400/45'
                        : draw
                        ? 'bg-slate-800/90 border-slate-400/50 text-slate-300 shadow-[0_0_8px_rgba(148,163,184,0.45)]'
                        : isCurrent
                        ? 'bg-[#1a121b]/90 border-rose-400/75 text-rose-300/75 shadow-[0_0_10px_rgba(244,63,94,0.3)]'
                        : 'bg-[#090b10]/75 border-white/15 text-slate-600'
                    }`}
                  >
                    {won ? (
                      <Flame className="w-3.5 h-3.5 fill-white stroke-white" />
                    ) : lost ? (
                      <X className="w-3 h-3" />
                    ) : draw ? (
                      <Minus className="w-3 h-3" />
                    ) : (
                      <span className="font-mono-num text-[9px] font-bold">R{r.roundNumber}</span>
                    )}
                  </div>
                );
              })}
              <span className="text-[10px] font-mono-num uppercase tracking-wider text-rose-300/85 ml-1">
                {hud.p2Wins} {hud.p2Wins === 1 ? 'WIN' : 'WINS'}
              </span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm border text-[10px] font-mono-num font-bold tracking-wider uppercase transition-all ${
                  p2RagePct >= 100
                    ? 'bg-rose-500/25 border-rose-300 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.65)] animate-rage-pulse'
                    : 'bg-[#090b10]/80 border-purple-400/30 text-purple-200/90'
                }`}
                aria-label="Rival Special Move Meter status"
              >
                <span>
                  {p2RagePct >= 100
                    ? mode === 'VS_P2'
                      ? p2Gamepad
                        ? 'MAX FINAL POWER · R1/R2'
                        : 'MAX FINAL POWER · SPACE/U'
                      : 'MAX FINAL POWER'
                    : `FINAL POWER ${hud.p2Rage}%`}
                </span>
                <Zap className={`w-3 h-3 ${p2RagePct >= 100 ? 'text-rose-300 fill-rose-300' : 'text-purple-400'}`} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* VISUAL COMBO COUNTER (Increments on consecutive hits, resets after inactivity, highlights Max Final Power) */}
      {hud.p1Combo >= 1 && (() => {
        const p1AtMaxFinalPower = p1RagePct >= 100;
        const p1LowWindow = hud.p1ComboTimerPct <= 35;
        const p1SecLeft = ((hud.p1ComboTimerPct * COMBO_IDLE_TIMEOUT) / 100).toFixed(1);
        return (
          <div className="pointer-events-none absolute left-5 md:left-10 top-32 z-10 flex flex-col items-start">
            <div
              key={`p1-combo-${p1ComboPopKey}`}
              className={`animate-combo-pop min-w-[196px] md:min-w-[230px] px-3.5 py-2.5 bg-[#090b10]/94 border-l-4 border-y border-r rounded-r-lg shadow-2xl ${
                p1AtMaxFinalPower
                  ? 'border-l-amber-300 border-amber-400/60 shadow-[0_0_26px_rgba(251,191,36,0.45)]'
                  : hud.p1Combo >= 5
                  ? 'border-l-amber-400 border-amber-500/40 shadow-[0_0_18px_rgba(245,158,11,0.28)]'
                  : 'border-l-sky-400 border-white/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num font-bold uppercase tracking-wider">
                <span className={p1AtMaxFinalPower ? 'text-amber-300' : 'text-sky-300'}>
                  {getComboTierLabel(hud.p1Combo)}
                </span>
                {p1AtMaxFinalPower ? (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-amber-400/20 border border-amber-300/60 text-amber-200 animate-rage-pulse">
                    <Zap className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
                    MAX FINAL POWER
                  </span>
                ) : (
                  <span className="text-slate-400">BEST {hud.p1MaxCombo}x</span>
                )}
              </div>

              <div className="mt-1 flex items-baseline gap-2">
                <span
                  className={`font-display font-black italic tracking-tight leading-none font-mono-num drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] ${
                    hud.p1Combo >= 10
                      ? 'text-5xl md:text-6xl text-amber-300'
                      : hud.p1Combo >= 5
                      ? 'text-5xl text-amber-400'
                      : 'text-4xl md:text-5xl text-white'
                  }`}
                >
                  {hud.p1Combo}
                </span>
                <span className="font-display text-xl md:text-2xl font-extrabold uppercase tracking-wider text-amber-200 leading-none">
                  {hud.p1Combo === 1 ? 'HIT' : 'HITS COMBO'}
                </span>
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] font-mono-num font-bold">
                <span className="text-slate-100">{hud.p1ComboDmg} DMG</span>
                <span className={p1AtMaxFinalPower ? 'text-amber-300' : 'text-sky-300'}>
                  {p1AtMaxFinalPower ? 'FINAL POWER READY' : `${hud.p1Rage}% PWR`}
                </span>
              </div>

              {/* Engine-synced brief inactivity window countdown before reset */}
              <div className="mt-2">
                <div className="flex items-center justify-between text-[9px] font-mono-num uppercase tracking-wider text-slate-400 mb-0.5">
                  <span>{p1LowWindow ? 'Resetting…' : 'Combo Window'}</span>
                  <span className={p1LowWindow ? 'text-rose-300 font-bold' : 'text-amber-200'}>
                    {p1SecLeft}s
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-xs bg-slate-900/95 border border-white/15">
                  <div
                    className={`h-full origin-left transition-[width] duration-150 linear ${
                      p1LowWindow
                        ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                        : p1AtMaxFinalPower
                        ? 'bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-500'
                        : 'bg-gradient-to-r from-sky-400 to-amber-400'
                    }`}
                    style={{ width: `${hud.p1ComboTimerPct}%` }}
                  />
                </div>
              </div>
            </div>

            {p1Milestone && (
              <div
                key={`p1-milestone-${p1Milestone.key}`}
                className="mt-2.5 animate-combo-milestone px-3.5 py-1.5 bg-[#090b10]/95 border-2 border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.65)] flex items-center gap-2"
              >
                <Zap className="w-4 h-4 text-amber-300 shrink-0 fill-amber-300" />
                <div>
                  <div className="font-display text-xl md:text-2xl font-black tracking-wider uppercase text-amber-300 leading-none">
                    {p1Milestone.title}
                  </div>
                  <div className="font-mono-num text-[10px] font-bold tracking-[0.2em] uppercase text-amber-100/90 mt-0.5">
                    {p1Milestone.subtitle}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {hud.p2Combo >= 1 && (() => {
        const p2AtMaxFinalPower = p2RagePct >= 100;
        const p2LowWindow = hud.p2ComboTimerPct <= 35;
        const p2SecLeft = ((hud.p2ComboTimerPct * COMBO_IDLE_TIMEOUT) / 100).toFixed(1);
        return (
          <div className="pointer-events-none absolute right-5 md:right-10 top-32 z-10 flex flex-col items-end text-right">
            <div
              key={`p2-combo-${p2ComboPopKey}`}
              className={`animate-combo-pop min-w-[196px] md:min-w-[230px] px-3.5 py-2.5 bg-[#090b10]/94 border-r-4 border-y border-l rounded-l-lg shadow-2xl ${
                p2AtMaxFinalPower
                  ? 'border-r-rose-300 border-rose-400/60 shadow-[0_0_26px_rgba(244,63,94,0.45)]'
                  : hud.p2Combo >= 5
                  ? 'border-r-rose-400 border-rose-500/40 shadow-[0_0_18px_rgba(244,63,94,0.28)]'
                  : 'border-r-purple-400 border-white/15'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num font-bold uppercase tracking-wider">
                {p2AtMaxFinalPower ? (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-rose-500/20 border border-rose-300/60 text-rose-200 animate-rage-pulse">
                    <Zap className="w-2.5 h-2.5 fill-rose-300 text-rose-300" />
                    MAX FINAL POWER
                  </span>
                ) : (
                  <span className="text-slate-400">BEST {hud.p2MaxCombo}x</span>
                )}
                <span className={p2AtMaxFinalPower ? 'text-rose-300' : 'text-purple-300'}>
                  {getComboTierLabel(hud.p2Combo)}
                </span>
              </div>

              <div className="mt-1 flex items-baseline justify-end gap-2">
                <span className="font-display text-xl md:text-2xl font-extrabold uppercase tracking-wider text-rose-200 leading-none">
                  {hud.p2Combo === 1 ? 'HIT' : 'HITS COMBO'}
                </span>
                <span
                  className={`font-display font-black italic tracking-tight leading-none font-mono-num drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] ${
                    hud.p2Combo >= 10
                      ? 'text-5xl md:text-6xl text-rose-300'
                      : hud.p2Combo >= 5
                      ? 'text-5xl text-rose-400'
                      : 'text-4xl md:text-5xl text-white'
                  }`}
                >
                  {hud.p2Combo}
                </span>
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] font-mono-num font-bold">
                <span className={p2AtMaxFinalPower ? 'text-rose-300' : 'text-purple-300'}>
                  {p2AtMaxFinalPower ? 'FINAL POWER READY' : `${hud.p2Rage}% PWR`}
                </span>
                <span className="text-slate-100">{hud.p2ComboDmg} DMG</span>
              </div>

              {/* Engine-synced brief inactivity window countdown before reset */}
              <div className="mt-2">
                <div className="flex items-center justify-between text-[9px] font-mono-num uppercase tracking-wider text-slate-400 mb-0.5">
                  <span className={p2LowWindow ? 'text-amber-300 font-bold' : 'text-rose-200'}>
                    {p2SecLeft}s
                  </span>
                  <span>{p2LowWindow ? 'Resetting…' : 'Combo Window'}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-xs bg-slate-900/95 border border-white/15">
                  <div
                    className={`h-full ml-auto origin-right transition-[width] duration-150 linear ${
                      p2LowWindow
                        ? 'bg-gradient-to-l from-amber-400 to-rose-500'
                        : 'bg-gradient-to-l from-purple-400 to-rose-400'
                    }`}
                    style={{ width: `${hud.p2ComboTimerPct}%` }}
                  />
                </div>
              </div>
            </div>

            {p2Milestone && (
              <div
                key={`p2-milestone-${p2Milestone.key}`}
                className="mt-2.5 animate-combo-milestone px-3.5 py-1.5 bg-[#090b10]/95 border-2 border-rose-300 shadow-[0_0_24px_rgba(244,63,94,0.65)] flex items-center gap-2"
              >
                <div className="text-right">
                  <div className="font-display text-xl md:text-2xl font-black tracking-wider uppercase text-rose-300 leading-none">
                    {p2Milestone.title}
                  </div>
                  <div className="font-mono-num text-[10px] font-bold tracking-[0.2em] uppercase text-rose-100/90 mt-0.5">
                    {p2Milestone.subtitle}
                  </div>
                </div>
                <Zap className="w-4 h-4 text-rose-300 shrink-0 fill-rose-300" />
              </div>
            )}
          </div>
        );
      })()}

      {/* CENTER ROUND ('Round 1' / 'Round 2' / 'Final Round') & FIGHT / KO BANNER */}
      {hud.bannerText && !hud.matchFinished && (() => {
        const isRoundIntroBanner =
          hud.roundPhase === 'INTRO' && hud.bannerText !== 'FIGHT!';
        const isFinalRound = isRoundIntroBanner && hud.roundNumber === 3;
        const isRoundTwo = isRoundIntroBanner && hud.roundNumber === 2;

        return (
          <div
            key={hud.bannerKey}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6"
          >
            <div className="animate-banner-slam text-center">
              {isRoundIntroBanner ? (
                <div
                  className={`relative px-10 md:px-16 py-5 border-y-2 bg-[#090b10]/94 shadow-2xl ${
                    isFinalRound
                      ? 'border-sky-400 shadow-[0_0_48px_rgba(56,189,248,0.48)]'
                      : isRoundTwo
                      ? 'border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.38)]'
                      : 'border-sky-400 shadow-[0_0_38px_rgba(56,189,248,0.35)]'
                  }`}
                >
                  <div
                    className={`font-mono-num text-[11px] md:text-xs font-bold tracking-[0.34em] uppercase mb-1 ${
                      isFinalRound
                        ? 'text-sky-300'
                        : isRoundTwo
                        ? 'text-amber-300'
                        : 'text-sky-300'
                    }`}
                  >
                    {isFinalRound
                      ? 'Stage 03 · Infinity Surge'
                      : isRoundTwo
                      ? 'Stage 02 · Rising Intensity'
                      : 'Stage 01 · Opening Clash'}
                  </div>

                  <div
                    className={`font-display text-7xl md:text-9xl font-black tracking-wider uppercase leading-none drop-shadow-[0_6px_24px_rgba(0,0,0,0.95)] ${
                      isFinalRound
                        ? 'text-transparent bg-clip-text bg-gradient-to-b from-white via-sky-200 to-indigo-400'
                        : isRoundTwo
                        ? 'text-transparent bg-clip-text bg-gradient-to-b from-white via-amber-200 to-amber-500'
                        : 'text-transparent bg-clip-text bg-gradient-to-b from-white via-sky-100 to-sky-400'
                    }`}
                  >
                    {hud.bannerText}
                  </div>

                  {hud.bannerSubtext && (
                    <div className="mt-2 font-display text-lg md:text-2xl tracking-[0.22em] uppercase font-bold text-slate-200 drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]">
                      {hud.bannerSubtext}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="font-display text-6xl md:text-8xl font-black tracking-wider uppercase text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.95)]">
                    {hud.bannerText}
                  </div>
                  {hud.bannerSubtext && (
                    <div className="mt-1 font-display text-xl md:text-2xl tracking-[0.2em] uppercase font-bold text-amber-400 drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]">
                      {hud.bannerSubtext}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* UNIQUE CHARACTER SPECIAL MOVE CINEMATIC OVERLAY (CUT-IN + UNLEASH LETTERBOX) */}
      {hud.specialCinematic && !hud.matchFinished && (
        <div
          key={`special-cin-${hud.specialCinematic.key}-${hud.specialCinematic.phase}`}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between overflow-hidden"
        >
          {/* Top & Bottom Cinema Letterbox Bars */}
          <div
            className="h-9 md:h-12 w-full bg-black/92 border-b transition-all"
            style={{ borderColor: `${hud.specialCinematic.accentHex}66` }}
          />

          {hud.specialCinematic.phase === 'cutin' ? (
            <div className="my-auto w-full px-4 md:px-10 animate-cinematic-cutin">
              <div
                className={`max-w-4xl mx-auto relative overflow-hidden rounded-xl border-y-2 bg-[#070910]/94 shadow-2xl px-5 md:px-8 py-4 flex items-center gap-5 md:gap-7 ${
                  hud.specialCinematic.owner === 'p2' ? 'flex-row-reverse text-right' : ''
                }`}
                style={{
                  borderColor: hud.specialCinematic.accentHex,
                  boxShadow: `0 0 54px ${hud.specialCinematic.accentHex}55`,
                }}
              >
                {/* Glowing Diagonal Speed Accent */}
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    background: `linear-gradient(110deg, transparent 0%, ${hud.specialCinematic.accentHex} 45%, ${hud.specialCinematic.secondaryHex} 75%, transparent 100%)`,
                  }}
                />

                {/* Character Portrait Cut-In */}
                <div
                  className="relative z-10 w-24 h-24 md:w-32 md:h-32 rounded-xl overflow-hidden border-2 shrink-0 bg-[#0d111b] shadow-xl"
                  style={{
                    borderColor: hud.specialCinematic.accentHex,
                    boxShadow: `0 0 26px ${hud.specialCinematic.accentHex}88`,
                  }}
                >
                  <FighterPortrait
                    fighter={hud.specialCinematic.fighter}
                    className="w-full h-full"
                    gokuForm={
                      hud.specialCinematic.fighter.id === 'goku'
                        ? getGokuFormForRound(hud.roundNumber)
                        : undefined
                    }
                  />
                </div>

                {/* Move Name, Character Badge & Incantation */}
                <div className="relative z-10 min-w-0 flex-1">
                  <div
                    className={`flex items-center gap-2 text-[11px] md:text-xs font-mono-num font-bold tracking-[0.24em] uppercase ${
                      hud.specialCinematic.owner === 'p2' ? 'justify-end' : ''
                    }`}
                    style={{ color: hud.specialCinematic.secondaryHex }}
                  >
                    <Zap className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {hud.specialCinematic.fighter.name} · {hud.specialCinematic.badge}
                    </span>
                  </div>

                  <div
                    className="mt-1 font-display text-4xl sm:text-5xl md:text-6xl font-black tracking-wider uppercase leading-none drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] truncate"
                    style={{ color: hud.specialCinematic.accentHex }}
                  >
                    {hud.specialCinematic.moveName}
                  </div>

                  <p className="mt-2 text-sm md:text-base font-medium text-slate-100 italic leading-snug">
                    “{hud.specialCinematic.incantation}”
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-auto mb-3 flex justify-center px-4">
              <div
                className="px-5 py-1.5 rounded-md bg-[#090b10]/90 border text-center shadow-lg"
                style={{ borderColor: `${hud.specialCinematic.accentHex}99` }}
              >
                <span
                  className="font-display text-lg md:text-2xl font-black tracking-[0.22em] uppercase"
                  style={{ color: hud.specialCinematic.accentHex }}
                >
                  {hud.specialCinematic.fighter.name} · {hud.specialCinematic.moveName}!
                </span>
              </div>
            </div>
          )}

          <div
            className="h-9 md:h-12 w-full bg-black/92 border-t transition-all"
            style={{ borderColor: `${hud.specialCinematic.accentHex}66` }}
          />
        </div>
      )}

      {/* CHARACTER TAUNT VOICE LINE SPEECH BUBBLE */}
      {hud.tauntCallout && !hud.matchFinished && !hud.rageAnnouncement && (
        <div
          key={`taunt-callout-${hud.tauntCallout.key}`}
          className={`pointer-events-none absolute top-28 md:top-32 z-20 max-w-xs md:max-w-sm animate-combo-pop ${
            hud.tauntCallout.owner === 'p2' ? 'right-4 md:right-10' : 'left-4 md:left-10'
          }`}
        >
          <div
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#090b10]/92 border-2 shadow-2xl ${
              hud.tauntCallout.owner === 'p2' ? 'flex-row-reverse text-right' : ''
            }`}
            style={{
              borderColor: hud.tauntCallout.fighter.palette.aura,
              boxShadow: `0 0 22px ${hud.tauntCallout.fighter.palette.aura}44`,
            }}
          >
            <div
              className="w-10 h-10 rounded-lg overflow-hidden border shrink-0 bg-[#111622]"
              style={{ borderColor: hud.tauntCallout.fighter.palette.beamCore }}
            >
              <FighterPortrait
                fighter={hud.tauntCallout.fighter}
                className="w-full h-full"
                gokuForm={
                  hud.tauntCallout.fighter.id === 'goku'
                    ? getGokuFormForRound(hud.roundNumber)
                    : undefined
                }
              />
            </div>
            <div className="min-w-0">
              <div
                className={`flex items-center gap-1.5 text-[10px] font-mono-num uppercase tracking-wider font-bold ${
                  hud.tauntCallout.owner === 'p2' ? 'justify-end' : ''
                }`}
                style={{ color: hud.tauntCallout.fighter.palette.beamCore }}
              >
                <MessageSquareQuote className="w-3 h-3 shrink-0" />
                <span>
                  {hud.tauntCallout.fighter.name} · {hud.tauntCallout.badge}
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-100 font-medium leading-snug mt-0.5">
                “{hud.tauntCallout.line}”
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CHARACTER-SPECIFIC VICTORY CUT-IN STRIP (DURING ROUND_END VICTORY POSE) */}
      {hud.roundPhase === 'ROUND_END' && hud.victoryFighter && (
        <div
          key={`victory-cutin-${hud.roundNumber}-${hud.victoryFighter.id}`}
          className="pointer-events-none absolute inset-x-0 bottom-36 md:bottom-40 z-20 flex justify-center px-4 animate-banner-slam"
        >
          <div
            className="flex items-center gap-3.5 px-4 py-2.5 rounded-xl bg-[#090b10]/90 border-2 shadow-2xl max-w-xl"
            style={{ borderColor: hud.victoryFighter.palette.aura }}
          >
            <div
              className="w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 bg-[#111622]"
              style={{ borderColor: hud.victoryFighter.palette.beamCore }}
            >
              <FighterPortrait
                fighter={hud.victoryFighter}
                className="w-full h-full"
                gokuForm={
                  hud.victoryFighter.id === 'goku'
                    ? getGokuFormForRound(hud.roundNumber)
                    : undefined
                }
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="font-display text-xs md:text-sm font-black tracking-[0.2em] uppercase"
                  style={{ color: hud.victoryFighter.palette.beamCore }}
                >
                  {getCharacterVictoryProfile(hud.victoryFighter.id).poseTitle}
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-100 font-medium leading-snug mt-0.5 truncate">
                “{getCharacterVictoryProfile(hud.victoryFighter.id).dialogueSequence[0].line}”
              </p>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM RAGE METERS + PLAYSTATION TEKKEN 3 CONTROLLER HUD */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-4 md:px-8 pb-3.5">
        <div className="max-w-[1320px] mx-auto flex flex-col gap-2">
          {/* PlayStation Tekken 3 Style On-Screen Controls */}
          <div className="pointer-events-auto flex items-end justify-between gap-2">
            {/* LEFT: Classic PlayStation D-Pad Cross */}
            <div className="relative w-[108px] h-[108px] shrink-0 touch-none select-none" aria-label="PlayStation D-Pad">
              {/* Up / Jump */}
              <button
                type="button"
                title="Jump (Up Arrow)"
                onPointerDown={(e) => {
                  e.currentTarget.blur();
                  edgeRef.current.justJump = true;
                  heldRef.current.up = true;
                }}
                onClick={(e) => e.currentTarget.blur()}
                onPointerUp={() => (heldRef.current.up = false)}
                onPointerLeave={() => (heldRef.current.up = false)}
                onPointerCancel={() => (heldRef.current.up = false)}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-9 h-9 rounded-t-md bg-[#161a24]/92 hover:bg-[#23293a] border border-white/20 flex items-center justify-center active:scale-95 transition-transform cursor-pointer shadow-md touch-none select-none"
              >
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-slate-200" aria-hidden="true">
                  <path d="M8 3L13 11H3L8 3Z" />
                </svg>
              </button>

              {/* Left / Walk Back */}
              <button
                type="button"
                title="Move Left (Left Arrow)"
                onPointerDown={(e) => {
                  e.currentTarget.blur();
                  const now = performance.now();
                  if (!heldRef.current.left) {
                    if (lastTapRef.current.dir === 'left' && now - lastTapRef.current.time < 260) {
                      edgeRef.current.dashLeft = true;
                      lastTapRef.current.dir = null;
                    } else {
                      lastTapRef.current = { dir: 'left', time: now };
                    }
                  }
                  heldRef.current.left = true;
                }}
                onClick={(e) => e.currentTarget.blur()}
                onPointerUp={() => (heldRef.current.left = false)}
                onPointerLeave={() => (heldRef.current.left = false)}
                onPointerCancel={() => (heldRef.current.left = false)}
                className="absolute left-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-l-md bg-[#161a24]/92 hover:bg-[#23293a] border border-white/20 flex items-center justify-center active:scale-95 transition-transform cursor-pointer shadow-md touch-none select-none"
              >
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-slate-200" aria-hidden="true">
                  <path d="M3 8L11 3V13L3 8Z" />
                </svg>
              </button>

              {/* Center D-Pad Pivot */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-[#121620]/95 border border-white/10 rounded-xs flex items-center justify-center pointer-events-none">
                <div className="w-3 h-3 rounded-full bg-[#090b10] border border-white/15" />
              </div>

              {/* Right / Walk Forward */}
              <button
                type="button"
                title="Move Right (Right Arrow)"
                onPointerDown={(e) => {
                  e.currentTarget.blur();
                  const now = performance.now();
                  if (!heldRef.current.right) {
                    if (lastTapRef.current.dir === 'right' && now - lastTapRef.current.time < 260) {
                      edgeRef.current.dashRight = true;
                      lastTapRef.current.dir = null;
                    } else {
                      lastTapRef.current = { dir: 'right', time: now };
                    }
                  }
                  heldRef.current.right = true;
                }}
                onClick={(e) => e.currentTarget.blur()}
                onPointerUp={() => (heldRef.current.right = false)}
                onPointerLeave={() => (heldRef.current.right = false)}
                onPointerCancel={() => (heldRef.current.right = false)}
                className="absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-r-md bg-[#161a24]/92 hover:bg-[#23293a] border border-white/20 flex items-center justify-center active:scale-95 transition-transform cursor-pointer shadow-md touch-none select-none"
              >
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-slate-200" aria-hidden="true">
                  <path d="M13 8L5 3V13L13 8Z" />
                </svg>
              </button>

              {/* Down / Guard */}
              <button
                type="button"
                title="Guard / Block (Down Arrow / D)"
                onPointerDown={(e) => {
                  e.currentTarget.blur();
                  heldRef.current.down = true;
                }}
                onClick={(e) => e.currentTarget.blur()}
                onPointerUp={() => (heldRef.current.down = false)}
                onPointerLeave={() => (heldRef.current.down = false)}
                onPointerCancel={() => (heldRef.current.down = false)}
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-9 h-9 rounded-b-md bg-[#161a24]/92 hover:bg-[#23293a] border border-white/20 flex items-center justify-center active:scale-95 transition-transform cursor-pointer shadow-md touch-none select-none"
              >
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-slate-200" aria-hidden="true">
                  <path d="M8 13L3 5H13L8 13Z" />
                </svg>
              </button>
            </div>

            {/* CENTER: Match Controls — Mute, Home-World Stage Selector, Pause, and Stop (X) */}
            <div className="relative flex flex-wrap items-center justify-center gap-2 pb-1">
              {stageMenuOpen && (
                <div
                  className="absolute bottom-12 left-1/2 -translate-x-1/2 w-80 bg-[#111622] border border-white/15 rounded-xl p-2 shadow-2xl z-30"
                  role="menu"
                  aria-label="Select battle background theme"
                >
                  <div className="px-2 py-1 text-[10px] font-mono-num uppercase tracking-wider text-slate-400">
                    Stage Rotation
                  </div>
                  <div className="grid grid-cols-[1fr_auto] gap-1.5 mb-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        soundEngine.playMenuClick(false);
                        setEffectiveStageMode('random');
                        rollRandomStage();
                        setStageMenuOpen(false);
                      }}
                      className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer flex items-center gap-2 ${
                        effectiveStageMode === 'random'
                          ? 'bg-emerald-500/15 border-emerald-400/70 text-emerald-100'
                          : 'bg-[#0b1019] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <Shuffle className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono-num uppercase text-emerald-300">
                          Auto Cycle
                        </div>
                        <div className="text-xs font-semibold truncate">
                          Random Between Matches
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        soundEngine.playMenuClick(false);
                        setEffectiveStageMode('random');
                        rollRandomStage();
                      }}
                      title="Roll a different random stage now"
                      className="px-2.5 py-2 rounded-lg border border-white/15 bg-[#0b1019] hover:border-sky-400/60 text-sky-200 text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3 shrink-0" />
                      <span>Shuffle</span>
                    </button>
                  </div>

                  <div className="px-2 py-1 border-t border-white/10 text-[10px] font-mono-num uppercase tracking-wider text-slate-400">
                    Character Home Worlds
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 mb-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        soundEngine.playMenuClick(false);
                        setEffectiveStageMode('p1');
                        setStageMenuOpen(false);
                      }}
                      className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        effectiveStageMode === 'p1'
                          ? 'bg-amber-500/15 border-amber-400/70 text-amber-200'
                          : 'bg-[#0b1019] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div className="text-[10px] font-mono-num uppercase text-amber-300">P1 Home</div>
                      <div className="text-xs font-semibold truncate">{p1Profile.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {getStageThemeMeta(p1HomeTheme).shortName}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        soundEngine.playMenuClick(false);
                        setEffectiveStageMode('p2');
                        setStageMenuOpen(false);
                      }}
                      className={`px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        effectiveStageMode === 'p2'
                          ? 'bg-rose-500/15 border-rose-400/70 text-rose-200'
                          : 'bg-[#0b1019] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div className="text-[10px] font-mono-num uppercase text-rose-300">Rival Home</div>
                      <div className="text-xs font-semibold truncate">{activeP2.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {getStageThemeMeta(p2HomeTheme).shortName}
                      </div>
                    </button>
                  </div>

                  <div className="px-2 py-1 border-t border-white/10 text-[10px] font-mono-num uppercase tracking-wider text-slate-400">
                    Stage Visual Themes ({STAGE_THEMES.length})
                  </div>
                  <div className="space-y-1 max-h-52 overflow-y-auto">
                    {STAGE_THEMES.map((theme) => {
                      const isSelected = effectiveStageMode === theme.id;
                      const isActiveNow = activeStageTheme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            soundEngine.playMenuClick(false);
                            setEffectiveStageMode(theme.id);
                            setStageMenuOpen(false);
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-sky-500/15 border-sky-400/70 text-white'
                              : isActiveNow
                              ? 'bg-emerald-500/10 border-emerald-400/35 text-emerald-100'
                              : 'bg-transparent border-transparent hover:bg-white/5 text-slate-200'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{theme.name}</div>
                            <div className="text-[10px] text-slate-400 truncate">{theme.worlds}</div>
                          </div>
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: theme.accentColor }}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-2 pt-2 border-t border-white/10">
                    <div className="px-2 pb-1 text-[10px] font-mono-num uppercase tracking-wider text-slate-400">
                      Battlefield Weather
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {(
                        [
                          { id: 'auto', label: 'Auto' },
                          { id: 'rain', label: 'Rain' },
                          { id: 'snow', label: 'Snow' },
                          { id: 'sandstorm', label: 'Sand' },
                          { id: 'clear', label: 'Clear' },
                        ] as const
                      ).map((opt) => {
                        const active = weatherMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              soundEngine.playMenuClick(false);
                              setWeatherMode(opt.id);
                            }}
                            className={`px-1.5 py-1.5 rounded-md border text-[10px] font-mono-num font-bold uppercase transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                                : 'bg-[#0b1019] border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/25'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMute();
                }}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                title={muted ? 'Unmute Audio' : 'Mute Audio'}
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#141822]/92 border border-white/15 text-slate-200 hover:border-amber-400/60 transition-colors cursor-pointer shrink-0"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  soundEngine.playMenuClick(false);
                  setStageMenuOpen((open) => !open);
                }}
                aria-expanded={stageMenuOpen}
                aria-label="Change background stage theme"
                title={`Stage Theme: ${activeStageMeta.name}${
                  effectiveStageMode === 'random' ? ' (Auto-cycles between matches)' : ''
                }`}
                className={`h-10 px-3 flex items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  stageMenuOpen
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-[#141822]/92 border-white/15 text-slate-100 hover:border-sky-400/60'
                }`}
              >
                {effectiveStageMode === 'random' ? (
                  <Shuffle className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                ) : (
                  <Layers className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                )}
                <span>{activeStageMeta.shortName}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${stageMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  soundEngine.playMenuClick(false);
                  setStageMenuOpen(false);
                  setConfirmStop(false);
                  setPaused(true);
                  setShowKeysModal(true);
                }}
                aria-label="Show fighting keys and controls"
                title="Fight Keys & Controls"
                className="h-10 px-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#141822]/92 border border-white/15 text-sky-200 hover:border-sky-400/60 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Keyboard className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>Keys</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  soundEngine.playMenuClick(false);
                  setStageMenuOpen(false);
                  setConfirmStop(false);
                  setPaused((p) => !p);
                }}
                aria-label={paused ? 'Resume match' : 'Pause match'}
                title="Pause / Resume Match (Esc)"
                className={`h-10 px-3.5 flex items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  paused && !confirmStop
                    ? 'bg-amber-500 border-amber-300 text-slate-950'
                    : 'bg-[#141822]/92 border-white/15 text-slate-100 hover:border-amber-400/60'
                }`}
              >
                {paused && !confirmStop ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                <span>{paused && !confirmStop ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setStageMenuOpen(false);
                  handleOpenStopDialog();
                }}
                aria-label="Stop and exit match"
                title="Stop Game & Exit"
                className="h-10 px-3.5 flex items-center justify-center gap-1.5 rounded-lg bg-[#1c1218]/92 hover:bg-rose-600/25 border border-rose-400/40 text-rose-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <X className="w-4 h-4" />
                <span>Stop</span>
              </button>
            </div>

            {/* RIGHT: Classic PlayStation Tekken 3 Diamond (△ □ ○ ✕) + Taunt (T) & R1 Ultimate */}
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              {/* Top Action Row: Taunt (T) + R1 Shoulder Button for 100% Super Move */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title="Character Taunt: Voice Line & Pose (T)"
                  aria-label="Taunt (T key)"
                  onPointerDown={(e) => {
                    e.currentTarget.blur();
                    edgeRef.current.justTaunt = true;
                  }}
                  onClick={(e) => e.currentTarget.blur()}
                  className="h-7 px-2.5 rounded-t-lg rounded-b-sm border border-cyan-400/55 bg-[#141822]/92 hover:bg-cyan-500/15 hover:border-cyan-300 text-cyan-200 flex items-center gap-1.5 text-[11px] font-mono-num font-bold tracking-wider uppercase active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>T</span>
                  <MessageSquareQuote className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span>Taunt</span>
                </button>

                <button
                  type="button"
                  title={`Special Move: ${p1Profile.rageArtName} (Press Space when Special Meter reaches 100%)`}
                  onPointerDown={(e) => {
                    e.currentTarget.blur();
                    edgeRef.current.justRage = true;
                  }}
                  onClick={(e) => e.currentTarget.blur()}
                  disabled={p1RagePct < 100}
                  className={`h-7 px-3 rounded-t-lg rounded-b-sm border flex items-center gap-1.5 text-[11px] font-mono-num font-bold tracking-wider uppercase active:scale-95 transition-all cursor-pointer whitespace-nowrap ${
                    p1RagePct >= 100
                      ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 border-amber-200 text-slate-950 animate-rage-pulse shadow-[0_0_18px_rgba(251,191,36,0.65)]'
                      : 'bg-[#141822]/85 border-white/15 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span>{soloKeyboardForP1 ? 'SPACE' : 'R KEY'}</span>
                  <Zap className={`w-3.5 h-3.5 ${p1RagePct >= 100 ? 'fill-slate-950' : ''}`} />
                  <span>
                    {p1RagePct >= 100 ? p1Profile.rageArtName : `Special ${hud.p1Rage}%`}
                  </span>
                </button>
              </div>

              {/* PS Diamond 4-Button Cluster */}
              <div className="relative w-[114px] h-[108px] touch-none select-none" aria-label="PlayStation Action Buttons">
                {/* TOP: Triangle (Green) — Kick / Launcher */}
                <button
                  type="button"
                  title={soloKeyboardForP1 ? 'Triangle · Kick / Launcher (W)' : 'P1 Kick / Launcher (G)'}
                  onPointerDown={(e) => {
                    e.currentTarget.blur();
                    edgeRef.current.justKick = true;
                  }}
                  onClick={(e) => e.currentTarget.blur()}
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#161a24]/95 hover:bg-[#222838] border border-emerald-400/55 shadow-md flex flex-col items-center justify-center active:scale-90 transition-transform cursor-pointer touch-none select-none"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-emerald-400 fill-none" strokeWidth="2.4" aria-hidden="true">
                    <polygon points="12,4 20,19 4,19" strokeLinejoin="round" />
                  </svg>
                  <span className="text-[8px] font-mono-num font-bold text-emerald-200 leading-none -mt-0.5">
                    {soloKeyboardForP1 ? 'W' : 'G'}
                  </span>
                </button>

                {/* LEFT: Square (Pink) — Attack / Punch Combo */}
                <button
                  type="button"
                  title={soloKeyboardForP1 ? 'Square · Attack / Punch (A)' : 'P1 Attack / Punch (F)'}
                  onPointerDown={(e) => {
                    e.currentTarget.blur();
                    edgeRef.current.justJab = true;
                  }}
                  onClick={(e) => e.currentTarget.blur()}
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#161a24]/95 hover:bg-[#222838] border border-pink-400/55 shadow-md flex flex-col items-center justify-center active:scale-90 transition-transform cursor-pointer touch-none select-none"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-pink-400 fill-none" strokeWidth="2.4" aria-hidden="true">
                    <rect x="4" y="4" width="16" height="16" rx="1.5" />
                  </svg>
                  <span className="text-[8px] font-mono-num font-bold text-pink-200 leading-none mt-0.5">
                    {soloKeyboardForP1 ? 'A' : 'F'}
                  </span>
                </button>

                {/* RIGHT: Circle (Red) — Guard / Bachna */}
                <button
                  type="button"
                  title={soloKeyboardForP1 ? 'Circle · Guard / Block (Hold D)' : 'P1 Guard / Block (Hold S)'}
                  onPointerDown={(e) => {
                    e.currentTarget.blur();
                    heldRef.current.down = true;
                  }}
                  onClick={(e) => e.currentTarget.blur()}
                  onPointerUp={() => (heldRef.current.down = false)}
                  onPointerLeave={() => (heldRef.current.down = false)}
                  onPointerCancel={() => (heldRef.current.down = false)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#161a24]/95 hover:bg-[#222838] border border-rose-400/60 shadow-md flex flex-col items-center justify-center active:scale-90 transition-transform cursor-pointer touch-none select-none"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-rose-400 fill-none" strokeWidth="2.4" aria-hidden="true">
                    <circle cx="12" cy="12" r="8" />
                  </svg>
                  <span className="text-[8px] font-mono-num font-bold text-rose-200 leading-none">
                    {soloKeyboardForP1 ? 'D' : 'S'}
                  </span>
                </button>

                {/* BOTTOM: Cross (Blue) — Special Attack */}
                <button
                  type="button"
                  title={`Cross · Special: ${p1Profile.specialName} (${soloKeyboardForP1 ? 'S' : 'H'})`}
                  onPointerDown={(e) => {
                    e.currentTarget.blur();
                    edgeRef.current.justSpecial = true;
                  }}
                  onClick={(e) => e.currentTarget.blur()}
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#161a24]/95 hover:bg-[#222838] border border-sky-400/60 shadow-md flex flex-col items-center justify-center active:scale-90 transition-transform cursor-pointer touch-none select-none"
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-sky-400 fill-none" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <line x1="5" y1="5" x2="19" y2="19" />
                    <line x1="19" y1="5" x2="5" y2="19" />
                  </svg>
                  <span className="text-[8px] font-mono-num font-bold text-sky-200 leading-none mt-0.5">
                    {soloKeyboardForP1 ? 'S' : 'H'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* 2P Friend Quick Input Hint Strip (Joystick / 2nd Keyboard / Split Keyboard) */}
          {mode === 'VS_P2' && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1 rounded-md bg-[#090b10]/85 border border-white/10 text-[10px] font-mono-num text-slate-300">
              <span>
                <strong className="text-amber-300">
                  P1 ({p1Gamepad ? p1Gamepad.label : 'Keyboard'}):
                </strong>{' '}
                {p1Gamepad
                  ? 'Stick/D-Pad Move · □/△/✕ Combat · ○ Guard · R1 Max Power'
                  : soloKeyboardForP1
                  ? '←/→ Move · ↑ Jump · ↓/D Guard · A/W/S Combat · Space Max Power · T Taunt'
                  : 'A/D Move · W Jump · S Guard · F/G/H Combat · R Max Power · T Taunt'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                {p2Gamepad && <Gamepad2 className="w-3 h-3 text-emerald-400 shrink-0" />}
                <span>
                  <strong className="text-sky-300">
                    P2 Friend ({p2Gamepad ? p2Gamepad.label : '2nd / Split Keyboard'}):
                  </strong>{' '}
                  {p2Gamepad
                    ? 'Stick/D-Pad Move · □/△/✕ Combat · ○ Guard · R1 Max Power · Start Pause'
                    : '←/→ Move · ↑ Jump · ↓ Guard · J/K/L or Num1-3 Combat · Space/U/Num0 Max Power'}
                </span>
              </span>
            </div>
          )}

          {/* Dual Special Move Meters (fill on dealing or taking damage; 100% unlocks character's cinematic Special Move) */}
          <div className="flex items-end justify-between gap-4">
            <div className="w-60 md:w-80">
              <div className="flex items-center justify-between text-[11px] font-mono-num mb-1">
                <span
                  className={
                    p1RagePct >= 100
                      ? 'text-amber-300 font-bold tracking-wider animate-rage-pulse truncate'
                      : 'text-sky-200 font-semibold tracking-wider truncate'
                  }
                >
                  {p1RagePct >= 100
                    ? `MAX FINAL POWER · ${soloKeyboardForP1 ? 'SPACE' : 'R'}: ${p1Profile.rageArtName.toUpperCase()}`
                    : `FINAL POWER · ${p1Profile.rageArtName.toUpperCase()}`}
                </span>
                <span
                  className={`font-bold shrink-0 ml-2 ${
                    p1RagePct >= 100 ? 'text-amber-300' : 'text-slate-200'
                  }`}
                >
                  {hud.p1Rage}%
                </span>
              </div>
              <button
                type="button"
                disabled={p1RagePct < 100}
                onPointerDown={(e) => {
                  e.currentTarget.blur();
                  if (p1RagePct >= 100) edgeRef.current.justRage = true;
                }}
                onClick={(e) => e.currentTarget.blur()}
                title={
                  p1RagePct >= 100
                    ? `Trigger Special Move: ${p1Profile.rageArtName}`
                    : 'Deal or take damage to charge Special Move Meter to 100%'
                }
                aria-label="Player 1 Special Move Meter"
                className={`pointer-events-auto relative block w-full h-3.5 bg-[#090b10]/95 border rounded-xs overflow-hidden transition-all ${
                  p1RagePct >= 100
                    ? 'border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.75)] cursor-pointer'
                    : 'border-white/25 cursor-default'
                }`}
              >
                <div
                  className={`h-full transition-[width] duration-150 ease-out ${
                    p1RagePct >= 100
                      ? 'bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-500 animate-rage-pulse'
                      : 'bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400'
                  }`}
                  style={{ width: `${p1RagePct}%` }}
                />
                {/* 25% / 50% / 75% segment dividers */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-4">
                  <div className="border-r border-black/45" />
                  <div className="border-r border-black/45" />
                  <div className="border-r border-black/45" />
                  <div />
                </div>
              </button>
            </div>

            <div className="w-60 md:w-80">
              <div className="flex items-center justify-between text-[11px] font-mono-num mb-1 flex-row-reverse">
                <span
                  className={
                    p2RagePct >= 100
                      ? 'text-rose-300 font-bold tracking-wider animate-rage-pulse truncate'
                      : 'text-purple-200 font-semibold tracking-wider truncate'
                  }
                >
                  {p2RagePct >= 100
                    ? `MAX FINAL POWER: ${activeP2.rageArtName.toUpperCase()}`
                    : `${mode === 'VS_P2' ? 'P2 FRIEND' : 'RIVAL'} FINAL POWER · ${activeP2.rageArtName.toUpperCase()}`}
                </span>
                <span
                  className={`font-bold shrink-0 mr-2 ${
                    p2RagePct >= 100 ? 'text-rose-300' : 'text-slate-200'
                  }`}
                >
                  {hud.p2Rage}%
                </span>
              </div>
              <div
                className={`relative h-3.5 bg-[#090b10]/95 border rounded-xs overflow-hidden ${
                  p2RagePct >= 100
                    ? 'border-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.7)]'
                    : 'border-white/25'
                }`}
              >
                <div
                  className={`h-full ml-auto transition-[width] duration-150 ease-out ${
                    p2RagePct >= 100
                      ? 'bg-gradient-to-l from-rose-300 via-rose-500 to-purple-500 animate-rage-pulse'
                      : 'bg-gradient-to-l from-rose-500 via-fuchsia-500 to-purple-500'
                  }`}
                  style={{ width: `${p2RagePct}%` }}
                />
                {/* 25% / 50% / 75% segment dividers */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-4">
                  <div className="border-r border-black/45" />
                  <div className="border-r border-black/45" />
                  <div className="border-r border-black/45" />
                  <div />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STOP GAME CONFIRMATION MODAL (Triggered via X / Stop button) */}
      {confirmStop && !hud.matchFinished && (
        <div className="absolute inset-0 z-30 bg-[#090b10]/85 flex items-center justify-center p-6">
          <div className="w-full max-w-sm bg-[#111622] border border-rose-500/35 rounded-xl p-6 shadow-2xl">
            <h2 className="font-display text-4xl font-black tracking-wider uppercase text-white">
              Stop Match?
            </h2>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              End Round {hud.roundNumber} ({p1Profile.name} vs {activeP2.name}) and return to the menu?
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onQuitToTitle}
                className="w-full py-2.5 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Stop Game &amp; Exit to Title</span>
              </button>
              <button
                type="button"
                onClick={onChangeFighters}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1a2030] hover:bg-[#232b40] text-slate-100 font-medium text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Stop &amp; Change Fighters</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmStop(false);
                  setPaused(false);
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Resume Fight</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      {paused && !confirmStop && !hud.matchFinished && (
        <div className="absolute inset-0 z-30 bg-[#090b10]/85 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#111622] border border-white/12 rounded-xl p-6 shadow-2xl">
            <h2 className="font-display text-4xl font-black tracking-wider uppercase text-white">
              Match Paused
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Round {hud.roundNumber} · {hud.roundName} · {DIFFICULTY_CONFIGS[difficulty].label} Stage — {p1Profile.name} vs{' '}
              {activeP2.name}
            </p>

            {mode !== 'VS_P2' ? (
              <div className="mt-5 py-3 border-y border-white/8 text-xs text-slate-300 space-y-1.5 font-mono-num">
                <div className="flex justify-between">
                  <span className="text-slate-400">Move / Jump</span>
                  <span>← / → Move (Double-tap Dash) · ↑ Jump</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Attack / Punch</span>
                  <span>A (Combo A-A-A)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Kick / Launcher</span>
                  <span>W</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Special / Guard</span>
                  <span>S Special · Hold D Guard</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Super Move / Ultimate</span>
                  <span>Space (at 100% Super Meter)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Character Taunt</span>
                  <span>T (Voice Line &amp; Pose)</span>
                </div>
                {p1Gamepad && (
                  <div className="pt-1.5 border-t border-white/6 text-[11px] text-emerald-300">
                    Joystick Active ({p1Gamepad.label}): Stick/D-Pad Move · □/X Punch · △/Y Kick · ✕/A Special · ○ Guard · R1/R2 Max Power
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 py-3 border-y border-white/8 text-xs text-slate-300 space-y-2 font-mono-num">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold text-amber-300 uppercase">
                    Player 1 ({p1Gamepad ? p1Gamepad.label : 'Keyboard'})
                  </div>
                  {gamepads.length === 1 && onChangeGamepadAssign && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playMenuClick(false);
                        onChangeGamepadAssign(p1GamepadIndex !== null ? 'p2' : 'p1');
                      }}
                      className="px-2 py-0.5 rounded-xs bg-sky-500/20 border border-sky-400/50 text-[10px] font-bold text-sky-200 cursor-pointer hover:bg-sky-500/30"
                    >
                      Swap Joystick to {p1GamepadIndex !== null ? 'P2' : 'P1'}
                    </button>
                  )}
                </div>
                {p1Gamepad ? (
                  <div className="text-[11px] text-emerald-200">
                    Stick/D-Pad Move · □/X Punch · △/Y Kick · ✕/A Special · ○/Down Guard · R1/R2 Max Power · Start Pause
                  </div>
                ) : soloKeyboardForP1 ? (
                  <div className="text-[11px] text-slate-300">
                    ←/→ Move · ↑ Jump · ↓/D Guard · A Punch · W Kick · S Special · Space Max Power · T Taunt
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-300">
                    A/D Move (2x Dash) · W Jump · S Guard · F Punch · G Kick · H Special · R Max Power · T Taunt
                  </div>
                )}

                <div className="pt-1.5 border-t border-white/6 text-[11px] font-bold text-sky-300 uppercase">
                  Player 2 Friend ({p2Gamepad ? p2Gamepad.label : '2nd / Split Keyboard'})
                </div>
                {p2Gamepad ? (
                  <div className="text-[11px] text-emerald-200">
                    Stick/D-Pad Move · □/X Punch · △/Y Kick · ✕/A Special · ○/Down Guard · R1/R2 Max Power · Start Pause
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-300">
                    ←/→ Move (2x Dash) · ↑ Jump · ↓ Guard · J/Num1 Punch · K/Num2 Kick · L/Num3 Special · Space/U/Num0 Max Power
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Resume Fight</span>
              </button>
              <button
                type="button"
                onClick={handleRestartMatch}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1a2030] hover:bg-[#232b40] text-slate-100 font-medium text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart 3-Round Match</span>
              </button>
              <button
                type="button"
                onClick={onChangeFighters}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1a2030] hover:bg-[#232b40] text-slate-100 font-medium text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Change Fighters</span>
              </button>
              <button
                type="button"
                onClick={onQuitToTitle}
                className="w-full py-2.5 px-4 rounded-lg bg-rose-600/15 hover:bg-rose-600/30 border border-rose-500/35 text-rose-200 font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Stop Game &amp; Exit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FINAL 3-ROUND MATCH SUMMARY OVERLAY (AFTER ROUND 3 ENDS) */}
      {hud.matchFinished && (() => {
        const winningProfile = overallWinner === 'p1' ? p1Profile : activeP2;
        const victoryMeta = getCharacterVictoryProfile(winningProfile.id);
        const totalBeats = victoryMeta.dialogueSequence.length;
        const safeStep = Math.max(0, Math.min(totalBeats - 1, victoryStep));
        const activeBeat = victoryMeta.dialogueSequence[safeStep];
        return (
          <div className="absolute inset-0 z-30 bg-[#090b10]/82 flex items-center justify-center p-4 md:p-6">
            <div
              className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#111622]/96 border rounded-xl p-5 md:p-7 shadow-2xl"
              style={{ borderColor: `${winningProfile.palette.aura}88` }}
            >
              <div className="text-center">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-amber-400">
                  3-Round Tournament Complete · {DIFFICULTY_CONFIGS[difficulty].label} Stage
                </p>
                <h2
                  className={`font-display text-5xl md:text-6xl font-black tracking-wider uppercase mt-1 leading-none ${
                    overallWinner === 'p1' ? 'text-amber-400' : 'text-rose-500'
                  }`}
                >
                  {mode === 'VS_P2'
                    ? overallWinner === 'p1'
                      ? 'Player 1 Wins!'
                      : 'Player 2 (Friend) Wins!'
                    : overallWinner === 'p1'
                    ? 'You Are Win!'
                    : 'You Lose!'}
                </h2>
                <p className="text-sm text-slate-300 mt-1.5">
                  {mode === 'VS_P2'
                    ? overallWinner === 'p1'
                      ? `Player 1 (${p1Profile.name}) defeated Player 2 / Friend (${activeP2.name}) (${hud.p1Wins}–${hud.p2Wins})`
                      : `Player 2 / Friend (${activeP2.name}) defeated Player 1 (${p1Profile.name}) (${hud.p2Wins}–${hud.p1Wins})`
                    : overallWinner === 'p1'
                    ? `${p1Profile.name} (${p1Profile.team === 'HERO' ? 'Heroes Team' : 'Villains Team'}) defeated ${activeP2.name} (${hud.p1Wins}–${hud.p2Wins})`
                    : `${activeP2.name} (${activeP2.team === 'HERO' ? 'Heroes Team' : 'Villains Team'}) defeated ${p1Profile.name} (${hud.p2Wins}–${hud.p1Wins})`}
                </p>
              </div>

              {/* Post-Fight Character Victory Voice & Stepped Dialogue Sequence */}
              <div
                className="mt-4 rounded-xl bg-[#090e17] border p-4 shadow-inner"
                style={{
                  borderColor: `${winningProfile.palette.aura}66`,
                  boxShadow: `0 0 28px -10px ${winningProfile.palette.aura}55`,
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-3.5">
                  <div className="flex items-center sm:block gap-3 shrink-0">
                    <div
                      className="relative w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border-2 shrink-0"
                      style={{
                        borderColor: winningProfile.palette.aura,
                        boxShadow: victorySpeaking && !muted
                          ? `0 0 20px ${winningProfile.palette.aura}99`
                          : `0 0 10px ${winningProfile.palette.aura}44`,
                      }}
                    >
                      <FighterPortrait fighter={winningProfile} className="w-full h-full" />
                      {victorySpeaking && !muted && (
                        <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-black/90 to-transparent flex items-end justify-center gap-0.5 pb-1">
                          <span className="w-0.5 h-2.5 bg-amber-300 animate-pulse" />
                          <span className="w-0.5 h-3.5 bg-amber-200 animate-pulse" />
                          <span className="w-0.5 h-2 bg-amber-300 animate-pulse" />
                          <span className="w-0.5 h-3 bg-amber-200 animate-pulse" />
                        </div>
                      )}
                    </div>
                    <div className="sm:hidden min-w-0">
                      <div
                        className="font-display text-sm tracking-[0.16em] uppercase font-extrabold truncate"
                        style={{ color: winningProfile.palette.beamCore }}
                      >
                        {victoryMeta.poseTitle}
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-400 truncate">
                        {victoryMeta.victoryTheme}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="hidden sm:flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div
                          className="font-display text-sm tracking-[0.16em] uppercase font-extrabold truncate"
                          style={{ color: winningProfile.palette.beamCore }}
                        >
                          Victory Stance · {victoryMeta.poseTitle}
                        </div>
                        <div className="text-[11px] font-mono-num uppercase tracking-wider text-slate-400">
                          {victoryMeta.victoryTheme}
                        </div>
                      </div>
                      <span
                        className="shrink-0 px-2 py-0.5 rounded-sm text-[10px] font-mono-num font-bold uppercase tracking-wider border bg-black/40"
                        style={{
                          borderColor: `${winningProfile.palette.aura}66`,
                          color: winningProfile.palette.beamCore,
                        }}
                      >
                        Line 0{safeStep + 1}/0{totalBeats} · {activeBeat.tag}
                      </span>
                    </div>

                    <div className="sm:hidden mt-1">
                      <span
                        className="inline-block px-2 py-0.5 rounded-sm text-[10px] font-mono-num font-bold uppercase tracking-wider border bg-black/40"
                        style={{
                          borderColor: `${winningProfile.palette.aura}66`,
                          color: winningProfile.palette.beamCore,
                        }}
                      >
                        Line 0{safeStep + 1}/0{totalBeats} · {activeBeat.tag}
                      </span>
                    </div>

                    <div
                      key={`${winningProfile.id}-beat-${safeStep}-${victoryReplayNonce}`}
                      className="mt-2.5 px-3.5 py-2.5 rounded-lg bg-[#0e1523] border border-white/10"
                    >
                      <p className="text-sm md:text-base text-slate-100 font-medium leading-relaxed">
                        “{activeBeat.line}”
                      </p>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handlePlayVictoryBeat((safeStep - 1 + totalBeats) % totalBeats, false)
                          }
                          title="Previous Dialogue Line"
                          aria-label="Previous dialogue line"
                          className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-300 transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        {victoryMeta.dialogueSequence.map((beat, idx) => {
                          const isCurrent = idx === safeStep;
                          return (
                            <button
                              key={beat.tag}
                              type="button"
                              onClick={() => handlePlayVictoryBeat(idx, false)}
                              title={`Play line ${idx + 1}: ${beat.tag}`}
                              className={`px-2 py-1 rounded-md font-mono-num text-[11px] font-bold transition-all cursor-pointer border ${
                                isCurrent
                                  ? 'text-slate-950 shadow-sm'
                                  : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                              }`}
                              style={
                                isCurrent
                                  ? {
                                      backgroundColor: winningProfile.palette.beamCore,
                                      borderColor: winningProfile.palette.aura,
                                    }
                                  : undefined
                              }
                            >
                              0{idx + 1}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => handlePlayVictoryBeat((safeStep + 1) % totalBeats, false)}
                          title="Next Dialogue Line"
                          aria-label="Next dialogue line"
                          className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-300 transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePlayVictoryBeat(0, true)}
                        className="px-3 py-1.5 rounded-md bg-white/8 hover:bg-white/15 border border-white/15 text-amber-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{muted ? 'Replay Text Sequence' : 'Replay Voice Sequence'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clear Winner vs Loser Side-by-Side Cards */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#0c141d] border border-emerald-400/40">
                  <div
                    className="w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0"
                    style={{ borderColor: winningProfile.palette.aura }}
                  >
                    <FighterPortrait fighter={winningProfile} className="w-full h-full" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono-num font-bold uppercase text-emerald-400">
                      Winner
                    </div>
                    <div className="font-display text-2xl font-black uppercase text-white leading-tight truncate">
                      {winningProfile.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {overallWinner === 'p1'
                        ? 'Player 1 (You)'
                        : mode === 'VS_P2'
                        ? 'Player 2 (Friend)'
                        : 'Rival CPU'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg bg-[#170e14] border border-rose-500/35">
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-rose-500/45 shrink-0 opacity-75">
                    <FighterPortrait
                      fighter={overallWinner === 'p1' ? activeP2 : p1Profile}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono-num font-bold uppercase text-rose-400">
                      Defeated
                    </div>
                    <div className="font-display text-2xl font-black uppercase text-slate-300 leading-tight truncate">
                      {overallWinner === 'p1' ? activeP2.name : p1Profile.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {overallWinner === 'p1'
                        ? mode === 'VS_P2'
                          ? 'Player 2 (Friend)'
                          : 'Rival CPU'
                        : 'Player 1 (You)'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Fight Performance Summary: Hit Accuracy, Total Damage Dealt, Highest Combo Streak */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
                    Fight Performance Summary · {p1Profile.name}
                  </h3>
                  <span className="text-[11px] font-mono-num text-slate-400">
                    vs {activeP2.name} ({mode === 'VS_P2' ? 'Friend' : 'CPU'})
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Hit Accuracy */}
                  <div className="bg-[#0c1018] rounded-lg p-3.5 border border-sky-400/25">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-sky-300">
                      Hit Accuracy
                    </div>
                    <div className="mt-1 font-mono-num text-3xl font-bold text-white leading-none">
                      {hud.p1HitAccuracy}%
                    </div>
                    <div className="mt-2 h-1.5 w-full bg-slate-800 rounded-xs overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 to-cyan-300"
                        style={{ width: `${hud.p1HitAccuracy}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] font-mono-num text-slate-400">
                      <span>{hud.p1HitsLanded}/{hud.p1HitsAttempted} hits</span>
                      <span>
                        {mode === 'VS_P2' ? 'P2' : 'CPU'} {hud.p2HitAccuracy}%
                      </span>
                    </div>
                  </div>

                  {/* Total Damage Dealt */}
                  <div className="bg-[#0c1018] rounded-lg p-3.5 border border-amber-400/25">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-amber-300">
                      Total Damage Dealt
                    </div>
                    <div className="mt-1 font-mono-num text-3xl font-bold text-white leading-none">
                      {hud.p1TotalDamage.toLocaleString()}
                    </div>
                    <div className="mt-2 text-[11px] font-mono-num text-amber-200/80">
                      HP Inflicted Across 3 Rounds
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] font-mono-num text-slate-400">
                      <span>Avg {Math.round(hud.p1TotalDamage / Math.max(1, hud.roundResults.length))}/rd</span>
                      <span>
                        {mode === 'VS_P2' ? 'P2' : 'CPU'} {hud.p2TotalDamage.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Highest Combo Streak */}
                  <div className="bg-[#0c1018] rounded-lg p-3.5 border border-rose-400/25">
                    <div className="text-[11px] font-medium uppercase tracking-wider text-rose-300">
                      Highest Combo Streak
                    </div>
                    <div className="mt-1 font-mono-num text-3xl font-bold text-white leading-none">
                      {hud.p1MaxCombo} <span className="text-sm font-semibold text-slate-300">HITS</span>
                    </div>
                    <div className="mt-2 text-[11px] font-mono-num text-rose-200/85">
                      {hud.p1MaxCombo >= 2 ? getComboTierLabel(hud.p1MaxCombo) : 'SINGLE STRIKES'}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] font-mono-num text-slate-400">
                      <span>Best Chain</span>
                      <span>
                        {mode === 'VS_P2' ? 'P2' : 'CPU'} {hud.p2MaxCombo} hits
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Round-by-Round Breakdown */}
              <div className="mt-4 border-t border-white/8 pt-3 space-y-1.5">
                {hud.roundResults.map((res) => {
                  const roundRivalName = res.p2Name ?? activeP2.name;
                  const roundWinnerName =
                    res.winner === 'p1'
                      ? p1Profile.name
                      : res.winner === 'p2'
                      ? roundRivalName
                      : 'Draw';
                  return (
                    <div
                      key={res.roundNumber}
                      className="flex items-center justify-between text-xs md:text-sm py-1.5 border-b border-white/5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-xs text-slate-500">
                          0{res.roundNumber}.
                        </span>
                        <span className="font-semibold text-slate-200">
                          {res.roundName}
                          {mode !== 'VS_P2' ? ` · vs ${roundRivalName}` : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 font-mono-num text-xs">
                        <span className="text-slate-400">
                          HP {res.p1RemainingHp} vs {res.p2RemainingHp}
                        </span>
                        <span
                          className={`font-bold ${
                            res.winner === 'p1' ? 'text-amber-400' : 'text-rose-400'
                          }`}
                        >
                          {roundWinnerName}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleRestartMatch}
                  className="flex-1 py-3 px-5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-display text-2xl tracking-wider uppercase font-extrabold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Trophy className="w-5 h-5" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.stopVoiceLines();
                    onChangeFighters();
                  }}
                  className="py-3 px-4 rounded-lg bg-[#1a2030] hover:bg-[#232b40] text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Users className="w-4 h-4" />
                  <span>Change Fighters</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.stopVoiceLines();
                    onQuitToTitle();
                  }}
                  className="py-3 px-4 rounded-lg bg-[#141822] hover:bg-[#1e2433] border border-white/10 text-slate-300 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <X className="w-4 h-4" />
                  <span>Exit</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {showKeysModal && (
        <FightKeysModal
          onClose={() => {
            setShowKeysModal(false);
            setPaused(false);
          }}
        />
      )}
    </div>
  );
};

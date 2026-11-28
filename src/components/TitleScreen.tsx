import React, { useEffect, useRef, useState } from 'react';
import {
  Crown,
  Flame,
  Gamepad2,
  History,
  Keyboard,
  Music,
  Trash2,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { WORLD_H, WORLD_W } from '../game/engine';
import {
  getPlayerKey,
  getTopLeaderboard,
  LeaderboardEntry,
} from '../game/leaderboard';
import {
  DIFFICULTY_CONFIGS,
  FighterId,
  GameMode,
  getFighterById,
  MatchHistoryEntry,
  STAGE_ASSETS,
} from '../game/roster';
import {
  getTitleIntroMeta,
  IntroSceneMeta,
  renderTitleBattleVideo,
  TitleIntroAssets,
} from '../game/titleIntroRenderer';
import { FightKeysModal } from './FightKeysModal';
import { FighterPortrait, ZeroFighterLogo } from './FighterPortrait';

interface TitleScreenProps {
  muted: boolean;
  musicEnabled: boolean;
  matchHistory: MatchHistoryEntry[];
  leaderboard: LeaderboardEntry[];
  p1PlayerName: string;
  onChangeP1PlayerName: (name: string) => void;
  onClearHistory: () => void;
  onClearLeaderboard: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onStart: (initialMode?: GameMode) => void;
  onQuickFight: (
    p1: FighterId,
    p2: FighterId,
    mode?: GameMode
  ) => void;
}

function formatTimeAgo(ts: number): string {
  const sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (sec < 60) return 'Just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  muted,
  musicEnabled,
  matchHistory,
  leaderboard,
  p1PlayerName,
  onChangeP1PlayerName,
  onClearHistory,
  onClearLeaderboard,
  onToggleMute,
  onToggleMusic,
  onStart,
  onQuickFight,
}) => {
  const totalWins = matchHistory.filter((m) => m.winnerSlot === 'p1').length;
  const totalLosses = matchHistory.length - totalWins;
  const topLeaderboard = getTopLeaderboard(leaderboard, 10);
  const activePlayerKey = getPlayerKey(p1PlayerName, 'Player 1');
  const activePlayerStats = leaderboard.find((e) => e.playerKey === activePlayerKey) ?? null;
  const [activePanel, setActivePanel] = useState<'leaderboard' | 'history'>('leaderboard');
  const [openModal, setOpenModal] = useState<'leaderboard' | 'keys' | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sceneMeta, setSceneMeta] = useState<IntroSceneMeta>(() => getTitleIntroMeta(0));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (openModal !== null) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setOpenModal(null);
        }
        return;
      }
      if (
        e.target instanceof HTMLButtonElement ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        soundEngine.startMusic();
        soundEngine.playMenuClick(true);
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart, openModal]);

  useEffect(() => {
    const assets: TitleIntroAssets = {
      keyArt: new Image(),
      temple: new Image(),
      eclipse: new Image(),
    };
    assets.keyArt!.src = STAGE_ASSETS.titleKeyArt;
    assets.temple!.src = STAGE_ASSETS.templeArena;
    assets.eclipse!.src = STAGE_ASSETS.eclipseArena;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      const drawStatic = () => {
        const ctx = canvasRef.current?.getContext('2d');
        if (ctx) renderTitleBattleVideo(ctx, 2.8, assets);
      };
      drawStatic();
      assets.keyArt!.onload = drawStatic;
      return;
    }

    let rafId = 0;
    const startMs = performance.now();
    let lastSceneIndex = -1;

    const tick = (now: number) => {
      const elapsed = (now - startMs) / 1000;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        renderTitleBattleVideo(ctx, elapsed, assets);
      }
      const meta = getTitleIntroMeta(elapsed);
      if (meta.index !== lastSceneIndex) {
        lastSceneIndex = meta.index;
        setSceneMeta(meta);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleStartClick = (initialMode?: GameMode) => {
    soundEngine.startMusic();
    soundEngine.playMenuClick(true);
    onStart(initialMode);
  };

  const handleQuickClash = (
    p1: FighterId,
    p2: FighterId,
    mode: GameMode = 'VS_CPU'
  ) => {
    soundEngine.stopMusicLoop();
    soundEngine.playMenuClick(true);
    onQuickFight(p1, p2, mode);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#090b10]">
      {/* Live 60fps Video-Style Anime Battle Reel (Goku & Heroes vs Villains) */}
      <canvas
        ref={canvasRef}
        width={WORLD_W}
        height={WORLD_H}
        aria-label="Animated anime battle intro featuring Goku and Heroes fighting Villains"
        className="absolute inset-0 w-full h-full object-cover object-center block"
      />

      {/* Measured contrast scrim preserving right-side Heroes vs Villains battle animation */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(100deg, rgba(9,11,16,0.92) 0%, rgba(9,11,16,0.72) 36%, rgba(9,11,16,0.12) 64%, rgba(9,11,16,0.28) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(9,11,16,0.94) 0%, rgba(9,11,16,0) 100%)',
        }}
      />

      {/* Top-Right Global Leaderboard, Fight Keys, Soundtrack ("Your Name" Theme) & Mute Controls */}
      <div className="absolute top-7 right-6 z-20 flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playMenuClick(false);
            setActivePanel('leaderboard');
            setOpenModal('leaderboard');
          }}
          className="flex items-center gap-2 px-3.5 h-10 rounded-lg border bg-[#111520]/88 border-amber-400/50 hover:border-amber-300 text-amber-200 hover:bg-[#171d2c] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Global Leaderboard</span>
          {topLeaderboard.length > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-amber-400/15 text-[10px] font-mono-num text-amber-300">
              {topLeaderboard[0].longestStreak}W
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playMenuClick(false);
            setOpenModal('keys');
          }}
          className="flex items-center gap-2 px-3.5 h-10 rounded-lg border bg-[#111520]/88 border-sky-400/45 hover:border-sky-300 text-sky-200 hover:bg-[#171d2c] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Keyboard className="w-4 h-4 text-sky-400 shrink-0" />
          <span>Fight Keys</span>
        </button>

        <button
          type="button"
          onClick={onToggleMusic}
          className={`flex items-center gap-2 px-3.5 h-10 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            musicEnabled && !muted
              ? 'bg-[#111520]/85 border-amber-400/50 text-amber-200'
              : 'bg-[#111520]/80 border-white/12 text-slate-400 hover:text-white'
          }`}
        >
          <Music className="w-4 h-4" />
          <span>{musicEnabled && !muted ? 'Your Name Theme: On' : 'Your Name Theme: Off'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex items-center justify-center w-10 h-10 rounded-lg bg-[#111520]/80 border border-white/12 text-slate-200 hover:bg-[#1a2030] hover:border-amber-400/50 transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Title Lockup & Start CTA in calm left negative space */}
      <div className="relative z-10 h-full flex flex-col justify-center px-8 md:px-16 lg:px-24 max-w-2xl">
        <p className="text-xs md:text-sm font-medium tracking-[0.22em] text-amber-400/90 uppercase mb-3">
          3-Round Anime Martial Arts Tournament
        </p>

        <ZeroFighterLogo className="w-[310px] sm:w-[400px] md:w-[470px] h-auto -ml-2" />

        <p className="mt-4 text-sm md:text-base text-slate-300 leading-relaxed max-w-md">
          Command Goku, Vegeta, Gohan, Saitama, Broly, Aizen, and 60 Heroes &amp; Villains across the Tournament of Power, Dragon Ball Super, Naruto, Bleach, One Piece, and Jujutsu Kaisen through Normal, Second Round, and Last Round.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleStartClick('VS_CPU')}
            className="px-7 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-display text-2xl tracking-wider uppercase font-extrabold transition-all shadow-lg shadow-amber-500/20 cursor-pointer whitespace-nowrap shrink-0"
          >
            Start Game
          </button>

          <button
            type="button"
            onClick={() => handleStartClick('BOSS_FIGHT')}
            className="px-5 py-3.5 rounded-lg bg-gradient-to-r from-rose-950/95 to-indigo-950/95 hover:from-rose-900/95 hover:to-indigo-900/95 border border-rose-400/60 text-rose-100 font-display text-xl tracking-wider uppercase font-extrabold transition-all shadow-lg shadow-rose-900/30 cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <Crown className="w-5 h-5 text-amber-300 shrink-0" />
            <span>Boss Fight: Madara</span>
          </button>

          <button
            type="button"
            onClick={() => handleStartClick('VS_P2')}
            className="px-5 py-3.5 rounded-lg bg-[#141a28]/92 hover:bg-[#1c2436] border border-sky-400/50 text-sky-200 font-display text-xl tracking-wider uppercase font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <Gamepad2 className="w-5 h-5 text-sky-400" />
            <span>Play with Friend (2P)</span>
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-300">
          <button
            type="button"
            onClick={() => handleQuickClash('goku', 'madara', 'BOSS_FIGHT')}
            className="hover:text-rose-300 underline underline-offset-4 decoration-rose-400/45 hover:decoration-rose-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            Quick Boss Fight: Goku vs Madara
          </button>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => handleQuickClash('goku', 'frieza', 'VS_CPU')}
            className="hover:text-amber-300 underline underline-offset-4 decoration-white/25 hover:decoration-amber-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            Quick 1P: Goku vs Frieza
          </button>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => handleQuickClash('naruto', 'sasuke', 'VS_P2')}
            className="hover:text-sky-300 underline underline-offset-4 decoration-white/25 hover:decoration-sky-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            Quick 2P Friend: Naruto vs Sasuke
          </button>
        </div>
      </div>

      {/* Bottom Video Scene Caption */}
      <div className="absolute inset-x-0 bottom-6 z-10 px-6 md:px-10 flex items-center justify-end pointer-events-none">
        <p className="text-xs text-amber-300/85 font-mono-num tracking-wide whitespace-nowrap">
          0{sceneMeta.index + 1}/0{sceneMeta.total} · {sceneMeta.label}
        </p>
      </div>

      {/* GLOBAL LEADERBOARD & MATCH HISTORY MODAL */}
      {openModal === 'leaderboard' && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Global Leaderboard"
          onClick={() => setOpenModal(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-[#0c101a] border border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-white/10 bg-[#101625] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/45 flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h2 className="font-display text-lg tracking-wider uppercase font-extrabold text-white leading-none">
                    Global Leaderboard
                  </h2>
                  <p className="text-[10px] font-mono-num text-slate-400 mt-0.5">
                    Top 10 Players · Ranked by Longest Local Win Streak
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpenModal(null)}
                aria-label="Close Global Leaderboard"
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 border-b border-white/10 flex items-center justify-between gap-2 bg-[#0d121d]">
              <div className="flex items-center gap-1" role="tablist" aria-label="Player records">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activePanel === 'leaderboard'}
                  onClick={() => {
                    soundEngine.playMenuClick(false);
                    setActivePanel('leaderboard');
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-2.5 text-xs font-display tracking-wider uppercase font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activePanel === 'leaderboard'
                      ? 'border-amber-400 text-amber-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  <span>Global Leaderboard</span>
                  <span className="text-[10px] font-mono-num text-slate-400">
                    Top 10
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activePanel === 'history'}
                  onClick={() => {
                    soundEngine.playMenuClick(false);
                    setActivePanel('history');
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-2.5 text-xs font-display tracking-wider uppercase font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    activePanel === 'history'
                      ? 'border-amber-400 text-amber-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <History className="w-3.5 h-3.5 shrink-0" />
                  <span>Match History</span>
                  {matchHistory.length > 0 && (
                    <span className="text-[10px] font-mono-num text-slate-400">
                      {totalWins}W·{totalLosses}L
                    </span>
                  )}
                </button>
              </div>

              {activePanel === 'leaderboard' && topLeaderboard.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMenuClick(false);
                    onClearLeaderboard();
                  }}
                  title="Reset Global Leaderboard"
                  className="flex items-center gap-1 text-[10px] font-mono-num uppercase text-slate-400 hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}

              {activePanel === 'history' && matchHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playMenuClick(false);
                    onClearHistory();
                  }}
                  title="Clear Match History"
                  className="flex items-center gap-1 text-[10px] font-mono-num uppercase text-slate-400 hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {activePanel === 'leaderboard' ? (
              <div className="flex-1 min-h-0 flex flex-col">
                <div className="px-4 py-2.5 border-b border-white/8 bg-white/[0.02] flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-300">
                    <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="text-slate-400 font-medium">Player Tag:</span>
                    <input
                      type="text"
                      value={p1PlayerName}
                      maxLength={18}
                      placeholder="Player 1"
                      aria-label="Active Player 1 leaderboard name"
                      onChange={(e) => onChangeP1PlayerName(e.target.value)}
                      className="w-32 px-2 py-1 rounded bg-[#090d15] border border-white/15 focus:border-amber-400/70 focus:outline-none text-white text-xs font-semibold"
                    />
                  </label>

                  <div className="text-[11px] font-mono-num text-slate-300 flex items-center gap-2">
                    <span>
                      Best:{' '}
                      <strong className="text-amber-300">
                        {activePlayerStats?.longestStreak ?? 0}W
                      </strong>
                    </span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span>
                      Current:{' '}
                      <strong
                        className={
                          (activePlayerStats?.currentStreak ?? 0) > 0
                            ? 'text-emerald-300'
                            : 'text-slate-400'
                        }
                      >
                        {activePlayerStats?.currentStreak ?? 0}W
                      </strong>
                    </span>
                  </div>
                </div>

                {topLeaderboard.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-slate-400">
                    No local win streaks recorded yet. Win local 1P or 2P matches to climb the Top 10 Global Leaderboard.
                  </div>
                ) : (
                  <ol className="overflow-y-auto divide-y divide-white/6">
                    {topLeaderboard.map((entry, idx) => {
                      const rank = idx + 1;
                      const fighter = getFighterById(entry.favoriteFighterId);
                      const isActivePlayer = entry.playerKey === activePlayerKey;
                      const rankColor =
                        rank === 1
                          ? 'text-amber-300'
                          : rank === 2
                          ? 'text-slate-200'
                          : rank === 3
                          ? 'text-orange-300'
                          : 'text-slate-500';
                      const avatarBorder =
                        rank === 1
                          ? 'border-amber-400/80'
                          : rank === 2
                          ? 'border-slate-300/60'
                          : rank === 3
                          ? 'border-orange-400/60'
                          : 'border-white/12';

                      return (
                        <li
                          key={entry.playerKey}
                          className={`px-4 py-2.5 flex items-center justify-between gap-2.5 transition-colors ${
                            isActivePlayer ? 'bg-amber-500/[0.06]' : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-6 text-center font-mono-num text-xs font-extrabold shrink-0 flex items-center justify-center ${rankColor}`}
                            >
                              {rank === 1 ? (
                                <Crown className="w-4 h-4 text-amber-300" aria-label="Rank 1" />
                              ) : (
                                <span>#{rank}</span>
                              )}
                            </div>

                            <div
                              className={`w-8 h-8 rounded-md overflow-hidden border shrink-0 bg-[#111622] ${avatarBorder}`}
                            >
                              <FighterPortrait fighter={fighter} className="w-full h-full" />
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-100 truncate">
                                <span className="truncate">{entry.playerName}</span>
                                {isActivePlayer && (
                                  <span className="px-1 py-0.2 rounded-xs bg-amber-400/15 text-[9px] font-mono-num font-bold text-amber-300 shrink-0">
                                    YOU
                                  </span>
                                )}
                                {entry.currentStreak >= 2 && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-mono-num text-emerald-300 shrink-0">
                                    <Flame className="w-3 h-3 text-orange-400" />
                                    {entry.currentStreak}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] font-mono-num text-slate-400 truncate">
                                {entry.totalWins}W / {entry.totalMatches}M · Main: {fighter.name}
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div
                              className={`text-xs font-mono-num font-extrabold ${
                                rank === 1 ? 'text-amber-300' : 'text-white'
                              }`}
                            >
                              {entry.longestStreak} {entry.longestStreak === 1 ? 'Win' : 'Wins'}
                            </div>
                            <div className="text-[9px] font-mono-num uppercase tracking-wider text-slate-500">
                              Best Streak
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            ) : matchHistory.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-400">
                No completed fights yet. Finish a 3-round match to log the winner and your stats here.
              </div>
            ) : (
              <ul className="overflow-y-auto divide-y divide-white/6">
                {matchHistory.map((entry) => {
                  const p1 = getFighterById(entry.p1Id);
                  const p2 = getFighterById(entry.p2Id);
                  const winner = getFighterById(entry.winnerId);
                  const isWin = entry.winnerSlot === 'p1';
                  const modeBadge =
                    entry.mode === 'VS_P2'
                      ? '2P FRIEND'
                      : entry.mode === 'BOSS_FIGHT'
                      ? 'BOSS FIGHT'
                      : null;
                  return (
                    <li
                      key={entry.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-2.5 hover:bg-white/[0.03] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-md overflow-hidden border shrink-0 bg-[#111622] ${
                            isWin ? 'border-amber-400/70' : 'border-rose-500/55'
                          }`}
                        >
                          <FighterPortrait fighter={winner} className="w-full h-full" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-100 truncate">
                            <span className={isWin ? 'text-amber-300' : 'text-rose-300'}>
                              {entry.mode === 'VS_P2'
                                ? isWin
                                  ? `${entry.p1Name ?? 'P1'} WIN`
                                  : `${entry.p2Name ?? 'P2'} WIN`
                                : isWin
                                ? 'WIN'
                                : 'LOSS'}
                            </span>
                            {modeBadge && (
                              <span
                                className={`px-1 py-0.2 rounded-xs bg-white/8 text-[9px] font-mono-num shrink-0 ${
                                  entry.mode === 'BOSS_FIGHT' ? 'text-rose-300' : 'text-sky-300'
                                }`}
                              >
                                {modeBadge}
                              </span>
                            )}
                            <span className="text-slate-500" aria-hidden="true">·</span>
                            <span className="truncate">
                              {p1.name} vs {p2.name}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-400 truncate">
                            Winner: {winner.name} ({entry.p1Wins}–{entry.p2Wins}) ·{' '}
                            {DIFFICULTY_CONFIGS[entry.difficulty].label} · Max {entry.p1MaxCombo}x
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="flex items-center justify-end gap-1 text-[10px] font-mono-num font-bold text-slate-300">
                          {isWin && <Trophy className="w-3 h-3 text-amber-400" />}
                          <span>{entry.p1TotalDamage.toLocaleString()} DMG</span>
                        </div>
                        <div className="text-[10px] font-mono-num text-slate-500">
                          {formatTimeAgo(entry.timestamp)}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* FIGHT KEYS & CONTROLS MODAL */}
      {openModal === 'keys' && <FightKeysModal onClose={() => setOpenModal(null)} />}
    </div>
  );
};


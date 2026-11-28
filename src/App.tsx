import { useCallback, useEffect, useState } from 'react';
import { FightArena } from './components/FightArena';
import { FighterSelect } from './components/FighterSelect';
import { TitleScreen } from './components/TitleScreen';
import { soundEngine } from './game/audio';
import { GamepadAssignment } from './game/gamepad';
import {
  DifficultyLevel,
  FighterId,
  GameMode,
  getFighterById,
  MatchHistoryEntry,
  pickCpuRivalForPlayer,
} from './game/roster';
import {
  LeaderboardEntry,
  loadLeaderboard,
  loadPlayerNames,
  normalizePlayerName,
  recordMatchToLeaderboard,
  saveLeaderboard,
  savePlayerNames,
  seedLeaderboardFromHistory,
} from './game/leaderboard';
import {
  pickRandomStageTheme,
  StageSelectionMode,
  StageThemeId,
} from './game/stageThemes';

type ScreenState = 'TITLE' | 'SELECT' | 'FIGHT';

const MATCH_HISTORY_STORAGE_KEY = 'zero_fighter_match_history_v1';

function loadInitialMatchHistory(): MatchHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(MATCH_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 15) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('TITLE');
  const [mode, setMode] = useState<GameMode>('VS_CPU');
  const [p1Id, setP1Id] = useState<FighterId>('jinwoo');
  const [p2Id, setP2Id] = useState<FighterId>('sukuna');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('MEDIUM');
  const [gamepadAssign, setGamepadAssign] = useState<GamepadAssignment>('auto');
  const [stageMode, setStageMode] = useState<StageSelectionMode>('random');
  const [randomStageTheme, setRandomStageTheme] = useState<StageThemeId>(() =>
    pickRandomStageTheme()
  );
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [matchHistory, setMatchHistory] = useState<MatchHistoryEntry[]>(loadInitialMatchHistory);
  const [playerNames, setPlayerNames] = useState(() => loadPlayerNames());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const stored = loadLeaderboard();
    if (stored.length > 0) return stored;
    const history = loadInitialMatchHistory();
    return history.length > 0 ? seedLeaderboardFromHistory(history) : [];
  });

  const handleRollRandomStage = useCallback(() => {
    setRandomStageTheme((prev) => pickRandomStageTheme(prev));
  }, []);

  const handleRotateCpuRival = useCallback(
    (extraExcludeIds: FighterId[] = []) => {
      setP2Id((prevP2Id) =>
        pickCpuRivalForPlayer(p1Id, [prevP2Id, ...extraExcludeIds]).id
      );
    },
    [p1Id]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(MATCH_HISTORY_STORAGE_KEY, JSON.stringify(matchHistory));
    } catch {
      // Ignore storage quota / privacy mode restrictions
    }
  }, [matchHistory]);

  useEffect(() => {
    saveLeaderboard(leaderboard);
  }, [leaderboard]);

  useEffect(() => {
    savePlayerNames(playerNames);
  }, [playerNames]);

  const handleRecordMatch = useCallback(
    (entry: Omit<MatchHistoryEntry, 'id' | 'timestamp'>) => {
      const p1Name = normalizePlayerName(playerNames.p1Name, 'Player 1');
      const p2Name =
        entry.mode === 'VS_P2'
          ? normalizePlayerName(playerNames.p2Name, 'Player 2')
          : undefined;
      const record: MatchHistoryEntry = {
        ...entry,
        p1Name,
        p2Name,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
      };
      setMatchHistory((prev) => [record, ...prev].slice(0, 15));
      setLeaderboard((prev) =>
        recordMatchToLeaderboard(prev, record, p1Name, p2Name ?? 'Player 2')
      );
    },
    [playerNames.p1Name, playerNames.p2Name]
  );

  const handleClearHistory = useCallback(() => {
    setMatchHistory([]);
  }, []);

  const handleClearLeaderboard = useCallback(() => {
    setLeaderboard([]);
  }, []);

  // "Your Name" theme plays on Title / Fighter Select — silenced during active Fighting so combat SFX stay crisp!
  useEffect(() => {
    if (screen === 'FIGHT') {
      soundEngine.stopMusicLoop();
      return;
    }
    if (musicEnabled && !muted) {
      soundEngine.startMusic();
      const unlockMusic = () => {
        soundEngine.startMusic();
      };
      window.addEventListener('pointerdown', unlockMusic, { once: true });
      window.addEventListener('keydown', unlockMusic, { once: true });
      return () => {
        window.removeEventListener('pointerdown', unlockMusic);
        window.removeEventListener('keydown', unlockMusic);
      };
    }
    soundEngine.stopMusicLoop();
  }, [screen, musicEnabled, muted]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (screen === 'FIGHT') {
      soundEngine.stopMusicLoop();
    } else if (!next && musicEnabled) {
      soundEngine.startMusic();
    }
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    if (screen === 'FIGHT') {
      soundEngine.setMusicEnabled(next);
      soundEngine.stopMusicLoop();
    } else {
      soundEngine.setMusicEnabled(next);
    }
  };

  return (
    <>
      {screen === 'TITLE' ? (
        <TitleScreen
          muted={muted}
          musicEnabled={musicEnabled}
          matchHistory={matchHistory}
          leaderboard={leaderboard}
          p1PlayerName={playerNames.p1Name}
          onChangeP1PlayerName={(name) =>
            setPlayerNames((prev) => ({ ...prev, p1Name: name.slice(0, 18) }))
          }
          onClearHistory={handleClearHistory}
          onClearLeaderboard={handleClearLeaderboard}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onStart={(initialMode) => {
            const nextMode = initialMode ?? mode;
            if (initialMode) setMode(initialMode);
            if (nextMode === 'BOSS_FIGHT') {
              setP2Id('madara');
            } else if (nextMode === 'VS_CPU') {
              setP2Id((prevP2Id) => pickCpuRivalForPlayer(p1Id, [prevP2Id]).id);
            }
            setScreen('SELECT');
          }}
          onQuickFight={(selectedP1, selectedP2, quickMode = 'VS_CPU') => {
            setP1Id(selectedP1);
            setP2Id(quickMode === 'BOSS_FIGHT' ? 'madara' : selectedP2);
            setMode(quickMode);
            if (stageMode === 'random') {
              handleRollRandomStage();
            }
            soundEngine.stopMusicLoop();
            setScreen('FIGHT');
          }}
        />
      ) : screen === 'SELECT' ? (
        <FighterSelect
          initialP1={p1Id}
          initialP2={p2Id}
          mode={mode}
          difficulty={difficulty}
          stageMode={stageMode}
          gamepadAssign={gamepadAssign}
          p1PlayerName={playerNames.p1Name}
          p2PlayerName={playerNames.p2Name}
          onChangeP1PlayerName={(name) =>
            setPlayerNames((prev) => ({ ...prev, p1Name: name.slice(0, 18) }))
          }
          onChangeP2PlayerName={(name) =>
            setPlayerNames((prev) => ({ ...prev, p2Name: name.slice(0, 18) }))
          }
          muted={muted}
          musicEnabled={musicEnabled}
          onChangeMode={setMode}
          onChangeDifficulty={setDifficulty}
          onChangeStageMode={setStageMode}
          onChangeGamepadAssign={setGamepadAssign}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onBack={() => setScreen('TITLE')}
          onStartFight={(selectedP1, selectedP2, selectedMode) => {
            setP1Id(selectedP1);
            setP2Id(selectedP2);
            setMode(selectedMode);
            if (stageMode === 'random') {
              handleRollRandomStage();
            }
            soundEngine.stopMusicLoop();
            setScreen('FIGHT');
          }}
        />
      ) : (
        <FightArena
          p1Profile={getFighterById(p1Id)}
          p2Profile={getFighterById(p2Id)}
          mode={mode}
          difficulty={difficulty}
          stageMode={stageMode}
          randomStageTheme={randomStageTheme}
          onChangeStageMode={setStageMode}
          onRollRandomStage={handleRollRandomStage}
          gamepadAssign={gamepadAssign}
          onChangeGamepadAssign={setGamepadAssign}
          muted={muted}
          onToggleMute={handleToggleMute}
          onMatchComplete={handleRecordMatch}
          onRotateCpuRival={handleRotateCpuRival}
          onChangeFighters={() => {
            if (mode === 'BOSS_FIGHT') {
              setP2Id('madara');
            } else if (mode === 'VS_CPU') {
              setP2Id((prevP2Id) => pickCpuRivalForPlayer(p1Id, [prevP2Id]).id);
            }
            setScreen('SELECT');
          }}
          onQuitToTitle={() => setScreen('TITLE')}
        />
      )}
    </>
  );
}

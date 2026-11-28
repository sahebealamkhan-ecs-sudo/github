import { FighterId, MatchHistoryEntry } from './roster';

export interface LeaderboardEntry {
  playerKey: string;
  playerName: string;
  longestStreak: number;
  currentStreak: number;
  totalWins: number;
  totalMatches: number;
  favoriteFighterId: FighterId;
  lastPlayedAt: number;
}

export interface PlayerNamesState {
  p1Name: string;
  p2Name: string;
}

const LEADERBOARD_STORAGE_KEY = 'zero_fighter_leaderboard_v1';
const PLAYER_NAMES_STORAGE_KEY = 'zero_fighter_player_names_v1';

export function normalizePlayerName(name: string, fallback: string): string {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  return trimmed.slice(0, 18) || fallback;
}

export function getPlayerKey(name: string, fallback: string): string {
  return normalizePlayerName(name, fallback).toLowerCase();
}

export function loadPlayerNames(): PlayerNamesState {
  if (typeof window === 'undefined') {
    return { p1Name: 'Player 1', p2Name: 'Player 2' };
  }
  try {
    const raw = window.localStorage.getItem(PLAYER_NAMES_STORAGE_KEY);
    if (!raw) return { p1Name: 'Player 1', p2Name: 'Player 2' };
    const parsed = JSON.parse(raw);
    return {
      p1Name: normalizePlayerName(String(parsed?.p1Name ?? ''), 'Player 1'),
      p2Name: normalizePlayerName(String(parsed?.p2Name ?? ''), 'Player 2'),
    };
  } catch {
    return { p1Name: 'Player 1', p2Name: 'Player 2' };
  }
}

export function savePlayerNames(names: PlayerNamesState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      PLAYER_NAMES_STORAGE_KEY,
      JSON.stringify({
        p1Name: normalizePlayerName(names.p1Name, 'Player 1'),
        p2Name: normalizePlayerName(names.p2Name, 'Player 2'),
      })
    );
  } catch {
    // Ignore storage restrictions
  }
}

export function loadLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LeaderboardEntry =>
        Boolean(item) &&
        typeof item.playerKey === 'string' &&
        typeof item.playerName === 'string' &&
        typeof item.longestStreak === 'number' &&
        typeof item.currentStreak === 'number' &&
        typeof item.totalWins === 'number' &&
        typeof item.totalMatches === 'number'
    );
  } catch {
    return [];
  }
}

export function saveLeaderboard(entries: LeaderboardEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage restrictions
  }
}

function applyMatchForPlayer(
  map: Map<string, LeaderboardEntry>,
  rawName: string,
  fallbackName: string,
  won: boolean,
  fighterId: FighterId,
  timestamp: number
): void {
  const displayName = normalizePlayerName(rawName, fallbackName);
  const key = displayName.toLowerCase();
  const prev = map.get(key);

  if (!prev) {
    map.set(key, {
      playerKey: key,
      playerName: displayName,
      longestStreak: won ? 1 : 0,
      currentStreak: won ? 1 : 0,
      totalWins: won ? 1 : 0,
      totalMatches: 1,
      favoriteFighterId: fighterId,
      lastPlayedAt: timestamp,
    });
    return;
  }

  const nextCurrentStreak = won ? prev.currentStreak + 1 : 0;
  map.set(key, {
    ...prev,
    playerName: displayName,
    currentStreak: nextCurrentStreak,
    longestStreak: Math.max(prev.longestStreak, nextCurrentStreak),
    totalWins: prev.totalWins + (won ? 1 : 0),
    totalMatches: prev.totalMatches + 1,
    favoriteFighterId: won ? fighterId : prev.favoriteFighterId,
    lastPlayedAt: timestamp,
  });
}

export function recordMatchToLeaderboard(
  entries: LeaderboardEntry[],
  match: MatchHistoryEntry,
  p1NameInput: string,
  p2NameInput: string
): LeaderboardEntry[] {
  const map = new Map<string, LeaderboardEntry>();
  for (const entry of entries) {
    map.set(entry.playerKey, entry);
  }

  const resolvedP1Name = normalizePlayerName(match.p1Name ?? p1NameInput, 'Player 1');
  const p1Won = match.winnerSlot === 'p1';
  applyMatchForPlayer(map, resolvedP1Name, 'Player 1', p1Won, match.p1Id, match.timestamp);

  // In local 2P friend matches, also track Player 2's human win streak
  if (match.mode === 'VS_P2') {
    const resolvedP2Name = normalizePlayerName(match.p2Name ?? p2NameInput, 'Player 2');
    if (resolvedP2Name.toLowerCase() !== resolvedP1Name.toLowerCase()) {
      applyMatchForPlayer(map, resolvedP2Name, 'Player 2', !p1Won, match.p2Id, match.timestamp);
    }
  }

  return sortLeaderboard(Array.from(map.values()));
}

export function seedLeaderboardFromHistory(history: MatchHistoryEntry[]): LeaderboardEntry[] {
  const chronological = [...history].sort((a, b) => a.timestamp - b.timestamp);
  let entries: LeaderboardEntry[] = [];
  for (const match of chronological) {
    entries = recordMatchToLeaderboard(
      entries,
      match,
      match.p1Name ?? 'Player 1',
      match.p2Name ?? 'Player 2'
    );
  }
  return entries;
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.longestStreak !== a.longestStreak) return b.longestStreak - a.longestStreak;
    if (b.currentStreak !== a.currentStreak) return b.currentStreak - a.currentStreak;
    if (b.totalWins !== a.totalWins) return b.totalWins - a.totalWins;
    return b.lastPlayedAt - a.lastPlayedAt;
  });
}

export function getTopLeaderboard(entries: LeaderboardEntry[], limit = 10): LeaderboardEntry[] {
  return sortLeaderboard(entries.filter((e) => e.totalMatches > 0)).slice(0, limit);
}

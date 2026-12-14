import { DEFAULT_LEADERBOARD } from '../data/gameData';
import { GameSettings, LeaderboardEntry } from '../types/game';

const SETTINGS_KEY = 'blackwood_settings_v1';
const ACHIEVEMENTS_KEY = 'blackwood_achievements_v1';
const LEADERBOARD_KEY = 'blackwood_leaderboard_v1';
const ENDINGS_UNLOCKED_KEY = 'blackwood_endings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 85,
  ghostAudioVolume: 100,
  driftingFog: true,
  candlelightFlicker: true,
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadUnlockedAchievements(): string[] {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function unlockAchievement(id: string): string[] {
  const current = loadUnlockedAchievements();
  if (current.includes(id)) return current;
  const next = [...current, id];
  try {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return DEFAULT_LEADERBOARD;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_LEADERBOARD;
  } catch {
    return DEFAULT_LEADERBOARD;
  }
}

export function recordLeaderboardRun(entry: LeaderboardEntry): LeaderboardEntry[] {
  const current = loadLeaderboard();
  const priority = { secret: 3, good: 2, bad: 1 };
  const merged = [...current, entry].sort((a, b) => {
    if (priority[b.ending] !== priority[a.ending]) {
      return priority[b.ending] - priority[a.ending];
    }
    if (b.cluesFound !== a.cluesFound) {
      return b.cluesFound - a.cluesFound;
    }
    return a.timeSeconds - b.timeSeconds;
  });
  const trimmed = merged.slice(0, 10);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
  return trimmed;
}

export function loadUnlockedEndings(): string[] {
  try {
    const raw = localStorage.getItem(ENDINGS_UNLOCKED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function unlockEnding(ending: string): string[] {
  const current = loadUnlockedEndings();
  if (current.includes(ending)) return current;
  const next = [...current, ending];
  try {
    localStorage.setItem(ENDINGS_UNLOCKED_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

import { formatTime } from '../data/gameData';
import { GameSettings, LeaderboardEntry } from '../types/game';
import { soundEngine } from '../utils/audio';

interface LeaderboardScreenProps {
  entries: LeaderboardEntry[];
  onBack: () => void;
  settings: GameSettings;
}

export function LeaderboardScreen({ entries, onBack, settings }: LeaderboardScreenProps) {
  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-surface-dim">
      <header className="w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant/60">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(settings);
              onBack();
            }}
            aria-label="Back to Main Menu"
            className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors duration-150 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div>
            <p className="font-label text-label-sm text-primary uppercase tracking-widest">
              Fastest Expeditions
            </p>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
              LEADERBOARD
            </h1>
          </div>
        </div>

        <span className="font-mono text-mono-sm px-gutter-md py-gutter-xs rounded bg-surface-container-low border border-outline-variant text-on-surface-variant">
          SEASON 1 · BLACKWOOD MANOR
        </span>
      </header>

      <main className="w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-lg flex-1">
        <div className="rounded-md bg-surface-container-low border border-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container">
                <th className="p-gutter-md font-label text-label-sm text-primary uppercase">Rank</th>
                <th className="p-gutter-md font-label text-label-sm text-primary uppercase">
                  Cleaner
                </th>
                <th className="p-gutter-md font-label text-label-sm text-primary uppercase">
                  Ending
                </th>
                <th className="p-gutter-md font-label text-label-sm text-primary uppercase">
                  Clues
                </th>
                <th className="p-gutter-md font-label text-label-sm text-primary uppercase">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60">
              {entries.map((entry, idx) => {
                const endingColor =
                  entry.ending === 'secret'
                    ? 'text-tertiary'
                    : entry.ending === 'good'
                      ? 'text-primary'
                      : 'text-secondary';

                return (
                  <tr key={entry.id} className={entry.isPlayerRun ? 'bg-primary/10' : ''}>
                    <td
                      className={`p-gutter-md font-mono text-mono-md tabular-nums ${
                        idx === 0 ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      #{idx + 1}
                    </td>
                    <td className="p-gutter-md font-body text-body-lg text-on-surface">
                      {entry.cleanerName}
                      {entry.isPlayerRun ? ' (You)' : ''}
                    </td>
                    <td className={`p-gutter-md font-label text-label-sm uppercase ${endingColor}`}>
                      {entry.endingLabel}
                    </td>
                    <td className="p-gutter-md font-mono text-mono-md text-on-surface tabular-nums">
                      {entry.cluesFound} / 6
                    </td>
                    <td
                      className={`p-gutter-md font-mono text-mono-md tabular-nums ${
                        idx === 0 ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      {formatTime(entry.timeSeconds)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg pt-gutter-md border-t border-outline-variant/60">
        <p className="font-body text-body-md text-on-surface-variant">
          Rankings prioritize Secret &amp; Good endings with full 6/6 clue discovery.
        </p>
      </footer>
    </div>
  );
}

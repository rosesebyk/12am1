import { ACHIEVEMENTS } from '../data/gameData';
import { GameSettings } from '../types/game';
import { soundEngine } from '../utils/audio';

interface AchievementsScreenProps {
  unlockedIds: string[];
  onBack: () => void;
  settings: GameSettings;
}

export function AchievementsScreen({ unlockedIds, onBack, settings }: AchievementsScreenProps) {
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlockedIds.includes(a.id)).length;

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
              Blackwood Trophies
            </p>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
              ACHIEVEMENTS
            </h1>
          </div>
        </div>

        <span className="font-mono text-mono-md px-gutter-md py-gutter-xs rounded bg-surface-container-low border border-primary/50 text-primary tabular-nums">
          {unlockedCount} / {ACHIEVEMENTS.length} UNLOCKED
        </span>
      </header>

      <main className="w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-md flex-1 items-start">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = unlockedIds.includes(ach.id);
          const accentClass = ach.accent === 'tertiary' ? 'text-tertiary' : 'text-primary';

          return (
            <article
              key={ach.id}
              className={`p-gutter-lg rounded-md flex items-start gap-gutter-md ${
                unlocked
                  ? 'bg-surface-container-low border border-primary/60'
                  : 'bg-surface-container-lowest border border-outline-variant'
              }`}
            >
              <span
                className={`material-symbols-outlined text-headline-lg shrink-0 ${
                  unlocked ? accentClass : 'text-on-surface-variant'
                }`}
                aria-hidden="true"
              >
                {ach.icon}
              </span>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2
                    className={`font-headline text-title-lg ${
                      unlocked ? accentClass : 'text-on-surface-variant'
                    }`}
                  >
                    {ach.title}
                  </h2>
                  <span
                    className={`font-label text-label-sm uppercase ${
                      unlocked ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  {ach.description}
                </p>
              </div>
            </article>
          );
        })}
      </main>

      <footer className="w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg pt-gutter-md border-t border-outline-variant/60">
        <p className="font-body text-body-md text-on-surface-variant text-balance">
          Unlock all {ACHIEVEMENTS.length} trophies to earn the Grand Restorer crest.
          {unlockedCount === ACHIEVEMENTS.length && ' Crest Earned: Grand Restorer of Blackwood!'}
        </p>
      </footer>
    </div>
  );
}

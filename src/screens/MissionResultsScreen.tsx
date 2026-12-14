import { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { ENDINGS_DATA, IMAGES, formatTime } from '../data/gameData';
import { EndingType, GameSettings, RunSummary } from '../types/game';
import { soundEngine } from '../utils/audio';

interface MissionResultsScreenProps {
  runSummary: RunSummary;
  unlockedEndings: string[];
  onMainMenu: () => void;
  onPlayAgain: () => void;
  settings: GameSettings;
}

export function MissionResultsScreen({
  runSummary,
  unlockedEndings,
  onMainMenu,
  onPlayAgain,
  settings,
}: MissionResultsScreenProps) {
  const [viewedEnding, setViewedEnding] = useState<EndingType>(runSummary.ending);
  const data = ENDINGS_DATA[viewedEnding];

  const borderClass =
    data.accent === 'secondary'
      ? 'border-secondary'
      : data.accent === 'tertiary'
        ? 'border-tertiary'
        : 'border-primary';

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-surface-dim">
      <ResilientImage
        src={IMAGES.mansionExterior}
        alt=""
        ariaHidden
        className="absolute inset-0 w-full h-full object-cover opacity-20"
        fallbackIcon="castle"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-surface-dim via-surface/90 to-surface-dim pointer-events-none" />

      <header className="relative z-10 w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant/60">
        <div>
          <p className="font-label text-label-sm text-primary uppercase tracking-widest">
            Expedition Complete
          </p>
          <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
            MISSION RESULTS
          </h1>
        </div>

        {/* Ending Switcher */}
        <div className="flex flex-wrap gap-gutter-sm">
          {(
            [
              { id: 'good', label: 'Good Ending', cls: 'bg-primary text-on-primary' },
              {
                id: 'bad',
                label: 'Bad Ending',
                cls: 'bg-secondary-container text-on-secondary-container border border-secondary/50',
              },
              {
                id: 'secret',
                label: 'Secret Ending',
                cls: 'bg-tertiary-container text-on-tertiary-container border border-tertiary/50',
              },
            ] as const
          ).map((btn) => {
            const isUnlocked =
              unlockedEndings.includes(btn.id) || runSummary.ending === btn.id;
            const isActive = viewedEnding === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick(settings);
                  setViewedEnding(btn.id);
                }}
                className={`px-gutter-md py-gutter-sm rounded font-label text-label-sm uppercase cursor-pointer transition-opacity duration-150 ${
                  btn.cls
                } ${isActive ? 'ring-2 ring-on-surface' : isUnlocked ? 'opacity-85 hover:opacity-100' : 'opacity-60 hover:opacity-90'}`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="relative z-10 w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Featured Ending Card */}
        <section
          className={`p-gutter-xl rounded-md bg-surface-container-low/95 border-2 flex flex-col gap-gutter-md ${borderClass}`}
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-primary text-headline-lg" aria-hidden="true">
              {data.icon}
            </span>
            <div>
              <p className="font-label text-label-sm text-primary uppercase tracking-widest">
                {data.eyebrow}
                {viewedEnding === runSummary.ending ? ' · ACHIEVED THIS RUN' : ' · ARCHIVE PREVIEW'}
              </p>
              <h2 className="font-headline text-headline-lg text-on-surface">{data.title}</h2>
            </div>
          </div>

          <p className="font-body text-body-lg text-on-surface max-w-prose">{data.story}</p>
        </section>

        {/* Mission Stats Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <article className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
            <p className="font-label text-label-sm text-on-surface-variant uppercase">
              Mansion Cleaned
            </p>
            <p className="font-headline text-headline-lg text-primary tabular-nums">
              {runSummary.cleanedPct}%
            </p>
          </article>
          <article className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
            <p className="font-label text-label-sm text-on-surface-variant uppercase">
              Clues Discovered
            </p>
            <p className="font-headline text-headline-lg text-tertiary tabular-nums">
              {runSummary.cluesFound} / 6
            </p>
          </article>
          <article className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
            <p className="font-label text-label-sm text-on-surface-variant uppercase">
              Completion Time
            </p>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {formatTime(runSummary.timeElapsedSeconds)}
            </p>
          </article>
          <article className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
            <p className="font-label text-label-sm text-on-surface-variant uppercase">Final Rank</p>
            <p className="font-headline text-headline-lg text-primary">{runSummary.rank}</p>
          </article>
        </section>
      </main>

      <footer className="relative z-10 w-full max-w-6xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg pt-gutter-md border-t border-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(settings);
            onMainMenu();
          }}
          className="px-gutter-lg py-gutter-md rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary transition-colors duration-150 cursor-pointer"
        >
          <span className="font-headline text-label-lg uppercase whitespace-nowrap">MAIN MENU</span>
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(settings);
            onPlayAgain();
          }}
          className="px-gutter-xl py-gutter-md rounded bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150 cursor-pointer"
        >
          <span className="font-headline text-label-lg uppercase whitespace-nowrap">PLAY AGAIN</span>
        </button>
      </footer>
    </div>
  );
}

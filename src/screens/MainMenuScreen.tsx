import { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { CLEANERS, IMAGES } from '../data/gameData';
import { CleanerId, GameSettings, ScreenId } from '../types/game';
import { soundEngine } from '../utils/audio';

interface MainMenuScreenProps {
  selectedCleaner: CleanerId;
  onSelectCleaner: (id: CleanerId) => void;
  onNavigate: (screen: ScreenId) => void;
  onPlayGame: () => void;
  settings: GameSettings;
}

export function MainMenuScreen({
  selectedCleaner,
  onSelectCleaner,
  onNavigate,
  onPlayGame,
  settings,
}: MainMenuScreenProps) {
  const [notice, setNotice] = useState<string | null>(null);

  const handleClick = (action: () => void) => {
    soundEngine.playClick(settings);
    action();
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between">
      {/* Full-bleed Haunted Mansion Backdrop */}
      <ResilientImage
        src={IMAGES.mansionExterior}
        alt="Abandoned Blackwood Mansion under a full moon with bats and glowing windows"
        className="absolute inset-0 w-full h-full object-cover object-center"
        fallbackIcon="castle"
        fallbackLabel="Blackwood Manor Exterior"
      />

      {/* Atmospheric Vignette & Fog Scrims */}
      <div className="absolute inset-0 bg-gradient-to-r from-surface-dim/95 via-surface-dim/75 to-surface-dim/40 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-surface-dim via-transparent to-surface-dim/70 pointer-events-none" />
      {settings.driftingFog && (
        <div className="fog-layer pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-surface-container-lowest/80 via-tertiary-container/15 to-transparent" />
      )}

      {/* Top Bar */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded bg-surface-container-low/85 border border-outline-variant">
          <span
            className={`material-symbols-outlined text-primary text-title-lg ${
              settings.candlelightFlicker ? 'candle-flicker' : ''
            }`}
            aria-hidden="true"
          >
            skull
          </span>
          <span className="font-mono text-mono-sm text-on-surface-variant uppercase tracking-wider whitespace-nowrap">
            Blackwood Estate · 1924
          </span>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-secondary-container/90 text-on-secondary-container border border-secondary/40 shrink-0"
          >
            <span className="material-symbols-outlined text-label-sm" aria-hidden="true">
              visibility
            </span>
            <span className="font-label text-label-sm uppercase whitespace-nowrap">
              1 Guardian Active
            </span>
          </span>
        </div>
      </header>

      {/* Main Menu Content */}
      <main className="relative z-20 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        {/* Left Column: Title Logo & Menu Actions */}
        <section className="lg:col-span-6 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <p className="font-label text-label-lg text-primary uppercase tracking-widest">
              Horror · Mystery · Survival · Cleaning
            </p>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              SPARKY: <span className="text-primary">THE CURSE OF BLACKWOOD</span>
            </h1>
            <p className="font-body text-title-lg text-on-surface-variant text-pretty max-w-prose">
              Three cleaners. One abandoned mansion. ₹20 lakh for the job, and a ₹20 billion secret under the floor.
            </p>
            <p className="font-body text-body-md text-outline italic max-w-prose">
              Clean. Explore. Investigate. Survive. Discover the truth.
            </p>
          </div>

          {/* Menu Navigation Buttons */}
          <nav aria-label="Main Menu" className="flex flex-col gap-gutter-sm max-w-sm">
            <button
              type="button"
              onClick={() => handleClick(onPlayGame)}
              className="w-full inline-flex items-center justify-between px-gutter-lg py-gutter-md rounded bg-primary text-on-primary border border-primary hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer"
            >
              <span className="font-headline text-label-lg uppercase tracking-wider whitespace-nowrap">
                PLAY GAME
              </span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                play_arrow
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleClick(() => onNavigate('character_select'))}
              className="w-full inline-flex items-center justify-between px-gutter-lg py-gutter-md rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer"
            >
              <span className="font-headline text-label-lg uppercase tracking-wider whitespace-nowrap">
                CHARACTER SELECTION
              </span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                groups
              </span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleClick(() => onNavigate('settings'))}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  tune
                </span>
                <span className="font-headline text-label-lg uppercase whitespace-nowrap">
                  SETTINGS
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleClick(() => onNavigate('achievements'))}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  emoji_events
                </span>
                <span className="font-headline text-label-lg uppercase whitespace-nowrap">
                  ACHIEVEMENTS
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleClick(() => onNavigate('leaderboard'))}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  leaderboard
                </span>
                <span className="font-headline text-label-lg uppercase whitespace-nowrap">
                  LEADERBOARD
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleClick(() =>
                    setNotice(
                      'The iron gates of Blackwood Estate remain locked until dawn. Click Play Game whenever you dare to enter.'
                    )
                  )
                }
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md rounded bg-secondary-container/90 text-on-secondary-container border border-secondary/40 hover:bg-error-container hover:text-on-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-colors duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  logout
                </span>
                <span className="font-headline text-label-lg uppercase whitespace-nowrap">
                  QUIT
                </span>
              </button>
            </div>
          </nav>

          {notice && (
            <div className="px-gutter-md py-gutter-sm rounded bg-surface-container-high/95 border border-primary/50 text-primary font-body text-body-md max-w-sm flex items-start justify-between gap-2">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notice"
                className="text-on-surface-variant hover:text-primary shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}
        </section>

        {/* Right Column: Cleaner Crew Foreground Showcase */}
        <section className="lg:col-span-6 flex flex-col items-end justify-end gap-gutter-md">
          <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-end">
            {(['mira', 'sparky', 'arjun'] as CleanerId[]).map((id) => {
              const cleaner = CLEANERS[id];
              const isSelected = selectedCleaner === id;
              const isCenter = id === 'sparky';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    handleClick(() => {
                      onSelectCleaner(id);
                      setNotice(`Active Cleaner set to ${cleaner.name} (${cleaner.abilityName}).`);
                    })
                  }
                  className={`text-left rounded-md overflow-hidden flex flex-col transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? 'bg-surface-container-low/95 border-2 border-primary'
                      : 'bg-surface-container-low/80 border border-outline-variant hover:border-primary/60'
                  }`}
                >
                  <ResilientImage
                    src={cleaner.portraitUrl}
                    alt={`${cleaner.name} the ${cleaner.role}`}
                    className={`w-full object-cover object-top ${
                      isCenter ? 'h-64 md:h-80' : 'h-56 md:h-64'
                    }`}
                    fallbackIcon="person"
                    fallbackLabel={cleaner.name}
                  />
                  <div
                    className={`p-gutter-sm border-t w-full ${
                      isSelected
                        ? 'border-primary/50 bg-surface-container/90'
                        : 'border-outline-variant'
                    }`}
                  >
                    <p
                      className={`font-headline text-title-lg ${
                        isSelected ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      {cleaner.name.charAt(0) + cleaner.name.slice(1).toLowerCase()}
                    </p>
                    <p className="font-label text-label-sm text-on-surface-variant">
                      {cleaner.role}
                      {isSelected ? ' · Active' : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Bottom Contract Bar */}
      <footer className="relative z-20 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-variant/50 pt-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-label text-label-sm text-on-surface-variant uppercase">
            Contract Offer:
          </span>
          <span className="font-mono text-mono-md text-primary tabular-nums">
            ₹20,00,000 (₹20 Lakh)
          </span>
        </div>
        <p className="font-mono text-mono-sm text-outline">
          WASD Move · E Interact · Space Use Tool
        </p>
      </footer>
    </div>
  );
}

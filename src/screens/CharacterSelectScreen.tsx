import { ResilientImage } from '../components/ResilientImage';
import { CLEANERS, IMAGES } from '../data/gameData';
import { CleanerId, GameSettings } from '../types/game';
import { soundEngine } from '../utils/audio';

interface CharacterSelectScreenProps {
  selectedCleaner: CleanerId;
  onSelectCleaner: (id: CleanerId) => void;
  onBack: () => void;
  onStartMission: () => void;
  settings: GameSettings;
}

export function CharacterSelectScreen({
  selectedCleaner,
  onSelectCleaner,
  onBack,
  onStartMission,
  settings,
}: CharacterSelectScreenProps) {
  const active = CLEANERS[selectedCleaner];

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-surface-dim">
      {/* Subtle Atmospheric Mansion Backdrop */}
      <ResilientImage
        src={IMAGES.mansionExterior}
        alt=""
        ariaHidden
        className="absolute inset-0 w-full h-full object-cover opacity-20"
        fallbackIcon="castle"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-surface-dim via-surface/85 to-surface-dim pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant/60">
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
              Blackwood Expedition Roster
            </p>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
              CHOOSE YOUR CLEANER
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-low border border-outline-variant">
          <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
            verified_user
          </span>
          <span className="font-body text-body-md text-on-surface">
            Selected: <strong className="text-primary font-headline">{active.name}</strong>
          </span>
        </div>
      </header>

      {/* 3-Character Selection Grid */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-lg flex-1 flex flex-col justify-center gap-gutter-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {(['sparky', 'mira', 'arjun'] as CleanerId[]).map((id) => {
            const c = CLEANERS[id];
            const isSelected = selectedCleaner === id;
            const barBg = c.accentColor === 'tertiary' ? 'bg-tertiary' : 'bg-primary';
            const textAccent = c.accentColor === 'tertiary' ? 'text-tertiary' : 'text-primary';

            return (
              <article
                key={id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  soundEngine.playClick(settings);
                  onSelectCleaner(id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    soundEngine.playClick(settings);
                    onSelectCleaner(id);
                  }
                }}
                className={`rounded-md bg-surface-container-low/95 p-gutter-md flex flex-col justify-between gap-gutter-md cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isSelected
                    ? 'border-2 border-secondary'
                    : 'border border-outline-variant hover:border-primary'
                }`}
              >
                <div className="flex flex-col gap-gutter-md">
                  <div className="relative rounded overflow-hidden border border-outline-variant">
                    <ResilientImage
                      src={c.portraitUrl}
                      alt={`${c.name} full-body character portrait`}
                      className="w-full h-72 object-cover object-top"
                      fallbackIcon="person"
                      fallbackLabel={c.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-dim via-transparent to-transparent pointer-events-none" />
                    {isSelected && (
                      <span className="absolute top-3 right-3 inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-secondary-container text-on-secondary-container border border-secondary/60">
                        <span
                          className="material-symbols-outlined text-label-sm"
                          aria-hidden="true"
                        >
                          radio_button_checked
                        </span>
                        <span className="font-label text-label-sm uppercase">Selected</span>
                      </span>
                    )}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                      <div>
                        <p className={`font-label text-label-sm uppercase ${textAccent}`}>
                          {c.title} · Age {c.age}
                        </p>
                        <h2 className="font-headline text-headline-lg text-on-surface">{c.name}</h2>
                      </div>
                    </div>
                  </div>

                  <p className="font-body text-body-md text-on-surface-variant">{c.description}</p>

                  <div className="p-gutter-sm rounded bg-surface-container border border-outline-variant">
                    <p className={`font-label text-label-sm uppercase ${textAccent}`}>
                      Special Ability · {c.abilityName}
                    </p>
                    <p className="font-body text-body-md text-on-surface text-balance">
                      {c.abilityDescription}
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  {[
                    { label: 'Cleaning', val: c.stats.cleaning },
                    { label: 'Clue Sense', val: c.stats.clueSense },
                    { label: 'Mechanics', val: c.stats.mechanics },
                  ].map((stat) => (
                    <div key={stat.label} className="flex items-center justify-between gap-gutter-md">
                      <span className="font-label text-label-sm text-on-surface-variant w-24">
                        {stat.label}
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-surface-container-highest overflow-hidden">
                        <div
                          className={`h-full ${barBg}`}
                          style={{ width: `${stat.val}%` }}
                        />
                      </div>
                      <span className={`font-mono text-mono-sm tabular-nums ${textAccent}`}>
                        {stat.val}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </main>

      {/* Bottom Action Bar */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg pt-gutter-md border-t border-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-body text-body-md text-on-surface-variant">
          Equipping <span className="text-on-surface font-semibold">{active.gearSummary}</span>
        </p>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(settings);
            onStartMission();
          }}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-primary text-on-primary border border-primary hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer"
        >
          <span className="font-headline text-label-lg uppercase tracking-wider whitespace-nowrap">
            START MISSION
          </span>
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </div>
  );
}

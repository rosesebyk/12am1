import { ResilientImage } from '../components/ResilientImage';
import { BRIEFING_LINES, CLEANERS, IMAGES } from '../data/gameData';
import { CleanerId, GameSettings } from '../types/game';
import { soundEngine } from '../utils/audio';

interface MissionBriefingScreenProps {
  selectedCleaner: CleanerId;
  onBack: () => void;
  onEnterMansion: () => void;
  settings: GameSettings;
}

export function MissionBriefingScreen({
  selectedCleaner,
  onBack,
  onEnterMansion,
  settings,
}: MissionBriefingScreenProps) {
  const cleaner = CLEANERS[selectedCleaner];

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-surface-dim">
      <ResilientImage
        src={IMAGES.entranceHall}
        alt=""
        ariaHidden
        className="absolute inset-0 w-full h-full object-cover opacity-20"
        fallbackIcon="door_front"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-surface-dim via-surface/90 to-surface-dim pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant/60">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(settings);
              onBack();
            }}
            aria-label="Back to Cleaner Selection"
            className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors duration-150 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div>
            <p className="font-label text-label-sm text-primary uppercase tracking-widest">
              Opening · Victor&apos;s Office
            </p>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
              MISSION BRIEFING
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded bg-surface-container-low border border-primary/50">
          <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
            payments
          </span>
          <div>
            <p className="font-label text-label-sm text-on-surface-variant uppercase">
              Contract Reward
            </p>
            <p className="font-mono text-mono-md text-primary tabular-nums">
              ₹20 Lakh (₹20,00,000)
            </p>
          </div>
        </div>
      </header>

      {/* Main Briefing Grid */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Victor Blackwood Portrait & Dialogue */}
        <section className="lg:col-span-5 flex flex-col gap-gutter-md">
          <article className="rounded-md bg-surface-container-low/95 border border-primary/60 overflow-hidden">
            <div className="relative">
              <ResilientImage
                src={IMAGES.victor}
                alt="Victor Blackwood in a dark burgundy velvet Victorian coat"
                className="w-full h-80 object-cover object-top"
                fallbackIcon="person"
                fallbackLabel="Victor Blackwood"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-4 right-4">
                <p className="font-label text-label-sm text-primary uppercase tracking-wider">
                  Employer · Too frightened to enter
                </p>
                <h2 className="font-headline text-headline-lg text-on-surface">
                  Victor Blackwood
                </h2>
              </div>
            </div>

            <div className="p-gutter-md flex flex-col gap-gutter-sm max-h-80 overflow-y-auto">
              {BRIEFING_LINES.map((beat, index) => (
                <p key={index} className="font-body text-body-md text-on-surface">
                  <span
                    className={`font-label text-label-sm uppercase mr-2 ${
                      beat.speaker === 'Victor' ? 'text-primary' : 'text-tertiary'
                    }`}
                  >
                    {beat.speaker}
                  </span>
                  {beat.line}
                </p>
              ))}
            </div>
          </article>
        </section>

        {/* Right: Objectives, Mansion Map & Special Instructions */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <article className="rounded-md bg-surface-container-low/95 border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md text-primary">Mission Objectives</h2>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                Night Shift · 15:00 Limit
              </span>
            </header>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <li className="flex items-start gap-gutter-sm p-gutter-sm rounded bg-surface-container border border-outline-variant">
                <span
                  className="material-symbols-outlined text-primary text-title-lg shrink-0"
                  aria-hidden="true"
                >
                  cleaning_services
                </span>
                <div>
                  <p className="font-label text-label-lg text-on-surface">Clean All Sectors</p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Dust, webs, blood, and rubbish in every room you enter.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-gutter-sm p-gutter-sm rounded bg-surface-container border border-outline-variant">
                <span
                  className="material-symbols-outlined text-primary text-title-lg shrink-0"
                  aria-hidden="true"
                >
                  vpn_key
                </span>
                <div>
                  <p className="font-label text-label-lg text-on-surface">Key and Original Map</p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Two key halves, then the original map in the basement.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-gutter-sm p-gutter-sm rounded bg-surface-container border border-outline-variant">
                <span
                  className="material-symbols-outlined text-tertiary text-title-lg shrink-0"
                  aria-hidden="true"
                >
                  search
                </span>
                <div>
                  <p className="font-label text-label-lg text-on-surface">
                    Inspect Before Disposal
                  </p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Hidden clues are concealed inside apparent trash.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-gutter-sm p-gutter-sm rounded bg-surface-container border border-outline-variant">
                <span
                  className="material-symbols-outlined text-secondary text-title-lg shrink-0"
                  aria-hidden="true"
                >
                  shield
                </span>
                <div>
                  <p className="font-label text-label-lg text-on-surface">Survive the Guardian</p>
                  <p className="font-body text-body-md text-on-surface-variant">
                    The Sacred Cross, once found, holds him back for five minutes.
                  </p>
                </div>
              </li>
            </ul>
          </article>

          {/* Mansion Architectural Map */}
          <article className="rounded-md bg-surface-container-low/95 border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">
                Blackwood Mansion Blueprint
              </h2>
              <span className="font-label text-label-sm text-primary uppercase">
                Six Chapters
              </span>
            </header>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-sm">
              {[
                ['door_front', '1 · Entrance', 'Webs and bats'],
                ['chair', '2 · Living Room', 'First glimpse'],
                ['menu_book', '3 · Library', 'Key half'],
                ['bed', '4 · Bedroom', 'Full key'],
                ['flashlight_on', '5 · Basement', 'Map and cross'],
                ['diamond', '6 · Chamber', '₹20 billion'],
              ].map(([icon, title, note]) => (
                <div
                  key={title}
                  className="p-gutter-sm rounded bg-surface-container border border-outline-variant text-center"
                >
                  <span
                    className="material-symbols-outlined text-primary text-title-lg mb-gutter-xs"
                    aria-hidden="true"
                  >
                    {icon}
                  </span>
                  <p className="font-label text-label-sm text-on-surface">{title}</p>
                  <p className="font-mono text-mono-sm text-on-surface-variant">{note}</p>
                </div>
              ))}
            </div>

            <p className="font-body text-body-md text-on-surface-variant">
              <strong className="text-on-surface">What Victor will not say:</strong> he already
              knows about the ghost. He hired you because he will not risk his own life.
            </p>
          </article>
        </section>
      </main>

      {/* Bottom CTA */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg pt-gutter-md border-t border-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="font-mono text-mono-sm text-on-surface-variant">
          TEAM READY · LEAD CLEANER: {cleaner.name}
        </p>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(settings);
            onEnterMansion();
          }}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-primary text-on-primary border border-primary hover:bg-primary-container hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            door_open
          </span>
          <span className="font-headline text-label-lg uppercase tracking-wider whitespace-nowrap">
            ENTER BLACKWOOD MANSION
          </span>
        </button>
      </footer>
    </div>
  );
}

import { ResilientImage } from '../components/ResilientImage';
import { IMAGES } from '../data/gameData';
import { EndingType, GameSettings } from '../types/game';
import { soundEngine } from '../utils/audio';

interface TreasureChamberScreenProps {
  cluesFound: number;
  onSelectEnding: (ending: EndingType) => void;
  onReturnToMansion: () => void;
  settings: GameSettings;
}

export function TreasureChamberScreen({
  cluesFound,
  onSelectEnding,
  onReturnToMansion,
  settings,
}: TreasureChamberScreenProps) {
  const canSecretEnding = cluesFound >= 6;

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-surface-dim">
      {/* Full-Bleed Final Treasure Chamber Artwork */}
      <ResilientImage
        src={IMAGES.treasureChamber}
        alt="Secret Blackwood Treasure Chamber with massive antique chest overflowing with gold bars, diamonds, and family documents"
        className="absolute inset-0 w-full h-full object-cover object-center"
        fallbackIcon="diamond"
        fallbackLabel="The Blackwood Treasure Chamber"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-surface-dim via-surface-dim/40 to-surface-dim/85 pointer-events-none" />

      {/* Header Achievement Banner */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-primary uppercase tracking-widest">
            Major Story Discovery · Vault Unlocked
          </p>
          <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
            THE BLACKWOOD TREASURE CHAMBER
          </h1>
        </div>

        <div className="px-gutter-lg py-gutter-sm rounded-md bg-surface-container-low/95 border border-primary flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
            diamond
          </span>
          <div>
            <p className="font-label text-label-sm text-on-surface-variant uppercase">
              True Estate Fortune
            </p>
            <p className="font-mono text-mono-md text-primary tabular-nums">
              ₹20,00,00,00,000 (₹20 Billion)
            </p>
          </div>
        </div>
      </header>

      {/* Center Vault Contents & Fate Decision */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-lg">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <article className="p-gutter-md rounded-md bg-surface-container-low/90 border border-primary/50 flex flex-col gap-gutter-xs">
            <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
              savings
            </span>
            <h2 className="font-headline text-title-lg text-primary">Gold Bars &amp; Jewellery</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Antique bullion, royal diamonds, and ruby heirlooms.
            </p>
          </article>
          <article className="p-gutter-md rounded-md bg-surface-container-low/90 border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="material-symbols-outlined text-tertiary text-headline-md" aria-hidden="true">
              description
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">Family Documents</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Sealed deeds proving Victor&apos;s deception.
            </p>
          </article>
          <article className="p-gutter-md rounded-md bg-surface-container-low/90 border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
              map
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">Original Treasure Map</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Completed parchment charting all estate vaults.
            </p>
          </article>
          <article className="p-gutter-md rounded-md bg-surface-container-low/90 border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
              vpn_key
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">The Blackwood Key</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Master brass key to the family legacy chest.
            </p>
          </article>
        </section>

        {/* Final Moral Choice */}
        <section className="p-gutter-lg rounded-md bg-surface-container-low/95 border border-primary/60 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-label text-label-sm text-primary uppercase tracking-wider">
                Final Decision
              </p>
              <h2 className="font-headline text-headline-md text-on-surface">
                Decide the Fate of the Blackwood Fortune
              </h2>
            </div>
            {!canSecretEnding && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(settings);
                  onReturnToMansion();
                }}
                className="px-gutter-md py-gutter-xs rounded bg-surface-container-high border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary font-label text-label-sm cursor-pointer"
              >
                Return to Search Remaining Clues ({cluesFound}/6)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSacredCross(settings);
                onSelectEnding('good');
              }}
              className="p-gutter-md rounded bg-primary text-on-primary text-left flex flex-col gap-gutter-xs hover:bg-primary-container transition-colors duration-150 cursor-pointer"
            >
              <span className="font-headline text-label-lg uppercase">
                Expose Victor&apos;s Greed
              </span>
              <span className="font-body text-body-md">
                Release the Guardian and protect the treasure.
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playGuardianAlert(settings);
                onSelectEnding('bad');
              }}
              className="p-gutter-md rounded bg-secondary-container text-on-secondary-container border border-secondary/50 text-left flex flex-col gap-gutter-xs hover:bg-error-container transition-colors duration-150 cursor-pointer"
            >
              <span className="font-headline text-label-lg uppercase">Hand Over to Victor</span>
              <span className="font-body text-body-md">
                Take your ₹20 lakh payout and walk away.
              </span>
            </button>

            <button
              type="button"
              disabled={!canSecretEnding}
              onClick={() => {
                soundEngine.playClueDiscovered(settings);
                onSelectEnding('secret');
              }}
              className="p-gutter-md rounded bg-tertiary-container text-on-tertiary-container border border-tertiary/50 text-left flex flex-col gap-gutter-xs hover:bg-surface-container-high disabled:opacity-45 disabled:pointer-events-none transition-colors duration-150 cursor-pointer"
            >
              <span className="font-headline text-label-lg uppercase">Find the Last Heir</span>
              <span className="font-body text-body-md">
                {canSecretEnding
                  ? 'All 6 clues & Shimla letter ready! Restore the rightful heir.'
                  : `Requires all 6 clues & Shimla letter (${cluesFound}/6 found).`}
              </span>
            </button>
          </div>
        </section>
      </main>

      <footer className="relative z-10 w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg">
        <p className="font-mono text-mono-sm text-on-surface-variant">
          VICTOR OFFERED ₹20 LAKH · TRUE VALUE ₹20 BILLION
        </p>
      </footer>
    </div>
  );
}

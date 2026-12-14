import { useState } from 'react';
import { GameSettings } from '../types/game';
import { soundEngine } from '../utils/audio';
import { DEFAULT_SETTINGS } from '../utils/storage';

interface SettingsScreenProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onBack: () => void;
}

export function SettingsScreen({ settings, onUpdateSettings, onBack }: SettingsScreenProps) {
  const [draft, setDraft] = useState<GameSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    onUpdateSettings(draft);
    soundEngine.playClueDiscovered(draft);
    setSavedNotice(true);
  };

  const handleReset = () => {
    setDraft(DEFAULT_SETTINGS);
    onUpdateSettings(DEFAULT_SETTINGS);
    soundEngine.playClick(DEFAULT_SETTINGS);
    setSavedNotice(true);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-surface-dim">
      <header className="w-full max-w-5xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant/60">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(draft);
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
              Preferences
            </p>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
              SETTINGS
            </h1>
          </div>
        </div>

        {savedNotice && (
          <span className="px-gutter-md py-gutter-xs rounded bg-primary/20 border border-primary text-primary font-label text-label-sm uppercase">
            Saved
          </span>
        )}
      </header>

      <main className="w-full max-w-5xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl flex-1 items-start">
        {/* Audio & Atmosphere */}
        <section className="p-gutter-lg rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-lg">
          <h2 className="font-headline text-headline-md text-primary border-b border-outline-variant pb-gutter-sm">
            Audio &amp; Horror Atmosphere
          </h2>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="master-vol" className="font-label text-label-lg text-on-surface">
                Master Volume
              </label>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {draft.masterVolume}%
              </span>
            </div>
            <input
              id="master-vol"
              type="range"
              min={0}
              max={100}
              value={draft.masterVolume}
              onChange={(e) => {
                setSavedNotice(false);
                setDraft({ ...draft, masterVolume: Number(e.target.value) });
              }}
              className="w-full accent-primary bg-surface-container-highest rounded cursor-pointer"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="ghost-vol" className="font-label text-label-lg text-on-surface">
                Guardian Audio Cues
              </label>
              <span className="font-mono text-mono-sm text-secondary tabular-nums">
                {draft.ghostAudioVolume}%
              </span>
            </div>
            <input
              id="ghost-vol"
              type="range"
              min={0}
              max={100}
              value={draft.ghostAudioVolume}
              onChange={(e) => {
                setSavedNotice(false);
                setDraft({ ...draft, ghostAudioVolume: Number(e.target.value) });
              }}
              className="w-full accent-secondary bg-surface-container-highest rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
            <div>
              <p className="font-label text-label-lg text-on-surface">
                Drifting Fog &amp; Dust Particles
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                Atmospheric lighting in hallways
              </p>
            </div>
            <input
              type="checkbox"
              checked={draft.driftingFog}
              onChange={(e) => {
                setSavedNotice(false);
                setDraft({ ...draft, driftingFog: e.target.checked });
              }}
              aria-label="Toggle drifting fog"
              className="w-5 h-5 rounded bg-surface-container-high border-outline-variant text-primary focus:ring-primary cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-label text-label-lg text-on-surface">Candlelight Flicker</p>
              <p className="font-body text-body-md text-on-surface-variant">
                Warn visually before blackouts
              </p>
            </div>
            <input
              type="checkbox"
              checked={draft.candlelightFlicker}
              onChange={(e) => {
                setSavedNotice(false);
                setDraft({ ...draft, candlelightFlicker: e.target.checked });
              }}
              aria-label="Toggle candlelight flicker"
              className="w-5 h-5 rounded bg-surface-container-high border-outline-variant text-primary focus:ring-primary cursor-pointer"
            />
          </div>
        </section>

        {/* Controls Reference */}
        <section className="p-gutter-lg rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-primary border-b border-outline-variant pb-gutter-sm">
            Controls Mapping
          </h2>

          <div className="flex flex-col gap-gutter-sm">
            {[
              { action: 'Move Cleaner', key: 'WASD / Arrows' },
              { action: 'Interact / Open / Collect', key: 'E' },
              { action: 'Select & Inspect Objects', key: 'Mouse Click' },
              { action: 'Use Cleaning Tool / Sacred Cross', key: 'Space' },
              { action: 'Open Investigation & Inventory', key: 'Tab' },
            ].map((row) => (
              <div
                key={row.action}
                className="flex items-center justify-between p-gutter-sm rounded bg-surface-container border border-outline-variant"
              >
                <span className="font-body text-body-md text-on-surface">{row.action}</span>
                <span className="font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded bg-surface-container-high text-primary whitespace-nowrap">
                  {row.key}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="w-full max-w-5xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg pt-gutter-md border-t border-outline-variant/60 flex items-center justify-end gap-gutter-md">
        <button
          type="button"
          onClick={handleReset}
          className="px-gutter-lg py-gutter-md rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary transition-colors duration-150 cursor-pointer"
        >
          <span className="font-headline text-label-lg uppercase whitespace-nowrap">
            RESET DEFAULTS
          </span>
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="px-gutter-xl py-gutter-md rounded bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150 cursor-pointer"
        >
          <span className="font-headline text-label-lg uppercase whitespace-nowrap">
            SAVE SETTINGS
          </span>
        </button>
      </footer>
    </div>
  );
}

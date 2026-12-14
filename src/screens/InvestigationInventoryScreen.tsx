import { useEffect, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { CLEANERS, CLUES, SUSPICIOUS_ARTIFACTS } from '../data/gameData';
import { CleanerId, GameSettings, InventoryCategory } from '../types/game';
import { soundEngine } from '../utils/audio';

interface InvestigationInventoryScreenProps {
  cleanerId: CleanerId;
  discoveredClues: string[];
  mapPieces: number;
  hasVaultKey: boolean;
  sacredCrossCharges: number;
  baggedSuspiciousIds: string[];
  inspectedSuspiciousIds: string[];
  disposedSuspiciousIds: string[];
  onInspectArtifact: (id: string) => void;
  onDisposeArtifact: (id: string) => void;
  onClose: () => void;
  settings: GameSettings;
}

export function InvestigationInventoryScreen({
  cleanerId,
  discoveredClues,
  mapPieces,
  hasVaultKey,
  sacredCrossCharges,
  baggedSuspiciousIds,
  inspectedSuspiciousIds,
  disposedSuspiciousIds,
  onInspectArtifact,
  onDisposeArtifact,
  onClose,
  settings,
}: InvestigationInventoryScreenProps) {
  const [filter, setFilter] = useState<'all' | InventoryCategory>('all');
  const cleaner = CLEANERS[cleanerId];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab' || e.key === 'Escape') {
        e.preventDefault();
        soundEngine.playClick(settings);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, settings]);

  // Build categorized inventory items from live run state
  const inventoryCards = [
    ...discoveredClues.map((cid) => {
      const c = CLUES[cid];
      return {
        id: c.id,
        category: 'clue' as InventoryCategory,
        eyebrow: c.eyebrow,
        title: c.title,
        desc: c.summary,
        icon: c.icon,
        accent: c.accent,
      };
    }),
    ...(mapPieces > 0
      ? [
          {
            id: 'treasure_map',
            category: 'key' as InventoryCategory,
            eyebrow: 'Treasure Map',
            title: `Vault Blueprint (${mapPieces}/3)`,
            desc: 'Marks the hidden Basement iron door.',
            icon: 'map',
            accent: 'primary' as const,
          },
        ]
      : []),
    ...(hasVaultKey
      ? [
          {
            id: 'vault_key',
            category: 'key' as InventoryCategory,
            eyebrow: 'Master Key',
            title: 'Blackwood Vault Key (1/1)',
            desc: 'Unlocks the hidden iron door in the Basement.',
            icon: 'vpn_key',
            accent: 'primary' as const,
          },
        ]
      : []),
    {
      id: 'sacred_cross',
      category: 'tool' as InventoryCategory,
      eyebrow: 'Protection',
      title: `Sacred Cross (${sacredCrossCharges} Charges)`,
      desc: 'Repels the Blackwood Guardian during blackouts.',
      icon: 'shield',
      accent: 'tertiary' as const,
    },
    {
      id: 'primary_tool',
      category: 'tool' as InventoryCategory,
      eyebrow: 'Cleaning Gear',
      title: cleaner.gearSummary,
      desc: `${cleaner.abilityName}: ${cleaner.abilityDescription}`,
      icon: cleaner.primaryToolIcon,
      accent: 'primary' as const,
    },
  ];

  const filteredCards = inventoryCards.filter(
    (item) => filter === 'all' || item.category === filter
  );

  // Determine active workbench artifact (un-disposed bagged item first, else first remaining preview)
  const activeArtifactId =
    baggedSuspiciousIds.find((id) => !disposedSuspiciousIds.includes(id)) ??
    (baggedSuspiciousIds.length === 0 ? null : baggedSuspiciousIds[0]);

  const activeArtifact = activeArtifactId ? SUSPICIOUS_ARTIFACTS[activeArtifactId] : null;
  const isInspected = activeArtifact
    ? inspectedSuspiciousIds.includes(activeArtifact.id)
    : false;
  const isDisposed = activeArtifact
    ? disposedSuspiciousIds.includes(activeArtifact.id)
    : false;

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between bg-surface-dim">
      <header className="w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pt-gutter-lg pb-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant/60">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(settings);
              onClose();
            }}
            aria-label="Return to Mansion"
            className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors duration-150 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div>
            <p className="font-label text-label-sm text-primary uppercase tracking-widest">
              Field Evidence &amp; Disposal
            </p>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-surface">
              INVESTIGATION &amp; INVENTORY
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <span className="font-mono text-mono-sm px-gutter-md py-gutter-xs rounded bg-surface-container-low border border-primary/50 text-primary tabular-nums">
            {discoveredClues.length} / 6 CLUES
          </span>
          <span className="font-mono text-mono-sm px-gutter-md py-gutter-xs rounded bg-surface-container-low border border-outline-variant text-on-surface tabular-nums">
            KEY: {hasVaultKey ? '1 / 1' : '0 / 1'}
          </span>
        </div>
      </header>

      <main className="w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl py-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl flex-1 items-start">
        {/* Left: Categorized Inventory */}
        <section className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap gap-gutter-sm">
            {[
              { id: 'all', label: `All Items (${inventoryCards.length})` },
              { id: 'clue', label: 'Clues & Docs' },
              { id: 'key', label: 'Map & Keys' },
              { id: 'tool', label: 'Cleaning & Protection' },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick(settings);
                    setFilter(tab.id as 'all' | InventoryCategory);
                  }}
                  className={`px-gutter-md py-gutter-sm rounded font-label text-label-sm uppercase cursor-pointer transition-colors duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {filteredCards.map((item) => (
              <article
                key={item.id}
                className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex items-start gap-gutter-md"
              >
                <span
                  className={`material-symbols-outlined text-headline-md shrink-0 ${
                    item.accent === 'tertiary' ? 'text-tertiary' : 'text-primary'
                  }`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <div>
                  <p
                    className={`font-label text-label-sm uppercase ${
                      item.accent === 'tertiary' ? 'text-tertiary' : 'text-primary'
                    }`}
                  >
                    {item.eyebrow}
                  </p>
                  <h2 className="font-body text-title-lg text-on-surface">{item.title}</h2>
                  <p className="font-body text-body-md text-on-surface-variant">{item.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Right: Inspect Before Disposing Workbench */}
        <section className="lg:col-span-5 flex flex-col gap-gutter-md">
          {activeArtifact ? (
            <article className="rounded-md bg-surface-container-low border-2 border-primary/70 overflow-hidden flex flex-col">
              <ResilientImage
                src={activeArtifact.imageUrl}
                alt={activeArtifact.title}
                className="w-full h-64 object-cover"
                fallbackIcon="inventory_2"
                fallbackLabel={activeArtifact.title}
              />
              <div className="p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-secondary uppercase">
                    {activeArtifact.eyebrow}
                  </span>
                  <span
                    className={`font-mono text-mono-sm ${
                      isInspected ? 'text-primary' : 'text-secondary'
                    }`}
                  >
                    {isDisposed
                      ? 'DISPOSED'
                      : isInspected
                        ? activeArtifact.grantsKey
                          ? 'KEY FOUND!'
                          : 'MAP FRAGMENT FOUND!'
                        : 'UNINSPECTED'}
                  </span>
                </div>

                <h2 className="font-headline text-headline-md text-on-surface">
                  {activeArtifact.title}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  {isInspected ? activeArtifact.inspectedDesc : activeArtifact.uninspectedDesc}
                </p>

                <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  <button
                    type="button"
                    disabled={isInspected}
                    onClick={() => {
                      soundEngine.playClueDiscovered(settings);
                      onInspectArtifact(activeArtifact.id);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md rounded bg-primary text-on-primary hover:bg-primary-container disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      search
                    </span>
                    <span className="font-headline text-label-lg uppercase whitespace-nowrap">
                      {isInspected ? 'INSPECTED' : 'INSPECT OBJECT'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!isInspected || isDisposed}
                    onClick={() => {
                      soundEngine.playClean(settings);
                      onDisposeArtifact(activeArtifact.id);
                    }}
                    className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      delete
                    </span>
                    <span className="font-label text-label-lg whitespace-nowrap">
                      {isDisposed ? 'Disposed' : 'Dispose'}
                    </span>
                  </button>
                </div>
              </div>
            </article>
          ) : (
            <article className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm text-primary">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  inventory_2
                </span>
                <h2 className="font-headline text-headline-md">Inspection Workbench Empty</h2>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">
                Bag suspicious debris in the Parlor &amp; Bedroom (Tattered Velvet Music Box) or
                Basement (Sooty Copper Urn) using [E], then inspect it here before disposing!
              </p>
            </article>
          )}
        </section>
      </main>

      <footer className="w-full max-w-7xl mx-auto px-gutter-lg lg:px-gutter-xl pb-gutter-lg pt-gutter-md border-t border-outline-variant/60 flex items-center justify-between gap-gutter-md">
        <p className="font-body text-body-md text-on-surface-variant">
          Rule: Never dispose of suspicious objects without inspecting them first.
        </p>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick(settings);
            onClose();
          }}
          className="font-mono text-mono-sm text-primary hover:underline cursor-pointer whitespace-nowrap"
        >
          [TAB] Close Inventory
        </button>
      </footer>
    </div>
  );
}

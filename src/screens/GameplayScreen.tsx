import { useMemo } from 'react';
import { CLEANERS, ROOMS, ROOM_HOTSPOTS, formatInr, formatTime } from '../data/gameData';
import { MansionViewport3D } from '../three/MansionViewport3D';
import {
  CleanerId,
  ClueItem,
  GameSettings,
  RoomHotspot,
  RoomId,
} from '../types/game';
import { soundEngine } from '../utils/audio';

interface GameplayScreenProps {
  cleanerId: CleanerId;
  currentRoom: RoomId;
  onChangeRoom: (room: RoomId) => void;
  fear: number;
  timeLeft: number;
  sacredCrossCharges: number;
  crossShieldSeconds: number;
  cleanedPct: number;
  discoveredClues: string[];
  keyParts: number;
  hasOriginalMap: boolean;
  treasureInr: number;
  completedHotspots: string[];
  baggedSuspiciousIds: string[];
  equippedTool: 'primary' | 'flashlight';
  onToggleTool: (tool: 'primary' | 'flashlight') => void;
  onInteractHotspot: (hotspot: RoomHotspot) => void;
  onOpenInventory: () => void;
  onOpenMenu: () => void;
  onTriggerGhostEncounter: () => void;
  activeClueModal: ClueItem | null;
  onCloseClueModal: () => void;
  statusBanner: string;
  settings: GameSettings;
}

export function GameplayScreen({
  cleanerId,
  currentRoom,
  onChangeRoom,
  fear,
  timeLeft,
  sacredCrossCharges,
  crossShieldSeconds,
  cleanedPct,
  discoveredClues,
  keyParts,
  hasOriginalMap,
  treasureInr,
  completedHotspots,
  baggedSuspiciousIds,
  equippedTool,
  onToggleTool,
  onInteractHotspot,
  onOpenInventory,
  onOpenMenu,
  onTriggerGhostEncounter,
  activeClueModal,
  onCloseClueModal,
  statusBanner,
  settings,
}: GameplayScreenProps) {
  const cleaner = CLEANERS[cleanerId];
  const room = ROOMS[currentRoom];

  const remainingRoomTasks = useMemo(() => {
    return ROOM_HOTSPOTS.filter(
      (h) =>
        h.roomId === currentRoom &&
        h.type !== 'door' &&
        !completedHotspots.includes(h.id) &&
        !(h.type === 'suspicious' && h.suspiciousId && baggedSuspiciousIds.includes(h.suspiciousId))
    ).length;
  }, [currentRoom, completedHotspots, baggedSuspiciousIds]);

  const isBasement = currentRoom === 'basement';
  const fearBarColor = fear >= 70 ? 'bg-secondary' : fear >= 45 ? 'bg-primary' : 'bg-secondary';
  const hudAccentBorder = isBasement ? 'border-secondary/60' : 'border-primary/40';

  return (
    <div className="relative h-screen w-full overflow-hidden flex flex-col justify-between bg-surface-dim select-none">
      {/* Real-Time 3D WebGL Mansion & Articulated Cleaner */}
      <MansionViewport3D
        cleanerId={cleanerId}
        currentRoom={currentRoom}
        equippedTool={equippedTool}
        fear={fear}
        completedHotspots={completedHotspots}
        baggedSuspiciousIds={baggedSuspiciousIds}
        paused={Boolean(activeClueModal)}
        settings={settings}
        onInteractHotspot={onInteractHotspot}
        onTriggerGhostEncounter={onTriggerGhostEncounter}
        onOpenInventory={onOpenInventory}
        onToggleTool={onToggleTool}
      />

      {/* TOP HUD CLUSTER (Unobstructed Center 3D Viewport) */}
      <header className="relative z-20 w-full p-gutter-md lg:p-gutter-lg flex flex-wrap items-start justify-between gap-gutter-md pointer-events-none">
        {/* Top-Left: Vitality / Fear & Objectives */}
        <div className="flex flex-col gap-gutter-sm w-full sm:w-72 pointer-events-auto">
          <div
            className={`p-gutter-md rounded-md bg-surface-container-low/95 border flex flex-col gap-gutter-sm ${
              isBasement || fear >= 65 ? 'border-secondary/70' : 'border-outline-variant'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`font-label text-label-sm uppercase ${
                  fear >= 65 ? 'text-secondary' : 'text-on-surface'
                }`}
              >
                {room.dangerLevel === 'HIGH' ? 'High Danger · Fear' : 'Vitality / Fear'}
              </span>
              <span className="font-mono text-mono-sm text-secondary tabular-nums">
                Fear {Math.round(fear)}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${fearBarColor}`}
                style={{ width: `${Math.min(100, Math.max(4, fear))}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant/60">
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-tertiary text-title-lg"
                  aria-hidden="true"
                >
                  shield
                </span>
                <span className="font-label text-label-sm text-tertiary">Sacred Cross</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(settings);
                  onTriggerGhostEncounter();
                }}
                title="Confront the Blackwood Guardian"
                className="font-mono text-mono-sm text-on-tertiary-container bg-tertiary-container px-gutter-sm py-gutter-xs rounded hover:opacity-90 cursor-pointer"
              >
                {crossShieldSeconds > 0
                  ? formatTime(crossShieldSeconds)
                  : sacredCrossCharges > 0
                    ? 'READY · 5:00'
                    : 'NOT FOUND'}
              </button>
            </div>
          </div>

          {/* Sector Objectives Mini-Panel */}
          <div className="hidden md:flex flex-col gap-gutter-xs p-gutter-md rounded-md bg-surface-container-low/95 border border-outline-variant">
            <div className="flex items-center justify-between">
              <p className="font-label text-label-sm text-primary uppercase">
                {room.chapter} · {room.name}
              </p>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {remainingRoomTasks} tasks left
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">{statusBanner}</p>
          </div>
        </div>

        {/* Top-Center: Timer, Cleaning Progress, Clues & Treasure */}
        <div
          className={`flex flex-wrap items-center gap-gutter-md px-gutter-lg py-gutter-sm rounded-md bg-surface-container-low/95 border pointer-events-auto ${hudAccentBorder}`}
        >
          <div className="flex items-center gap-gutter-xs">
            <span
              className={`material-symbols-outlined text-title-lg ${
                timeLeft < 180 ? 'text-secondary' : 'text-primary'
              }`}
              aria-hidden="true"
            >
              timer
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {formatTime(timeLeft)}
            </span>
          </div>
          <span className="text-outline-variant">|</span>
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
              cleaning_services
            </span>
            <span className="font-mono text-mono-md text-primary tabular-nums">{cleanedPct}%</span>
          </div>
          <span className="text-outline-variant">|</span>
          <div className="flex items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined text-tertiary text-title-lg"
              aria-hidden="true"
            >
              description
            </span>
            <span className="font-mono text-mono-md text-tertiary tabular-nums">
              {discoveredClues.length} / 6 Clues
            </span>
          </div>
          <span className="text-outline-variant">|</span>
          <div className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
              diamond
            </span>
            <span className="font-mono text-mono-md text-primary tabular-nums">
              {formatInr(treasureInr)}
            </span>
          </div>
        </div>

        {/* Top-Right: Interactive Minimap */}
          <aside className="hidden sm:flex flex-col gap-gutter-xs p-gutter-sm rounded-md bg-surface-container-low/95 border border-outline-variant w-64 pointer-events-auto">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-primary uppercase">{room.chapter}</span>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              {room.floorLabel}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-gutter-xs">
            {(['hall', 'living', 'library', 'bedroom', 'basement'] as RoomId[]).map((rId) => {
              const r = ROOMS[rId];
              const isCurrent = currentRoom === rId;
              const isConnected = room.connectedRooms.includes(rId);
              return (
                <button
                  key={rId}
                  type="button"
                  onClick={() => {
                    if (!isCurrent) {
                      soundEngine.playClick(settings);
                      onChangeRoom(rId);
                    }
                  }}
                  title={`Travel to ${r.name}`}
                  className={`h-8 rounded-sm border flex items-center justify-center cursor-pointer transition-colors duration-150 ${
                    isCurrent
                      ? 'bg-primary/30 border-primary text-primary'
                      : isConnected
                        ? 'bg-surface-container border-outline-variant text-on-surface hover:border-primary'
                        : 'bg-surface-container-lowest border-outline-variant/60 text-on-surface-variant hover:border-primary/60'
                  }`}
                >
                  <span className="font-mono text-mono-sm">{r.shortCode}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(settings);
                onOpenMenu();
              }}
              className="font-label text-label-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Main Menu
            </button>
            <span className="font-mono text-mono-sm text-outline">
              {keyParts >= 2 && hasOriginalMap ? 'Chamber Ready' : 'Chamber Locked'}
            </span>
          </div>
        </aside>
      </header>

      {/* BOTTOM HUD CLUSTER */}
      <footer className="relative z-20 w-full p-gutter-md lg:p-gutter-lg flex flex-wrap items-end justify-between gap-gutter-md pointer-events-none">
        {/* Equipped Tool */}
        <div className="px-gutter-md py-gutter-sm rounded-md bg-surface-container-low/95 border border-primary/60 flex items-center gap-gutter-sm pointer-events-auto">
          <span
            className="material-symbols-outlined text-primary text-headline-md"
            aria-hidden="true"
          >
            {equippedTool === 'flashlight' ? 'flashlight_on' : cleaner.primaryToolIcon}
          </span>
          <div>
            <p className="font-label text-label-sm text-on-surface-variant uppercase">
              Equipped Tool
            </p>
            <p className="font-label text-label-lg text-primary">
              {equippedTool === 'flashlight' ? 'Brass Flashlight [SPACE]' : cleaner.primaryToolName}
            </p>
          </div>
        </div>

        {/* Inventory Quick Slots */}
        <div className="flex flex-wrap items-center gap-gutter-sm p-gutter-sm rounded-md bg-surface-container-low/95 border border-outline-variant pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(settings);
              onToggleTool('primary');
            }}
            className={`px-gutter-md py-gutter-sm rounded border flex items-center gap-gutter-xs cursor-pointer transition-colors duration-150 ${
              equippedTool === 'primary'
                ? 'bg-surface-container-high border-primary text-primary'
                : 'bg-surface-container border-outline-variant text-on-surface hover:border-primary'
            }`}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {cleaner.primaryToolIcon}
            </span>
            <span className="font-label text-label-sm whitespace-nowrap">
              {cleanerId === 'arjun' ? 'Wrench' : cleanerId === 'mira' ? 'Lens' : 'Broom'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(settings);
              onToggleTool('flashlight');
            }}
            className={`px-gutter-md py-gutter-sm rounded border flex items-center gap-gutter-xs cursor-pointer transition-colors duration-150 ${
              equippedTool === 'flashlight'
                ? 'bg-surface-container-high border-tertiary text-tertiary'
                : 'bg-surface-container border-outline-variant text-on-surface hover:border-primary'
            }`}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              flashlight_on
            </span>
            <span className="font-label text-label-sm whitespace-nowrap">Light</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(settings);
              onOpenInventory();
            }}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container border border-outline-variant text-tertiary flex items-center gap-gutter-xs hover:border-tertiary cursor-pointer transition-colors duration-150"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              photo_library
            </span>
            <span className="font-label text-label-sm whitespace-nowrap">
              Clues ({discoveredClues.length})
              {baggedSuspiciousIds.length > 0 ? ` · ${baggedSuspiciousIds.length} To Inspect` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick(settings);
              onOpenInventory();
            }}
            className={`px-gutter-md py-gutter-sm rounded bg-surface-container border flex items-center gap-gutter-xs cursor-pointer transition-colors duration-150 ${
              keyParts >= 2 && hasOriginalMap
                ? 'border-primary text-primary'
                : 'border-outline-variant text-outline hover:border-primary'
            }`}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              vpn_key
            </span>
            <span className="font-label text-label-sm whitespace-nowrap">
              Key {keyParts}/2 · Map {hasOriginalMap ? '1/1' : '0/1'}
            </span>
          </button>
        </div>

        {/* Controls Legend */}
        <div className="px-gutter-md py-gutter-sm rounded-md bg-surface-container-low/95 border border-outline-variant pointer-events-auto">
          <p className="font-mono text-mono-sm text-on-surface-variant">
            WASD Move · Shift Sprint · Drag Orbit · C Center · E Interact · Space Clean · Tab Bag
          </p>
        </div>
      </footer>

      {/* Dramatic "CLUE DISCOVERED" Modal */}
      {activeClueModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clue-modal-title"
          className="fixed inset-0 z-50 bg-scrim/80 flex items-center justify-center p-gutter-md"
        >
          <div className="rounded-md bg-surface-container-low text-on-surface border-2 border-primary p-gutter-lg max-w-md w-full shadow-2xl">
            <header className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
              <div>
                <p className="font-label text-label-sm text-primary uppercase tracking-widest">
                  {activeClueModal.modalSubhead}
                </p>
                <h2 id="clue-modal-title" className="font-headline text-headline-md text-primary">
                  CLUE DISCOVERED
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseClueModal}
                aria-label="Close clue popup"
                className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-on-surface flex items-center justify-center hover:border-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </header>
            <div className="py-gutter-md flex flex-col gap-gutter-sm">
              <p className="font-body text-title-lg text-on-surface">{activeClueModal.title}</p>
              <p className="font-body text-body-md text-on-surface-variant">
                {activeClueModal.modalBody}
              </p>
            </div>
            <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-outline-variant">
              <button
                type="button"
                onClick={onCloseClueModal}
                className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-container transition-colors duration-150 cursor-pointer"
              >
                <span className="font-headline text-label-lg uppercase whitespace-nowrap">
                  COLLECT CLUE
                </span>
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

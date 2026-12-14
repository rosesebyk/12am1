import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CLEANERS,
  CLUES,
  ROOMS,
  ROOM_HOTSPOTS,
  SUSPICIOUS_ARTIFACTS,
  formatInr,
} from './data/gameData';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { CharacterSelectScreen } from './screens/CharacterSelectScreen';
import { GameplayScreen } from './screens/GameplayScreen';
import { GhostEncounterScreen } from './screens/GhostEncounterScreen';
import { InvestigationInventoryScreen } from './screens/InvestigationInventoryScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { MissionBriefingScreen } from './screens/MissionBriefingScreen';
import { MissionResultsScreen } from './screens/MissionResultsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TreasureChamberScreen } from './screens/TreasureChamberScreen';
import {
  CleanerId,
  ClueItem,
  EndingType,
  GameSettings,
  LeaderboardEntry,
  RoomHotspot,
  RoomId,
  RunSummary,
  ScreenId,
} from './types/game';
import { soundEngine } from './utils/audio';
import {
  loadLeaderboard,
  loadSettings,
  loadUnlockedAchievements,
  loadUnlockedEndings,
  recordLeaderboardRun,
  saveSettings,
  unlockAchievement,
  unlockEnding,
} from './utils/storage';

const TOTAL_CLEAN_WEIGHT = ROOM_HOTSPOTS.reduce(
  (sum, h) => sum + (h.cleanWeight ?? 0),
  0
);

const INITIAL_MISSION_SECONDS = 900; // 15:00

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('main_menu');
  const [selectedCleaner, setSelectedCleaner] = useState<CleanerId>('sparky');
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>(() =>
    loadUnlockedAchievements()
  );
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard()
  );
  const [unlockedEndings, setUnlockedEndings] = useState<string[]>(() =>
    loadUnlockedEndings()
  );

  // Active Mission State
  const [currentRoom, setCurrentRoom] = useState<RoomId>('hall');
  const [fear, setFear] = useState<number>(28);
  const [timeLeft, setTimeLeft] = useState<number>(INITIAL_MISSION_SECONDS);
  const [sacredCrossCharges, setSacredCrossCharges] = useState<number>(0);
  const [crossShieldSeconds, setCrossShieldSeconds] = useState<number>(0);
  const crossShieldRef = useRef(0);
  crossShieldRef.current = crossShieldSeconds;
  const [discoveredClues, setDiscoveredClues] = useState<string[]>([]);
  const [keyParts, setKeyParts] = useState<number>(0);
  const [hasOriginalMap, setHasOriginalMap] = useState<boolean>(false);
  const [treasureInr, setTreasureInr] = useState<number>(0);
  const [completedHotspots, setCompletedHotspots] = useState<string[]>([]);
  const [baggedSuspiciousIds, setBaggedSuspiciousIds] = useState<string[]>([]);
  const [inspectedSuspiciousIds, setInspectedSuspiciousIds] = useState<string[]>([]);
  const [disposedSuspiciousIds, setDisposedSuspiciousIds] = useState<string[]>([]);
  const [equippedTool, setEquippedTool] = useState<'primary' | 'flashlight'>('primary');
  const [activeClueModal, setActiveClueModal] = useState<ClueItem | null>(null);
  const [statusBanner, setStatusBanner] = useState<string>(
    'Clean the Entrance Hall and inspect crates for clues.'
  );
  const [visitedBasement, setVisitedBasement] = useState<boolean>(false);
  const [guardianCooldown, setGuardianCooldown] = useState<number>(0);
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);

  const cleanedPct = useMemo(() => {
    if (TOTAL_CLEAN_WEIGHT === 0) return 0;
    const doneWeight = ROOM_HOTSPOTS.reduce((sum, h) => {
      if (completedHotspots.includes(h.id)) {
        return sum + (h.cleanWeight ?? 0);
      }
      return sum;
    }, 0);
    return Math.min(100, Math.round((doneWeight / TOTAL_CLEAN_WEIGHT) * 100));
  }, [completedHotspots]);

  const grantAchievement = useCallback((id: string) => {
    setUnlockedAchievements(unlockAchievement(id));
  }, []);

  const resetMissionState = useCallback(() => {
    setCurrentRoom('hall');
    setFear(24);
    setTimeLeft(INITIAL_MISSION_SECONDS);
    setSacredCrossCharges(0);
    setCrossShieldSeconds(0);
    setDiscoveredClues([]);
    setKeyParts(0);
    setHasOriginalMap(false);
    setTreasureInr(0);
    setCompletedHotspots([]);
    setBaggedSuspiciousIds([]);
    setInspectedSuspiciousIds([]);
    setDisposedSuspiciousIds([]);
    setEquippedTool(selectedCleaner === 'mira' ? 'flashlight' : 'primary');
    setActiveClueModal(null);
    setStatusBanner('Chapter 1. Clean the entrance hall. Press [E] to inspect, [SPACE] to clean.');
    setVisitedBasement(false);
    setGuardianCooldown(12);
    setRunSummary(null);
  }, [selectedCleaner]);

  // Countdown timer & atmospheric fear loop during active gameplay
  useEffect(() => {
    if (screen !== 'gameplay' || activeClueModal) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
      setGuardianCooldown((cd) => Math.max(0, cd - 1));
      const shielded = crossShieldRef.current > 0;
      if (shielded) {
        setCrossShieldSeconds((shield) => Math.max(0, shield - 1));
      }

      setFear((prevFear) => {
        if (shielded) {
          return Math.max(12, prevFear - 1.1);
        }
        const roomFactor = currentRoom === 'basement' ? 0.65 : currentRoom === 'hall' ? 0.25 : 0.4;
        const lightRelief = equippedTool === 'flashlight' ? 0.75 : 1;
        const steadyNerve = selectedCleaner === 'sparky' ? 0.8 : 1;
        const next = Math.min(100, prevFear + roomFactor * lightRelief * steadyNerve);

        if (next >= 82 && guardianCooldown <= 0 && !shielded) {
          setGuardianCooldown(35);
          setScreen('ghost_encounter');
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [screen, activeClueModal, currentRoom, equippedTool, selectedCleaner, guardianCooldown]);

  // Check Spotless Manor achievement whenever cleanedPct reaches 100
  useEffect(() => {
    if (cleanedPct >= 100) {
      grantAchievement('spotless_manor');
    }
  }, [cleanedPct, grantAchievement]);

  // Check Nothing Goes to Waste achievement when all 2 suspicious artifacts inspected & disposed
  useEffect(() => {
    if (
      inspectedSuspiciousIds.length >= 2 &&
      disposedSuspiciousIds.length >= 2
    ) {
      grantAchievement('nothing_goes_to_waste');
    }
  }, [inspectedSuspiciousIds, disposedSuspiciousIds, grantAchievement]);

  const handleUpdateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleChangeRoom = useCallback(
    (room: RoomId) => {
      setCurrentRoom(room);
      const r = ROOMS[room];
      setStatusBanner(r.ambientNote);
      if (room === 'basement' && !visitedBasement) {
        setVisitedBasement(true);
        setFear((f) => Math.min(85, f + 14));
        setStatusBanner('Chapter 5. The cellar is black. Use the flashlight. The Guardian is closer now.');
      }
    },
    [visitedBasement]
  );

  const handleInteractHotspot = useCallback(
    (h: RoomHotspot) => {
      if (h.type === 'door' && h.targetRoom) {
        soundEngine.playClick(settings);
        handleChangeRoom(h.targetRoom);
        return;
      }

      if (h.type === 'vault_door') {
        if (keyParts < 2 || !hasOriginalMap) {
          soundEngine.playGuardianAlert(settings);
          setStatusBanner(
            `The chamber stays shut. Treasure key ${keyParts}/2. Original map ${hasOriginalMap ? 'found' : 'still missing'}.`
          );
          return;
        }
        soundEngine.playSacredCross(settings);
        grantAchievement('twenty_billion_secret');
        setScreen('treasure_chamber');
        return;
      }

      // Mark completed if not already
      if (!completedHotspots.includes(h.id)) {
        setCompletedHotspots((prev) => [...prev, h.id]);
      }

      let bannerParts: string[] = [];

      if (h.type === 'clean' || h.type === 'hazard') {
        soundEngine.playClean(settings);
        if (h.type === 'hazard') {
          setFear((f) => Math.max(0, f - 6));
          bannerParts.push('Roosting bats dispersed safely.');
        } else {
          bannerParts.push(`Cleaned: ${h.label}.`);
        }
      }

      if (h.valueInr) {
        const bonus =
          selectedCleaner === 'arjun' && h.requiresMechanics ? 25000 : 0;
        const gained = h.valueInr + bonus;
        setTreasureInr((prev) => prev + gained);
        bannerParts.push(`Recovered ${formatInr(gained)}.`);
      }

      if (h.grantsKeyPart) {
        const next = Math.min(2, keyParts + 1);
        setKeyParts(next);
        bannerParts.push(next >= 2 ? 'Treasure key assembled.' : 'Found a treasure key half.');
      }

      if (h.grantsSacredCross) {
        setSacredCrossCharges((prev) => Math.max(prev, 1));
        bannerParts.push('Sacred Cross found. It protects the team for five minutes.');
      }

      if (h.type === 'suspicious' && h.suspiciousId) {
        soundEngine.playClueDiscovered(settings);
        if (!baggedSuspiciousIds.includes(h.suspiciousId)) {
          setBaggedSuspiciousIds((prev) => [...prev, h.suspiciousId!]);
        }
        const art = SUSPICIOUS_ARTIFACTS[h.suspiciousId];
        setStatusBanner(
          `Bagged "${art.title}"! Press [TAB] to inspect it before disposing.`
        );
        return;
      }

      if (h.clueId) {
        const clue = CLUES[h.clueId];
        if (!discoveredClues.includes(h.clueId)) {
          soundEngine.playClueDiscovered(settings);
          setDiscoveredClues((prev) => [...prev, h.clueId!]);
          setActiveClueModal(clue);
        }
        if (selectedCleaner === 'mira' && h.requiresKeenEye) {
          bannerParts.push('Keen Eye spotted hidden latch!');
        }
        if (selectedCleaner === 'arjun' && h.requiresMechanics) {
          bannerParts.push('Master Tinkerer forced the lock cleanly!');
        }
      }

      if (bannerParts.length > 0) {
        setStatusBanner(bannerParts.join(' '));
      }
    },
    [
      settings,
      handleChangeRoom,
      keyParts,
      hasOriginalMap,
      grantAchievement,
      completedHotspots,
      selectedCleaner,
      baggedSuspiciousIds,
      discoveredClues,
    ]
  );

  const handleInspectArtifact = (artifactId: string) => {
    const art = SUSPICIOUS_ARTIFACTS[artifactId];
    if (!art || inspectedSuspiciousIds.includes(artifactId)) return;

    setInspectedSuspiciousIds((prev) => [...prev, artifactId]);
    if (art.grantsKeyPart) {
      setKeyParts((prev) => Math.min(2, prev + 1));
    }
    if (art.grantsOriginalMap || art.grantsMapPiece) {
      setHasOriginalMap(true);
    }
    if (art.grantsSacredCross) {
      setSacredCrossCharges((prev) => Math.max(prev, 1));
    }
    if (art.valueInr) {
      setTreasureInr((prev) => prev + art.valueInr!);
    }
    if (art.grantsClueId && !discoveredClues.includes(art.grantsClueId)) {
      setDiscoveredClues((prev) => [...prev, art.grantsClueId!]);
    }
  };

  const handleDisposeArtifact = (artifactId: string) => {
    if (!inspectedSuspiciousIds.includes(artifactId)) return;
    if (!disposedSuspiciousIds.includes(artifactId)) {
      setDisposedSuspiciousIds((prev) => [...prev, artifactId]);
    }
  };

  const handleSelectEnding = (ending: EndingType) => {
    const elapsed = Math.max(120, INITIAL_MISSION_SECONDS - timeLeft);
    const cluesCount = discoveredClues.length;
    const rank: RunSummary['rank'] =
      ending === 'secret' || (ending === 'good' && cleanedPct >= 85 && cluesCount >= 5)
        ? 'S-RANK'
        : ending === 'good'
          ? 'A-RANK'
          : cluesCount >= 4
            ? 'B-RANK'
            : 'C-RANK';

    if (ending === 'secret') {
      grantAchievement('the_last_heir');
    }
    if (elapsed < 600) {
      grantAchievement('midnight_speedrun');
    }

    const cleanerName =
      CLEANERS[selectedCleaner].name.charAt(0) +
      CLEANERS[selectedCleaner].name.slice(1).toLowerCase();

    const endingLabel =
      ending === 'secret'
        ? 'Secret · The Last Heir'
        : ending === 'good'
          ? 'Treasure Ending'
          : 'Greed Ending';

    const updatedBoard = recordLeaderboardRun({
      id: `run_${Date.now()}`,
      cleanerName,
      ending,
      endingLabel,
      cluesFound: cluesCount,
      timeSeconds: elapsed,
      cleanedPct,
      isPlayerRun: true,
    });
    setLeaderboard(updatedBoard);
    setUnlockedEndings(unlockEnding(ending));

    setRunSummary({
      cleanerId: selectedCleaner,
      ending,
      cleanedPct,
      cluesFound: cluesCount,
      timeElapsedSeconds: elapsed,
      treasureFoundInr: treasureInr,
      rank,
    });
    setScreen('mission_results');
  };

  if (screen === 'main_menu') {
    return (
      <MainMenuScreen
        selectedCleaner={selectedCleaner}
        onSelectCleaner={setSelectedCleaner}
        onNavigate={setScreen}
        onPlayGame={() => {
          resetMissionState();
          setScreen('mission_briefing');
        }}
        settings={settings}
      />
    );
  }

  if (screen === 'character_select') {
    return (
      <CharacterSelectScreen
        selectedCleaner={selectedCleaner}
        onSelectCleaner={setSelectedCleaner}
        onBack={() => setScreen('main_menu')}
        onStartMission={() => {
          resetMissionState();
          setScreen('mission_briefing');
        }}
        settings={settings}
      />
    );
  }

  if (screen === 'mission_briefing') {
    return (
      <MissionBriefingScreen
        selectedCleaner={selectedCleaner}
        onBack={() => setScreen('character_select')}
        onEnterMansion={() => {
          resetMissionState();
          setScreen('gameplay');
        }}
        settings={settings}
      />
    );
  }

  if (screen === 'gameplay') {
    return (
      <GameplayScreen
        cleanerId={selectedCleaner}
        currentRoom={currentRoom}
        onChangeRoom={handleChangeRoom}
        fear={fear}
        timeLeft={timeLeft}
        sacredCrossCharges={sacredCrossCharges}
        crossShieldSeconds={crossShieldSeconds}
        cleanedPct={cleanedPct}
        discoveredClues={discoveredClues}
        keyParts={keyParts}
        hasOriginalMap={hasOriginalMap}
        treasureInr={treasureInr}
        completedHotspots={completedHotspots}
        baggedSuspiciousIds={baggedSuspiciousIds}
        equippedTool={equippedTool}
        onToggleTool={setEquippedTool}
        onInteractHotspot={handleInteractHotspot}
        onOpenInventory={() => setScreen('inventory')}
        onOpenMenu={() => setScreen('main_menu')}
        onTriggerGhostEncounter={() => setScreen('ghost_encounter')}
        activeClueModal={activeClueModal}
        onCloseClueModal={() => setActiveClueModal(null)}
        statusBanner={statusBanner}
        settings={settings}
      />
    );
  }

  if (screen === 'ghost_encounter') {
    return (
      <GhostEncounterScreen
        fear={fear}
        sacredCrossCharges={sacredCrossCharges}
        settings={settings}
        onUseSacredCross={() => {
          setSacredCrossCharges((c) => Math.max(0, c - 1));
          setCrossShieldSeconds(300);
          setFear(32);
          setGuardianCooldown(45);
          grantAchievement('back_into_the_dark');
          setStatusBanner('The Sacred Cross holds the Guardian back for five minutes.');
        }}
        onHideSuccess={() => {
          setFear((f) => Math.max(38, f - 26));
          setGuardianCooldown(30);
          setStatusBanner('You evaded the Guardian in the shadows.');
        }}
        onReturnToGameplay={() => setScreen('gameplay')}
      />
    );
  }

  if (screen === 'inventory') {
    return (
      <InvestigationInventoryScreen
        cleanerId={selectedCleaner}
        discoveredClues={discoveredClues}
        keyParts={keyParts}
        hasOriginalMap={hasOriginalMap}
        sacredCrossCharges={sacredCrossCharges}
        crossShieldSeconds={crossShieldSeconds}
        baggedSuspiciousIds={baggedSuspiciousIds}
        inspectedSuspiciousIds={inspectedSuspiciousIds}
        disposedSuspiciousIds={disposedSuspiciousIds}
        onInspectArtifact={handleInspectArtifact}
        onDisposeArtifact={handleDisposeArtifact}
        onClose={() => setScreen('gameplay')}
        settings={settings}
      />
    );
  }

  if (screen === 'treasure_chamber') {
    return (
      <TreasureChamberScreen
        cluesFound={discoveredClues.length}
        onSelectEnding={handleSelectEnding}
        onReturnToMansion={() => setScreen('gameplay')}
        settings={settings}
      />
    );
  }

  if (screen === 'mission_results' && runSummary) {
    return (
      <MissionResultsScreen
        runSummary={runSummary}
        unlockedEndings={unlockedEndings}
        onMainMenu={() => setScreen('main_menu')}
        onPlayAgain={() => {
          resetMissionState();
          setScreen('gameplay');
        }}
        settings={settings}
      />
    );
  }

  if (screen === 'achievements') {
    return (
      <AchievementsScreen
        unlockedIds={unlockedAchievements}
        onBack={() => setScreen('main_menu')}
        settings={settings}
      />
    );
  }

  if (screen === 'leaderboard') {
    return (
      <LeaderboardScreen
        entries={leaderboard}
        onBack={() => setScreen('main_menu')}
        settings={settings}
      />
    );
  }

  return (
    <SettingsScreen
      settings={settings}
      onUpdateSettings={handleUpdateSettings}
      onBack={() => setScreen('main_menu')}
    />
  );
}

export type CleanerId = 'sparky' | 'mira' | 'arjun';

export type ScreenId =
  | 'main_menu'
  | 'character_select'
  | 'mission_briefing'
  | 'gameplay'
  | 'ghost_encounter'
  | 'inventory'
  | 'treasure_chamber'
  | 'mission_results'
  | 'achievements'
  | 'leaderboard'
  | 'settings';

export type RoomId = 'hall' | 'living' | 'library' | 'bedroom' | 'basement';

export type EndingType = 'good' | 'bad' | 'secret';

export type InventoryCategory = 'clue' | 'key' | 'tool';

export interface CleanerProfile {
  id: CleanerId;
  name: string;
  age: number;
  title: string;
  role: string;
  description: string;
  abilityName: string;
  abilityDescription: string;
  gearSummary: string;
  primaryToolName: string;
  primaryToolIcon: string;
  portraitUrl: string;
  accentColor: 'primary' | 'tertiary';
  stats: {
    cleaning: number;
    clueSense: number;
    mechanics: number;
  };
}

export interface ClueItem {
  id: string;
  category: InventoryCategory;
  eyebrow: string;
  title: string;
  summary: string;
  modalSubhead: string;
  modalBody: string;
  roomId: RoomId;
  accent: 'primary' | 'tertiary';
  icon: string;
}

export interface SuspiciousArtifact {
  id: string;
  title: string;
  eyebrow: string;
  uninspectedDesc: string;
  inspectedDesc: string;
  imageUrl: string;
  grantsKey?: boolean;
  grantsClueId?: string;
  grantsMapPiece?: boolean;
  grantsKeyPart?: boolean;
  grantsOriginalMap?: boolean;
  grantsSacredCross?: boolean;
  valueInr?: number;
}

export interface RoomHotspot {
  id: string;
  roomId: RoomId;
  type: 'clean' | 'clue' | 'suspicious' | 'door' | 'vault_door' | 'hazard';
  label: string;
  promptKey: 'E' | 'SPACE';
  xPct: number;
  yPct: number;
  pos3d: [number, number, number];
  valueInr?: number;
  cleanWeight?: number;
  clueId?: string;
  grantsMapPiece?: boolean;
  grantsKeyPart?: boolean;
  grantsOriginalMap?: boolean;
  grantsSacredCross?: boolean;
  suspiciousId?: string;
  targetRoom?: RoomId;
  requiresMechanics?: boolean;
  requiresKeenEye?: boolean;
  description?: string;
}

export interface RoomConfig {
  id: RoomId;
  name: string;
  chapter: string;
  shortCode: string;
  floorLabel: string;
  backgroundUrl: string;
  dangerLevel: 'LOW' | 'MODERATE' | 'HIGH';
  ambientNote: string;
  objectives: string[];
  connectedRooms: RoomId[];
}

export interface GameSettings {
  masterVolume: number;
  ghostAudioVolume: number;
  driftingFog: boolean;
  candlelightFlicker: boolean;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  accent: 'primary' | 'tertiary';
}

export interface LeaderboardEntry {
  id: string;
  cleanerName: string;
  ending: EndingType;
  endingLabel: string;
  cluesFound: number;
  timeSeconds: number;
  cleanedPct: number;
  isPlayerRun?: boolean;
}

export interface RunSummary {
  cleanerId: CleanerId;
  ending: EndingType;
  cleanedPct: number;
  cluesFound: number;
  timeElapsedSeconds: number;
  treasureFoundInr: number;
  rank: 'S-RANK' | 'A-RANK' | 'B-RANK' | 'C-RANK';
}

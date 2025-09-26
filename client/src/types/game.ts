export type Direction = 'up' | 'down' | 'left' | 'right';

export type TileType = 'grass' | 'soil' | 'water' | 'path';

export type CropStage = 'seed' | 'sprout' | 'mature';

export interface Crop {
  type: 'soybean';
  stage: CropStage;
  growthTime: number;
}

export interface MapTile {
  type: TileType;
  crop: Crop | null;
  weed: boolean;
  tree: boolean;
  height: number; // Height level for quarter-view 3D rendering (0-3)
  neighborMask?: number; // 8-bit mask for neighbor-aware rendering
}

export interface GameMap {
  width: number;
  height: number;
  tiles: MapTile[][];
  trees: { x: number; y: number }[];
  buildings: { x: number; y: number; type: string }[];
}

export interface Player {
  x: number;
  y: number;
  direction: Direction;
  isMoving: boolean;
  animationTimer: number;
}

export interface Inventory {
  soybeans: number;
  seeds: number;
  money: number;
}

export interface GameStats {
  totalHarvested: number;
  weedsRemoved: number;
  seedsPlanted: number;
}

export interface GameCalendar {
  month: number; // 1-12 (1=Jan, 2=Feb, etc.)
  monthName: string;
  lastUpdate: number; // Timestamp for tracking month progression
}

export interface GameState {
  player: Player;
  map: GameMap;
  inventory: Inventory;
  stats: GameStats;
  lastAction: string | null;
  gameTime: number;
  calendar: GameCalendar;
}

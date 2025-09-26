export type Direction = 'up' | 'down' | 'left' | 'right';

export type TileType = 'grass' | 'soil' | 'water';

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
}

export interface GameMap {
  width: number;
  height: number;
  tiles: MapTile[][];
}

export interface Player {
  x: number;
  y: number;
  direction: Direction;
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

export interface GameState {
  player: Player;
  map: GameMap;
  inventory: Inventory;
  stats: GameStats;
  lastAction: string | null;
  gameTime: number;
}

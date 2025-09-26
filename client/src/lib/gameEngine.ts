import { GameMap, MapTile } from '../types/game';

export const TILE_SIZE = 32;
export const MAP_WIDTH = 20;
export const MAP_HEIGHT = 15;
export const CANVAS_WIDTH = MAP_WIDTH * TILE_SIZE;
export const CANVAS_HEIGHT = MAP_HEIGHT * TILE_SIZE;

export function createInitialMap(): GameMap {
  const tiles: MapTile[][] = [];

  // Pre-calculate random values to avoid using Math.random() in render
  const waterTiles = new Set<string>();
  const soilTiles = new Set<string>();

  // Create some water areas
  for (let i = 0; i < 8; i++) {
    const waterX = Math.floor(Math.random() * MAP_WIDTH);
    const waterY = Math.floor(Math.random() * MAP_HEIGHT);
    waterTiles.add(`${waterX},${waterY}`);
    
    // Add adjacent water tiles for lakes
    if (Math.random() < 0.7) {
      waterTiles.add(`${waterX + 1},${waterY}`);
      waterTiles.add(`${waterX},${waterY + 1}`);
    }
  }

  // Create soil patches for farming
  for (let i = 0; i < 30; i++) {
    const soilX = Math.floor(Math.random() * MAP_WIDTH);
    const soilY = Math.floor(Math.random() * MAP_HEIGHT);
    const key = `${soilX},${soilY}`;
    
    if (!waterTiles.has(key)) {
      soilTiles.add(key);
    }
  }

  // Generate the map
  for (let y = 0; y < MAP_HEIGHT; y++) {
    const row: MapTile[] = [];
    
    for (let x = 0; x < MAP_WIDTH; x++) {
      const key = `${x},${y}`;
      let tileType: 'grass' | 'soil' | 'water' = 'grass';
      
      if (waterTiles.has(key)) {
        tileType = 'water';
      } else if (soilTiles.has(key)) {
        tileType = 'soil';
      }

      const tile: MapTile = {
        type: tileType,
        crop: null,
        weed: false
      };

      // Add some initial weeds
      if (tileType === 'grass' && Math.random() < 0.1) {
        tile.weed = true;
      }

      row.push(tile);
    }
    
    tiles.push(row);
  }

  return {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    tiles
  };
}

export function isValidPosition(x: number, y: number, map: GameMap): boolean {
  return x >= 0 && x < map.width && y >= 0 && y < map.height;
}

export function getTileAt(x: number, y: number, map: GameMap): MapTile | null {
  if (!isValidPosition(x, y, map)) {
    return null;
  }
  return map.tiles[y][x];
}

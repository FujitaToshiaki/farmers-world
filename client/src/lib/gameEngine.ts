import { GameMap, MapTile, TileType } from '../types/game';

export const TILE_SIZE = 32;
export const MAP_WIDTH = 20;
export const MAP_HEIGHT = 15;
export const CANVAS_WIDTH = MAP_WIDTH * TILE_SIZE;
export const CANVAS_HEIGHT = MAP_HEIGHT * TILE_SIZE;


export function createInitialMap(): GameMap {
  const tiles: MapTile[][] = [];

  // Pre-calculate structured layout instead of random
  const waterTiles = new Set<string>();
  const soilTiles = new Set<string>();
  const pathTiles = new Set<string>();

  // Create structured water areas (ponds/streams)
  // Pond in top-left
  for (let x = 2; x <= 5; x++) {
    for (let y = 1; y <= 3; y++) {
      waterTiles.add(`${x},${y}`);
    }
  }
  
  // Small stream on the right
  for (let y = 6; y <= 12; y++) {
    waterTiles.add(`${17},${y}`);
    waterTiles.add(`${18},${y}`);
  }

  // Create organized farming plots
  // Main farming area in the center
  for (let x = 7; x <= 13; x++) {
    for (let y = 5; y <= 10; y++) {
      soilTiles.add(`${x},${y}`);
    }
  }
  
  // Secondary farming plot on the left
  for (let x = 2; x <= 5; x++) {
    for (let y = 8; y <= 11; y++) {
      soilTiles.add(`${x},${y}`);
    }
  }
  
  // Small farming patch on bottom-right
  for (let x = 14; x <= 16; x++) {
    for (let y = 11; y <= 13; y++) {
      soilTiles.add(`${x},${y}`);
    }
  }

  // Create paths connecting different areas
  // Horizontal path through middle
  for (let x = 0; x < MAP_WIDTH; x++) {
    if (!waterTiles.has(`${x},7`) && !soilTiles.has(`${x},7`)) {
      pathTiles.add(`${x},7`);
    }
  }
  
  // Vertical path on the left
  for (let y = 0; y < MAP_HEIGHT; y++) {
    if (!waterTiles.has(`1,${y}`) && !soilTiles.has(`1,${y}`)) {
      pathTiles.add(`1,${y}`);
    }
  }
  
  // Connecting path from main area to right farm
  for (let x = 14; x <= 16; x++) {
    if (!waterTiles.has(`${x},7`)) {
      pathTiles.add(`${x},7`);
    }
  }

  // Generate the map
  for (let y = 0; y < MAP_HEIGHT; y++) {
    const row: MapTile[] = [];
    
    for (let x = 0; x < MAP_WIDTH; x++) {
      const key = `${x},${y}`;
      let tileType: TileType = 'grass';
      
      if (waterTiles.has(key)) {
        tileType = 'water';
      } else if (soilTiles.has(key)) {
        tileType = 'soil';
      } else if (pathTiles.has(key)) {
        tileType = 'path';
      }

      const tile: MapTile = {
        type: tileType,
        crop: null,
        weed: false,
        tree: false
      };

      // Add some initial weeds
      if (tileType === 'grass' && Math.random() < 0.1) {
        tile.weed = true;
      }

      row.push(tile);
    }
    
    tiles.push(row);
  }

  // Create trees around the map edges and some random spots
  const trees: { x: number; y: number }[] = [];
  
  // Add trees around the border
  for (let x = 0; x < MAP_WIDTH; x++) {
    if (Math.random() < 0.4) {
      trees.push({ x, y: 0 }); // Top edge
      tiles[0][x].tree = true;
    }
    if (Math.random() < 0.4) {
      trees.push({ x, y: MAP_HEIGHT - 1 }); // Bottom edge
      tiles[MAP_HEIGHT - 1][x].tree = true;
    }
  }
  
  for (let y = 1; y < MAP_HEIGHT - 1; y++) {
    if (Math.random() < 0.4) {
      trees.push({ x: 0, y }); // Left edge
      tiles[y][0].tree = true;
    }
    if (Math.random() < 0.4) {
      trees.push({ x: MAP_WIDTH - 1, y }); // Right edge
      tiles[y][MAP_WIDTH - 1].tree = true;
    }
  }
  
  // Add some random trees in the middle (avoiding water and soil)
  for (let i = 0; i < 8; i++) {
    const x = Math.floor(Math.random() * (MAP_WIDTH - 4)) + 2;
    const y = Math.floor(Math.random() * (MAP_HEIGHT - 4)) + 2;
    const key = `${x},${y}`;
    
    if (!waterTiles.has(key) && !soilTiles.has(key) && tiles[y][x].type === 'grass') {
      trees.push({ x, y });
      tiles[y][x].tree = true;
    }
  }

  return {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    tiles,
    trees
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

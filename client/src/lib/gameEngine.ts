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

  // Create paths that go around farm areas with buffers
  // Main path around the top of farm areas
  for (let x = 0; x <= 6; x++) {
    pathTiles.add(`${x},4`);
  }
  for (let x = 14; x < MAP_WIDTH; x++) {
    pathTiles.add(`${x},4`);
  }
  
  // Vertical connector on the left side
  for (let y = 0; y <= 7; y++) {
    if (!waterTiles.has(`1,${y}`) && !soilTiles.has(`1,${y}`)) {
      pathTiles.add(`1,${y}`);
    }
  }
  
  // Path around bottom of main farm area
  for (let x = 6; x <= 14; x++) {
    if (!waterTiles.has(`${x},11`) && !soilTiles.has(`${x},11`)) {
      pathTiles.add(`${x},11`);
    }
  }
  
  // Connector to left farm area
  for (let y = 4; y <= 7; y++) {
    if (!waterTiles.has(`6,${y}`) && !soilTiles.has(`6,${y}`)) {
      pathTiles.add(`6,${y}`);
    }
  }
  
  // Path to right farm area going around water
  for (let y = 4; y <= 10; y++) {
    if (!waterTiles.has(`16,${y}`) && !soilTiles.has(`16,${y}`)) {
      pathTiles.add(`16,${y}`);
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

      // Set height based on tile type for quarter-view 3D effect
      let tileHeight = 1; // Default height
      if (tileType === 'water') {
        tileHeight = 0; // Water is at lowest level
      } else if (tileType === 'path') {
        tileHeight = 1; // Paths are at base level  
      } else if (tileType === 'soil') {
        tileHeight = 1; // Farmland is slightly elevated
      } else if (tileType === 'grass') {
        tileHeight = 1; // Grass areas are at base level
      }

      const tile: MapTile = {
        type: tileType,
        crop: null,
        weed: false,
        tree: false,
        height: tileHeight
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

  // Compute neighbor masks for smooth tile transitions
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      const tile = tiles[y][x];
      let mask = 0;
      
      // Check 8 neighbors (N, NE, E, SE, S, SW, W, NW)
      const neighbors = [
        { dx: 0, dy: -1, bit: 1 },   // N
        { dx: 1, dy: -1, bit: 2 },   // NE
        { dx: 1, dy: 0, bit: 4 },    // E
        { dx: 1, dy: 1, bit: 8 },    // SE
        { dx: 0, dy: 1, bit: 16 },   // S
        { dx: -1, dy: 1, bit: 32 },  // SW
        { dx: -1, dy: 0, bit: 64 },  // W
        { dx: -1, dy: -1, bit: 128 } // NW
      ];
      
      neighbors.forEach(({ dx, dy, bit }) => {
        const nx = x + dx;
        const ny = y + dy;
        
        if (nx >= 0 && nx < MAP_WIDTH && ny >= 0 && ny < MAP_HEIGHT) {
          const neighborTile = tiles[ny][nx];
          // Set bit if neighbor is the same type
          if (neighborTile.type === tile.type) {
            mask |= bit;
          }
        }
      });
      
      tile.neighborMask = mask;
    }
  }

  // Add small hut next to the main farmland
  const buildings = [
    { x: 6, y: 5, type: 'hut' },  // Next to main farming area
    { x: 1, y: 8, type: 'hut' }   // Next to left farming area
  ];

  return {
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    tiles,
    trees,
    buildings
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

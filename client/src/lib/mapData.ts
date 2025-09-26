import { MapTile } from '../types/game';

// Pre-defined map layouts for consistent generation
export const FARM_LAYOUTS = {
  starter: {
    width: 20,
    height: 15,
    waterAreas: [
      { x: 2, y: 2, width: 3, height: 2 },
      { x: 15, y: 8, width: 2, height: 3 }
    ],
    soilPatches: [
      { x: 8, y: 4, width: 4, height: 3 },
      { x: 12, y: 10, width: 3, height: 3 },
      { x: 4, y: 9, width: 3, height: 2 }
    ],
    initialWeeds: [
      { x: 1, y: 1 },
      { x: 18, y: 2 },
      { x: 10, y: 12 },
      { x: 6, y: 6 },
      { x: 14, y: 4 }
    ]
  }
};

export function createTileFromLayout(
  x: number, 
  y: number, 
  layout: typeof FARM_LAYOUTS.starter
): MapTile {
  // Check if position is water
  for (const water of layout.waterAreas) {
    if (x >= water.x && x < water.x + water.width &&
        y >= water.y && y < water.y + water.height) {
      return {
        type: 'water',
        crop: null,
        weed: false,
        tree: false,
        height: 0  // Water is at lowest level
      };
    }
  }

  // Check if position is soil
  for (const soil of layout.soilPatches) {
    if (x >= soil.x && x < soil.x + soil.width &&
        y >= soil.y && y < soil.y + soil.height) {
      return {
        type: 'soil',
        crop: null,
        weed: false,
        tree: false,
        height: 1  // Farmland is slightly elevated
      };
    }
  }

  // Default to grass
  const tile: MapTile = {
    type: 'grass',
    crop: null,
    weed: false,
    tree: false,
    height: 1  // Grass areas are at base level
  };

  // Add initial weeds
  for (const weed of layout.initialWeeds) {
    if (x === weed.x && y === weed.y) {
      tile.weed = true;
      break;
    }
  }

  return tile;
}

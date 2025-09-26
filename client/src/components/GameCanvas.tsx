import React, { useRef, useEffect, useCallback } from 'react';
import { useFarmGame } from '../lib/stores/useFarmGame';
import { TILE_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT } from '../lib/gameEngine';

// Quarter-view constants
const QUARTER_VIEW = {
  TILE_WIDTH: 48,    // Width of tile in isometric view
  TILE_HEIGHT: 24,   // Height of tile in isometric view  
  TILE_DEPTH: 16,    // Visual depth/thickness of tiles
  OFFSET_X: CANVAS_WIDTH / 2,  // Center the map horizontally
  OFFSET_Y: CANVAS_HEIGHT / 2  // Center the map vertically
};

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { gameState, handleCanvasClick } = useFarmGame();

  // Convert grid coordinates to quarter-view screen coordinates with camera centering
  const gridToScreen = useCallback((gridX: number, gridY: number, height: number = 0) => {
    const player = gameState?.player;
    
    // Use camera offset only if player is available, otherwise center at origin
    const playerX = player?.x || 0;
    const playerY = player?.y || 0;
    const cameraOffsetX = (playerX - playerY) * (QUARTER_VIEW.TILE_WIDTH / 2);
    const cameraOffsetY = (playerX + playerY) * (QUARTER_VIEW.TILE_HEIGHT / 2);
    
    // Apply quarter-view transformation with camera centering
    const screenX = QUARTER_VIEW.OFFSET_X + (gridX - gridY) * (QUARTER_VIEW.TILE_WIDTH / 2) - cameraOffsetX;
    const screenY = QUARTER_VIEW.OFFSET_Y + (gridX + gridY) * (QUARTER_VIEW.TILE_HEIGHT / 2) - cameraOffsetY - height * QUARTER_VIEW.TILE_DEPTH;
    return { screenX, screenY };
  }, [gameState?.player]);

  // Convert screen coordinates to grid coordinates (for click handling) with camera offset
  const screenToGrid = useCallback((screenX: number, screenY: number) => {
    const player = gameState?.player;
    
    // Use camera offset only if player is available, otherwise center at origin
    const playerX = player?.x || 0;
    const playerY = player?.y || 0;
    const cameraOffsetX = (playerX - playerY) * (QUARTER_VIEW.TILE_WIDTH / 2);
    const cameraOffsetY = (playerX + playerY) * (QUARTER_VIEW.TILE_HEIGHT / 2);
    
    // Adjust screen coordinates for camera offset
    const offsetX = screenX - QUARTER_VIEW.OFFSET_X + cameraOffsetX;
    const offsetY = screenY - QUARTER_VIEW.OFFSET_Y + cameraOffsetY;
    
    const gridX = Math.round((offsetX / (QUARTER_VIEW.TILE_WIDTH / 2) + offsetY / (QUARTER_VIEW.TILE_HEIGHT / 2)) / 2);
    const gridY = Math.round((offsetY / (QUARTER_VIEW.TILE_HEIGHT / 2) - offsetX / (QUARTER_VIEW.TILE_WIDTH / 2)) / 2);
    
    return { gridX, gridY };
  }, [gameState?.player]);

  // Handle canvas clicks for planting/harvesting/weed removal (updated for quarter-view)
  const handleClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    
    const screenX = (event.clientX - rect.left) * scaleX;
    const screenY = (event.clientY - rect.top) * scaleY;
    
    const { gridX, gridY } = screenToGrid(screenX, screenY);
    
    // Validate grid coordinates are within map bounds
    if (gameState && gridX >= 0 && gridX < gameState.map.width && gridY >= 0 && gridY < gameState.map.height) {
      handleCanvasClick(gridX, gridY);
    }
  }, [handleCanvasClick, screenToGrid, gameState]);

  // Draw quarter-view isometric tile with EarthBound style and 3D depth
  const drawQuarterViewTile = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, tile: any) => {
    const tileHeight = tile.height || 0;
    const { screenX, screenY } = gridToScreen(x, y, tileHeight);
    const tileType = tile.type;

    // Enhanced EarthBound-inspired color palettes with rich 3D shading
    const palettes = {
      grass: {
        top: '#6B8E5A',        // Vibrant grass green
        left: '#5A7549',       // Darker left side
        right: '#486038',      // Deepest shadow
        highlight: '#A4D682',  // Bright grass highlights
        midtone: '#7EA05E',    // Medium grass tone
        shadow: '#2F4A2E',     // Deep grass shadows
        flower: '#FFB3D9',     // Pink flower details
        flowerCenter: '#FFE066' // Yellow flower centers
      },
      soil: {
        top: '#8B5A3C',        // Rich brown soil
        left: '#744A30',       // Darker side
        right: '#4A2F1E',      // Deep shadow
        highlight: '#B07040',  // Soil highlights  
        midtone: '#7A4A2A',    // Mid-tone soil
        shadow: '#3A251A',     // Deep soil shadows
        stone: '#A67C5A',      // Small stones
        texture: '#654220'     // Soil texture lines
      },
      water: {
        top: '#5B9BD5',        // Clear blue water
        left: '#4682B4',       // Side reflection
        right: '#2F5F8F',      // Deep water
        highlight: '#87CEEB',  // Water highlights
        midtone: '#4682B4',    // Mid-tone water
        shadow: '#1E3F5C',     // Deep water shadows
        ripple: '#B0E0E6',     // Ripple highlights
        reflection: '#2C5F87'  // Mirror reflections
      },
      path: {
        top: '#D2B48C',        // Sandy path color
        left: '#C8A575',       // Shaded side
        right: '#B8956B',      // Deeper shadow
        highlight: '#F5DEB3',  // Path highlights
        midtone: '#D2B48C',    // Mid-tone path
        shadow: '#8B7355',     // Deep path shadows
        stone: '#E5D4B1',      // Path stones
        dirt: '#A0825A'        // Dirt patches
      }
    };

    const palette = palettes[tileType as keyof typeof palettes] || palettes.grass;

    // Draw 3D isometric tile with proper quarter-view perspective
    const tileW = QUARTER_VIEW.TILE_WIDTH;
    const tileH = QUARTER_VIEW.TILE_HEIGHT;
    const depth = QUARTER_VIEW.TILE_DEPTH;

    // Define diamond shape points for isometric tile top
    const topPoints = [
      [screenX, screenY],                    // top point
      [screenX + tileW/2, screenY + tileH/2], // right point
      [screenX, screenY + tileH],            // bottom point
      [screenX - tileW/2, screenY + tileH/2]  // left point
    ];

    // Draw tile top (diamond shape)
    ctx.fillStyle = palette.top;
    ctx.beginPath();
    ctx.moveTo(topPoints[0][0], topPoints[0][1]);
    for (let i = 1; i < topPoints.length; i++) {
      ctx.lineTo(topPoints[i][0], topPoints[i][1]);
    }
    ctx.closePath();
    ctx.fill();

    // Draw left side (if tile has height)
    if (tileHeight > 0) {
      ctx.fillStyle = palette.left;
      ctx.beginPath();
      ctx.moveTo(screenX - tileW/2, screenY + tileH/2);
      ctx.lineTo(screenX - tileW/2, screenY + tileH/2 + depth);
      ctx.lineTo(screenX, screenY + tileH + depth);
      ctx.lineTo(screenX, screenY + tileH);
      ctx.closePath();
      ctx.fill();
    }

    // Draw right side (if tile has height)
    if (tileHeight > 0) {
      ctx.fillStyle = palette.right;
      ctx.beginPath();
      ctx.moveTo(screenX + tileW/2, screenY + tileH/2);
      ctx.lineTo(screenX + tileW/2, screenY + tileH/2 + depth);
      ctx.lineTo(screenX, screenY + tileH + depth);
      ctx.lineTo(screenX, screenY + tileH);
      ctx.closePath();
      ctx.fill();
    }

    // Check if this tile has a building on it to avoid drawing grass decorations under buildings
    // This covers the full building footprint including all layers (foundation, walls, roof)
    const hasBuilding = gameState?.map.buildings?.some(building => {
      // Check if current tile is within building's 3x3 area
      return x >= building.x - 1 && x <= building.x + 1 && 
             y >= building.y - 1 && y <= building.y + 1;
    }) || false;
    
    // Add sparse EarthBound-style decorations on uniform tile surfaces (but not under buildings)
    if (!hasBuilding) {
      // Use tile coordinates as seed for consistent randomness
      const tileId = x * 1000 + y;
      const random1 = ((tileId * 9301 + 49297) % 233280) / 233280;
      const random2 = ((tileId * 9307 + 49303) % 233280) / 233280;
      const random3 = ((tileId * 9311 + 49309) % 233280) / 233280;
      
      switch (tileType) {
        case 'grass':
          const grassPalette = palettes.grass;
          
          // Small flowers (appear on ~12% of grass tiles)
          if (random1 < 0.12) {
            // Small flower
            ctx.fillStyle = grassPalette.flower;
            const flowerX = screenX + (random2 - 0.5) * 8;
            const flowerY = screenY + tileH/2 + (random3 - 0.5) * 4;
            ctx.fillRect(flowerX - 1, flowerY - 1, 2, 2);
            
            // Flower center
            ctx.fillStyle = grassPalette.flowerCenter;
            ctx.fillRect(flowerX, flowerY, 1, 1);
          }
          
          // Three-blade grass tufts (appear on ~18% of tiles)
          if (random2 < 0.18) {
            const grassX = screenX + (random1 - 0.5) * 10;
            const grassY = screenY + tileH/2 + (random3 - 0.5) * 6;
            
            // Three grass blades
            ctx.fillStyle = grassPalette.highlight;
            // Left blade
            ctx.fillRect(grassX - 1, grassY - 2, 1, 4);
            // Center blade (tallest)
            ctx.fillRect(grassX, grassY - 3, 1, 5);
            // Right blade
            ctx.fillRect(grassX + 1, grassY - 1, 1, 3);
            
            // Grass blade tips (lighter green)
            ctx.fillStyle = grassPalette.midtone;
            ctx.fillRect(grassX - 1, grassY - 2, 1, 1);
            ctx.fillRect(grassX, grassY - 3, 1, 1);
            ctx.fillRect(grassX + 1, grassY - 1, 1, 1);
          }
          break;
          
        case 'soil':
          // Clean soil with no decorations - just the base color
          break;
          
        case 'water':
          const waterPalette = palettes.water;
          
          // Minimal water highlights only
          ctx.fillStyle = waterPalette.highlight;
          ctx.globalAlpha = 0.5;
          ctx.fillRect(screenX - 3, screenY + tileH/2, 6, 1);
          ctx.globalAlpha = 1.0;
          break;
          
        case 'path':
          // Clean path with no decorations - just the base color
          break;
      }
    }
  }, [gridToScreen]);

  // Draw building block using EXACT same method as map tiles
  const drawBuildingBlock = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, blockType: string, height: number = 0) => {
    const { screenX, screenY } = gridToScreen(x, y, height);
    
    // Use EXACT same tile drawing method as map tiles
    const tileW = QUARTER_VIEW.TILE_WIDTH;
    const tileH = QUARTER_VIEW.TILE_HEIGHT;
    const depth = QUARTER_VIEW.TILE_DEPTH;
    
    // Define diamond shape points for block top (IDENTICAL to map tile drawing)
    const topPoints = [
      [screenX, screenY],                    // top point
      [screenX + tileW/2, screenY + tileH/2], // right point
      [screenX, screenY + tileH],            // bottom point
      [screenX - tileW/2, screenY + tileH/2]  // left point
    ];
    
    // Block type color palettes with improved textures
    const blockPalettes = {
      wall: { top: '#D2B48C', left: '#C8A575', right: '#B8956F' },
      door: { top: '#654321', left: '#5A3A1C', right: '#4F3318' },
      window: { top: '#D2B48C', left: '#C8A575', right: '#B8956F' },
      roof: { top: '#8B4513', left: '#7A3C10', right: '#6B350E' },
      chimney: { top: '#696969', left: '#5A5A5A', right: '#4F4F4F' }
    };
    
    const palette = blockPalettes[blockType as keyof typeof blockPalettes] || blockPalettes.wall;
    
    // Draw tile top (diamond shape) - IDENTICAL method to map tiles
    ctx.fillStyle = palette.top;
    ctx.beginPath();
    ctx.moveTo(topPoints[0][0], topPoints[0][1]);
    for (let i = 1; i < topPoints.length; i++) {
      ctx.lineTo(topPoints[i][0], topPoints[i][1]);
    }
    ctx.closePath();
    ctx.fill();
    
    // Draw left side (if block has height) - IDENTICAL method to map tiles
    ctx.fillStyle = palette.left;
    ctx.beginPath();
    ctx.moveTo(screenX - tileW/2, screenY + tileH/2);
    ctx.lineTo(screenX - tileW/2, screenY + tileH/2 + depth);
    ctx.lineTo(screenX, screenY + tileH + depth);
    ctx.lineTo(screenX, screenY + tileH);
    ctx.closePath();
    ctx.fill();
    
    // Draw right side (if block has height) - IDENTICAL method to map tiles
    ctx.fillStyle = palette.right;
    ctx.beginPath();
    ctx.moveTo(screenX + tileW/2, screenY + tileH/2);
    ctx.lineTo(screenX + tileW/2, screenY + tileH/2 + depth);
    ctx.lineTo(screenX, screenY + tileH + depth);
    ctx.lineTo(screenX, screenY + tileH);
    ctx.closePath();
    ctx.fill();
    
    // Add block-specific details AFTER the base tile is drawn
    switch (blockType) {
      case 'door':
        // Improved door with wood grain pattern
        ctx.fillStyle = '#8B4513';
        // Door frame (thicker)
        ctx.fillRect(screenX - 10, screenY + 4, 20, 2);  // Top frame
        ctx.fillRect(screenX - 10, screenY + 16, 20, 2); // Bottom frame  
        ctx.fillRect(screenX - 10, screenY + 4, 2, 14);  // Left frame
        ctx.fillRect(screenX + 8, screenY + 4, 2, 14);   // Right frame
        
        // Wood grain lines
        ctx.fillStyle = '#654321';
        ctx.fillRect(screenX - 6, screenY + 7, 12, 1);
        ctx.fillRect(screenX - 6, screenY + 10, 12, 1);
        ctx.fillRect(screenX - 6, screenY + 13, 12, 1);
        
        // Door handle (larger and more detailed)
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(screenX + 4, screenY + 9, 3, 4);
        ctx.fillStyle = '#DAA520';
        ctx.fillRect(screenX + 5, screenY + 10, 1, 2);
        break;
        
      case 'window':
        // Improved window with better frame and glass
        // Window frame (stone/wood)
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(screenX - 12, screenY + 6, 24, 10);
        
        // Window glass (4 panes)
        ctx.fillStyle = '#87CEEB';
        // Top left pane
        ctx.fillRect(screenX - 10, screenY + 8, 8, 3);
        // Top right pane  
        ctx.fillRect(screenX + 2, screenY + 8, 8, 3);
        // Bottom left pane
        ctx.fillRect(screenX - 10, screenY + 12, 8, 3);
        // Bottom right pane
        ctx.fillRect(screenX + 2, screenY + 12, 8, 3);
        
        // Window mullions (cross bars)
        ctx.fillStyle = '#654321';
        ctx.fillRect(screenX - 1, screenY + 8, 2, 7);  // Vertical bar
        ctx.fillRect(screenX - 10, screenY + 10, 20, 1); // Horizontal bar
        
        // Window sill
        ctx.fillStyle = '#A0825A';
        ctx.fillRect(screenX - 13, screenY + 15, 26, 2);
        break;
        
      case 'roof':
        // Add roof tile texture following quarter-view diamond shape
        ctx.fillStyle = '#654321';
        
        // Draw roof tile lines following the isometric perspective
        // Diagonal lines from top-left to bottom-right
        for (let i = 0; i < 3; i++) {
          const offset = i * 6;
          ctx.beginPath();
          ctx.moveTo(screenX - 16 + offset, screenY + 6 + offset/2);
          ctx.lineTo(screenX + 4 + offset, screenY + 11 + offset/2);
          ctx.lineWidth = 1;
          ctx.strokeStyle = '#654321';
          ctx.stroke();
        }
        
        // Diagonal lines from top-right to bottom-left  
        for (let i = 0; i < 3; i++) {
          const offset = i * 6;
          ctx.beginPath();
          ctx.moveTo(screenX + 16 - offset, screenY + 6 + offset/2);
          ctx.lineTo(screenX - 4 - offset, screenY + 11 + offset/2);
          ctx.lineWidth = 1;
          ctx.strokeStyle = '#654321';
          ctx.stroke();
        }
        break;
        
      case 'chimney':
        // Improved chimney with brick pattern
        ctx.fillStyle = '#A0A0A0';
        ctx.fillRect(screenX - 6, screenY + 2, 12, 12);
        
        // Brick pattern
        ctx.fillStyle = '#808080';
        // Horizontal mortar lines
        ctx.fillRect(screenX - 6, screenY + 5, 12, 1);
        ctx.fillRect(screenX - 6, screenY + 8, 12, 1);
        ctx.fillRect(screenX - 6, screenY + 11, 12, 1);
        // Vertical mortar lines (offset pattern)
        ctx.fillRect(screenX - 2, screenY + 2, 1, 3);
        ctx.fillRect(screenX + 2, screenY + 2, 1, 3);
        ctx.fillRect(screenX, screenY + 5, 1, 3);
        ctx.fillRect(screenX - 4, screenY + 8, 1, 3);
        ctx.fillRect(screenX + 4, screenY + 8, 1, 3);
        
        // Chimney cap
        ctx.fillStyle = '#696969';
        ctx.fillRect(screenX - 8, screenY + 1, 16, 2);
        
        // Enhanced smoke
        ctx.fillStyle = 'rgba(200, 200, 200, 0.7)';
        ctx.fillRect(screenX - 2, screenY - 6, 2, 4);
        ctx.fillRect(screenX, screenY - 10, 3, 4);
        ctx.fillRect(screenX + 2, screenY - 8, 2, 3);
        ctx.fillStyle = 'rgba(180, 180, 180, 0.5)';
        ctx.fillRect(screenX + 3, screenY - 12, 2, 3);
        break;
    }
  }, [gridToScreen]);

  // Draw individual building layers for proper depth sorting
  const drawBuildingFoundation = useCallback((ctx: CanvasRenderingContext2D, gridX: number, gridY: number) => {
    // Draw house shadow first
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const { screenX: shadowX, screenY: shadowY } = gridToScreen(gridX + dx, gridY + dy, 0);
        const tileW = QUARTER_VIEW.TILE_WIDTH;
        const tileH = QUARTER_VIEW.TILE_HEIGHT;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.moveTo(shadowX + 2, shadowY + 2);
        ctx.lineTo(shadowX + tileW/2 + 2, shadowY + tileH/2 + 2);
        ctx.lineTo(shadowX + 2, shadowY + tileH + 2);
        ctx.lineTo(shadowX - tileW/2 + 2, shadowY + tileH/2 + 2);
        ctx.closePath();
        ctx.fill();
      }
    }
    
    // Foundation blocks (height 0.5)
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        drawBuildingBlock(ctx, gridX + dx, gridY + dy, 'wall', 0.5);
      }
    }
  }, [gridToScreen, drawBuildingBlock]);

  const drawBuildingWalls = useCallback((ctx: CanvasRenderingContext2D, gridX: number, gridY: number) => {
    // Wall blocks (height 1.5)
    const wallConfigs = [
      // Back wall
      { dx: -1, dy: -1, type: 'wall' },
      { dx: 0, dy: -1, type: 'wall' },
      { dx: 1, dy: -1, type: 'wall' },
      // Side walls with windows
      { dx: -1, dy: 0, type: 'window' },
      { dx: 1, dy: 0, type: 'window' },
      { dx: -1, dy: 1, type: 'wall' },
      { dx: 1, dy: 1, type: 'wall' },
      // Front center door
      { dx: 0, dy: 1, type: 'door' }
    ];
    
    wallConfigs.forEach(({ dx, dy, type }) => {
      drawBuildingBlock(ctx, gridX + dx, gridY + dy, type, 1.5);
    });
  }, [gridToScreen, drawBuildingBlock]);

  const drawBuildingRoof = useCallback((ctx: CanvasRenderingContext2D, gridX: number, gridY: number) => {
    // Roof blocks (height 2.5)
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        drawBuildingBlock(ctx, gridX + dx, gridY + dy, 'roof', 2.5);
      }
    }
    
    // Chimney block (height 3.5)
    drawBuildingBlock(ctx, gridX + 1, gridY - 1, 'chimney', 3.5);
  }, [gridToScreen, drawBuildingBlock]);

  // Draw quarter-view house using identical tile drawing method as map tiles
  const drawQuarterViewHut = useCallback((ctx: CanvasRenderingContext2D, gridX: number, gridY: number) => {
    // Draw house shadow first
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const { screenX: shadowX, screenY: shadowY } = gridToScreen(gridX + dx, gridY + dy, 0);
        const tileW = QUARTER_VIEW.TILE_WIDTH;
        const tileH = QUARTER_VIEW.TILE_HEIGHT;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.moveTo(shadowX + 2, shadowY + 2);
        ctx.lineTo(shadowX + tileW/2 + 2, shadowY + tileH/2 + 2);
        ctx.lineTo(shadowX + 2, shadowY + tileH + 2);
        ctx.lineTo(shadowX - tileW/2 + 2, shadowY + tileH/2 + 2);
        ctx.closePath();
        ctx.fill();
      }
    }
    
    // Foundation blocks (height 0.5)
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        drawBuildingBlock(ctx, gridX + dx, gridY + dy, 'wall', 0.5);
      }
    }
    
    // Wall blocks (height 1.5)
    const wallConfigs = [
      // Back wall
      { dx: -1, dy: -1, type: 'wall' },
      { dx: 0, dy: -1, type: 'wall' },
      { dx: 1, dy: -1, type: 'wall' },
      // Side walls with windows
      { dx: -1, dy: 0, type: 'window' },
      { dx: 1, dy: 0, type: 'window' },
      { dx: -1, dy: 1, type: 'wall' },
      { dx: 1, dy: 1, type: 'wall' },
      // Front center door
      { dx: 0, dy: 1, type: 'door' }
    ];
    
    wallConfigs.forEach(({ dx, dy, type }) => {
      drawBuildingBlock(ctx, gridX + dx, gridY + dy, type, 1.5);
    });
    
    // Roof blocks (height 2.5)
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        drawBuildingBlock(ctx, gridX + dx, gridY + dy, 'roof', 2.5);
      }
    }
    
    // Chimney block (height 3.5)
    drawBuildingBlock(ctx, gridX + 1, gridY - 1, 'chimney', 3.5);
  }, [gridToScreen, drawBuildingBlock]);

  // Draw quarter-view isometric tree with realistic, full canopy style
  const drawQuarterViewTree = useCallback((ctx: CanvasRenderingContext2D, gridX: number, gridY: number) => {
    const treeHeight = 2; // Trees are elevated above ground
    const { screenX, screenY } = gridToScreen(gridX, gridY, treeHeight);
    
    // Tree ground shadow (larger for fuller tree)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(screenX, screenY + 18, 18, 9, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Tree trunk - more realistic proportions
    const trunkWidth = 6;
    const trunkHeight = 20;
    
    // Main trunk with natural color
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(screenX - trunkWidth/2, screenY - trunkHeight/2, trunkWidth, trunkHeight);
    
    // Trunk bark texture - more detailed
    ctx.fillStyle = '#654321';
    for (let i = 0; i < 3; i++) {
      const barkY = screenY - trunkHeight/2 + i * 6;
      ctx.fillRect(screenX - trunkWidth/2 + 1, barkY, 1, 2);
      ctx.fillRect(screenX - trunkWidth/2 + 3, barkY + 2, 1, 2);
      ctx.fillRect(screenX - trunkWidth/2 + 4, barkY + 1, 1, 1);
    }
    
    // Trunk highlighting
    ctx.fillStyle = '#D2691E';
    ctx.fillRect(screenX - trunkWidth/2, screenY - trunkHeight/2, 2, trunkHeight - 1);
    
    // Create a full, rounded canopy like the reference image
    const crownY = screenY - trunkHeight/2 - 8;
    
    // Large main canopy (darkest layer - back)
    ctx.fillStyle = '#1a5c1a';
    ctx.beginPath();
    ctx.ellipse(screenX, crownY - 5, 20, 15, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Secondary canopy clusters (medium shade)
    ctx.fillStyle = '#228B22';
    ctx.beginPath();
    ctx.ellipse(screenX - 8, crownY - 8, 12, 10, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(screenX + 6, crownY - 6, 14, 12, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(screenX - 2, crownY + 2, 16, 8, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Brighter leaf clusters (foreground)
    ctx.fillStyle = '#32CD32';
    ctx.beginPath();
    ctx.ellipse(screenX - 6, crownY - 10, 10, 8, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(screenX + 4, crownY - 8, 12, 10, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(screenX - 10, crownY, 8, 6, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(screenX + 8, crownY - 2, 10, 8, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Brightest leaf highlights
    ctx.fillStyle = '#90EE90';
    ctx.beginPath();
    ctx.ellipse(screenX - 4, crownY - 12, 6, 4, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(screenX + 6, crownY - 10, 8, 6, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(screenX - 8, crownY - 2, 4, 3, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(screenX + 10, crownY, 6, 4, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Very bright highlights for depth
    ctx.fillStyle = '#9AFF9A';
    ctx.fillRect(screenX - 2, crownY - 14, 2, 2);
    ctx.fillRect(screenX + 8, crownY - 12, 2, 2);
    ctx.fillRect(screenX - 12, crownY - 4, 2, 2);
    ctx.fillRect(screenX + 12, crownY - 2, 2, 2);
    ctx.fillRect(screenX - 6, crownY + 4, 2, 2);
    ctx.fillRect(screenX + 2, crownY + 2, 2, 2);
    
    // Branch structure visible through leaves
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(screenX - 8, crownY - 4, 4, 1);
    ctx.fillRect(screenX + 2, crownY - 6, 6, 1);
    ctx.fillRect(screenX - 4, crownY + 1, 3, 1);
    
    // Deep shadow areas for realistic depth
    ctx.fillStyle = '#0F3F0F';
    ctx.fillRect(screenX - 14, crownY + 2, 3, 2);
    ctx.fillRect(screenX + 8, crownY + 4, 3, 2);
    ctx.fillRect(screenX - 2, crownY + 6, 4, 1);
  }, [gridToScreen]);

  // Draw quarter-view isometric crops with EarthBound style and 3D depth
  const drawQuarterViewCrop = useCallback((ctx: CanvasRenderingContext2D, crop: any, gridX: number, gridY: number) => {
    const cropHeight = 0.5; // Crops are slightly above ground
    const { screenX, screenY } = gridToScreen(gridX, gridY, cropHeight);

    // Crop ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(screenX, screenY + 4, 6, 3, 0, 0, 2 * Math.PI);
    ctx.fill();

    switch (crop.stage) {
      case 'seed':
        // Small brown seed with quarter-view depth
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(screenX - 2, screenY - 2, 4, 4);
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(screenX - 2, screenY - 2, 2, 2); // Highlight
        break;
        
      case 'sprout':
        // Green sprout with stem and quarter-view depth
        const stemWidth = 2;
        const stemHeight = 8;
        
        ctx.fillStyle = '#654321';
        ctx.fillRect(screenX - stemWidth/2, screenY - stemHeight/2, stemWidth, stemHeight);
        
        // Stem highlight
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(screenX - stemWidth/2, screenY - stemHeight/2, 1, stemHeight);
        
        // Small leaves in quarter-view
        const leafWidth = 8;
        const leafHeight = 4;
        
        ctx.fillStyle = '#90EE90';
        ctx.fillRect(screenX - leafWidth/2, screenY - stemHeight, leafWidth, leafHeight);
        
        // Leaf highlights
        ctx.fillStyle = '#ADFF2F';
        ctx.fillRect(screenX - leafWidth/2, screenY - stemHeight, 2, 2);
        break;
        
      case 'mature':
        // Large soybean plant with full quarter-view depth
        const plantWidth = 16;
        const plantHeight = 20;
        
        // Main stem
        ctx.fillStyle = '#654321';
        ctx.fillRect(screenX - 2, screenY - plantHeight/2, 4, plantHeight);
        
        // Stem highlight
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(screenX - 2, screenY - plantHeight/2, 1, plantHeight);
        
        // Large leaves in quarter-view
        ctx.fillStyle = '#228B22';
        ctx.fillRect(screenX - plantWidth/2, screenY - plantHeight/2, plantWidth, plantHeight/2);
        
        // Leaf highlights
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(screenX - plantWidth/2, screenY - plantHeight/2, 4, 3);
        
        // Soybean pods with quarter-view depth
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(screenX - 8, screenY - 2, 3, 6); // Left pod
        ctx.fillRect(screenX + 5, screenY - 1, 3, 6); // Right pod
        ctx.fillRect(screenX - 1, screenY + 1, 3, 5); // Center pod
        
        // Pod highlights
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(screenX - 8, screenY - 2, 1, 3);
        ctx.fillRect(screenX + 5, screenY - 1, 1, 3);
        ctx.fillRect(screenX - 1, screenY + 1, 1, 3);
        break;
    }
  }, [gridToScreen]);

  // Draw quarter-view isometric weeds with EarthBound style
  const drawQuarterViewWeed = useCallback((ctx: CanvasRenderingContext2D, gridX: number, gridY: number) => {
    const weedHeight = 0.2;
    const { screenX, screenY } = gridToScreen(gridX, gridY, weedHeight);
    
    // Weed ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(screenX, screenY + 2, 4, 2, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Darker green weed base in quarter-view
    ctx.fillStyle = '#556B2F';
    ctx.fillRect(screenX - 6, screenY - 2, 12, 6);
    
    // Jagged weed tops with quarter-view depth
    ctx.fillStyle = '#6B8E23';
    ctx.fillRect(screenX - 4, screenY - 8, 2, 4);
    ctx.fillRect(screenX - 1, screenY - 10, 2, 6);
    ctx.fillRect(screenX + 2, screenY - 7, 2, 3);
    
    // Weed highlights (quarter-view lighting)
    ctx.fillStyle = '#7FA36F';
    ctx.fillRect(screenX - 6, screenY - 2, 2, 2);
    ctx.fillRect(screenX - 4, screenY - 8, 1, 2);
    
    // Small weed details positioned correctly
    ctx.fillStyle = '#556B2F';
    ctx.fillRect(screenX - 8, screenY + 1, 3, 3);
    ctx.fillRect(screenX + 5, screenY, 3, 4);
  }, [gridToScreen]);

  // Draw quarter-view isometric player with walking animation
  const drawQuarterViewPlayer = useCallback((ctx: CanvasRenderingContext2D, player: any) => {
    const playerHeight = 0.2; // Lower to make player touch ground better
    const { screenX, screenY } = gridToScreen(player.x, player.y, playerHeight);
    
    // Player ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(screenX, screenY + 2, 10, 5, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Character dimensions
    const bodyWidth = 8;
    const bodyHeight = 12;
    const headSize = 8;
    
    // Walking animation calculation
    const isWalking = player.isMoving;
    const walkCycle = Math.floor((player.animationTimer || 0) / 8) % 2; // Changes every 8 frames
    const legOffset = isWalking ? (walkCycle === 0 ? 1 : -1) : 0;
    
    // Adjust base Y position for better ground contact
    const baseY = screenY - 2;
    
    // Legs with walking animation
    ctx.fillStyle = '#4A90E2';
    if (isWalking) {
      // Alternating leg positions for walking animation
      ctx.fillRect(screenX - 3, baseY - 4 + legOffset, 2, 6); // Left leg
      ctx.fillRect(screenX + 1, baseY - 4 - legOffset, 2, 6); // Right leg
    } else {
      // Static legs when not walking
      ctx.fillRect(screenX - 3, baseY - 4, 2, 6); // Left leg
      ctx.fillRect(screenX + 1, baseY - 4, 2, 6); // Right leg
    }
    
    // Leg highlights
    ctx.fillStyle = '#5BA3F5';
    if (isWalking) {
      ctx.fillRect(screenX - 3, baseY - 4 + legOffset, 1, 4);
      ctx.fillRect(screenX + 1, baseY - 4 - legOffset, 1, 4);
    } else {
      ctx.fillRect(screenX - 3, baseY - 4, 1, 4);
      ctx.fillRect(screenX + 1, baseY - 4, 1, 4);
    }
    
    // Body (shirt) - slight bob when walking
    const bodyBob = isWalking ? Math.sin((player.animationTimer || 0) / 4) * 0.5 : 0;
    const bodyY = baseY - bodyHeight - 4 + bodyBob;
    
    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(screenX - bodyWidth/2, bodyY, bodyWidth, bodyHeight);
    
    // Body highlights
    ctx.fillStyle = '#FF9999';
    ctx.fillRect(screenX - bodyWidth/2, bodyY, bodyWidth - 1, 2); // Top
    ctx.fillRect(screenX - bodyWidth/2, bodyY, 1, bodyHeight - 1); // Left side
    
    // Arms with slight swing when walking
    const armSwing = isWalking ? Math.sin((player.animationTimer || 0) / 6) * 1 : 0;
    ctx.fillStyle = '#FFB366';
    ctx.fillRect(screenX - 6, bodyY + 2 + armSwing, 2, 8); // Left arm
    ctx.fillRect(screenX + 4, bodyY + 2 - armSwing, 2, 8); // Right arm
    
    // Head (skin tone) - same bob as body
    const headY = bodyY - headSize;
    ctx.fillStyle = '#FFD1A6';
    ctx.fillRect(screenX - headSize/2, headY, headSize, headSize);
    
    // Head highlights
    ctx.fillStyle = '#FFE0B8';
    ctx.fillRect(screenX - headSize/2, headY, headSize - 1, 2);
    ctx.fillRect(screenX - headSize/2, headY, 1, headSize - 1);
    
    // Hair
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(screenX - headSize/2, headY, headSize, 3);
    ctx.fillRect(screenX - headSize/2 - 1, headY + 1, 2, 4);
    ctx.fillRect(screenX + headSize/2 - 1, headY + 1, 2, 4);
    
    // Eyes
    ctx.fillStyle = '#000000';
    ctx.fillRect(screenX - 2, headY + 3, 1, 1); // Left eye
    ctx.fillRect(screenX + 1, headY + 3, 1, 1); // Right eye

    // Direction indicator (small hat or cap)
    ctx.fillStyle = '#228B22';
    const capSize = 4;
    let dirX = screenX;
    let dirY = bodyY + bodyHeight/2;

    switch (player.direction) {
      case 'up':
        dirY -= 8;
        ctx.fillRect(dirX - capSize/2, dirY - capSize, capSize, capSize);
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(dirX - capSize/2, dirY - capSize, 2, 2);
        break;
      case 'down':
        dirY += 4;
        ctx.fillRect(dirX - capSize/2, dirY, capSize, capSize);
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(dirX - capSize/2, dirY, 2, 2);
        break;
      case 'left':
        dirX -= 8;
        ctx.fillRect(dirX - capSize, dirY - capSize/2, capSize, capSize);
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(dirX - capSize, dirY - capSize/2, 2, 2);
        break;
      case 'right':
        dirX += 8;
        ctx.fillRect(dirX, dirY - capSize/2, capSize, capSize);
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(dirX, dirY - capSize/2, 2, 2);
        break;
    }
  }, [gridToScreen]);

  // Render the game
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas with background color
    ctx.fillStyle = '#4a7c59';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Render queue for y-sorted objects
    const renderQueue: Array<{ type: string; data: any; sortY: number }> = [];

    // Render map tiles with detailed graphics
    for (let y = 0; y < gameState.map.height; y++) {
      for (let x = 0; x < gameState.map.width; x++) {
        const tile = gameState.map.tiles[y][x];
        const pixelX = x * TILE_SIZE;
        const pixelY = y * TILE_SIZE;
        
        drawQuarterViewTile(ctx, x, y, tile);

        // Store crop data for quarter-view depth sorting
        if (tile.crop) {
          const cropHeight = 0.5;
          const { screenY } = gridToScreen(x, y, cropHeight);
          const cropData = { crop: tile.crop, x, y };
          renderQueue.push({ type: 'crop', data: cropData, sortY: screenY + cropHeight * 0.01 });
        }

        // Store weed data for quarter-view depth sorting (but not in building areas)
        if (tile.weed) {
          // Check if this tile has a building to avoid drawing weeds through buildings
          const hasBuilding = gameState?.map.buildings?.some(building => {
            return x >= building.x - 1 && x <= building.x + 1 && 
                   y >= building.y - 1 && y <= building.y + 1;
          }) || false;
          
          if (!hasBuilding) {
            const weedHeight = 0.2;
            const { screenY } = gridToScreen(x, y, weedHeight);
            const weedData = { x, y };
            renderQueue.push({ type: 'weed', data: weedData, sortY: screenY + weedHeight * 0.01 });
          }
        }

        // Store tree data for quarter-view depth sorting (but not in building areas)
        if (tile.tree) {
          // Check if this tile has a building to avoid drawing trees through buildings
          const hasBuilding = gameState?.map.buildings?.some(building => {
            return x >= building.x - 1 && x <= building.x + 1 && 
                   y >= building.y - 1 && y <= building.y + 1;
          }) || false;
          
          if (!hasBuilding) {
            const treeHeight = 2;
            const { screenY } = gridToScreen(x, y, treeHeight);
            const treeData = { x, y };
            renderQueue.push({ type: 'tree', data: treeData, sortY: screenY + treeHeight * 0.01 });
          }
        }
      }
    }

    // Add buildings to render queue for quarter-view depth sorting
    if (gameState.map.buildings) {
      for (const building of gameState.map.buildings) {
        const buildingHeight = 2.5; // Use roof height for proper sorting
        const { screenY } = gridToScreen(building.x, building.y, buildingHeight);
        renderQueue.push({ type: 'building', data: building, sortY: screenY + buildingHeight * 0.01 });
      }
    }

    // Add player to render queue with quarter-view depth sorting
    const player = gameState?.player;
    if (player) {
      const playerHeight = 1;
      const { screenY: playerScreenY } = gridToScreen(player.x, player.y, playerHeight);
      renderQueue.push({ type: 'player', data: player, sortY: playerScreenY + playerHeight * 0.01 });
    }

    // Sort render queue by Y position for proper depth layering
    renderQueue.sort((a, b) => a.sortY - b.sortY);

    // Render all y-sorted objects
    renderQueue.forEach(({ type, data }) => {
      switch (type) {
        case 'tree':
          drawQuarterViewTree(ctx, data.x, data.y);
          break;
        case 'crop':
          drawQuarterViewCrop(ctx, data.crop, data.x, data.y);
          break;
        case 'weed':
          drawQuarterViewWeed(ctx, data.x, data.y);
          break;
        case 'building':
          if (data.type === 'hut') {
            drawQuarterViewHut(ctx, data.x, data.y);
          }
          break;
        case 'player':
          drawQuarterViewPlayer(ctx, data);
          break;
      }
    });

  }, [gameState, drawQuarterViewTile, drawQuarterViewTree, drawQuarterViewCrop, drawQuarterViewWeed, drawQuarterViewPlayer, drawQuarterViewHut, drawBuildingBlock]);

  // Render when gameState changes
  useEffect(() => {
    render();
  }, [render]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      onClick={handleClick}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        backgroundColor: '#2a5a2a',
        cursor: 'pointer',
        imageRendering: 'pixelated'
      }}
    />
  );
};

export default GameCanvas;

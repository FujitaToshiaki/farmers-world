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

    // Add sparse EarthBound-style decorations on uniform tile surfaces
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
  }, [gridToScreen]);

  // Draw individual building block with quarter-view diamond shape like map tiles
  const drawBuildingBlock = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, blockType: string, height: number = 0) => {
    const { screenX, screenY } = gridToScreen(x, y, height);
    
    // Use same dimensions as map tiles
    const tileW = QUARTER_VIEW.TILE_WIDTH;
    const tileH = QUARTER_VIEW.TILE_HEIGHT;
    const depth = QUARTER_VIEW.TILE_DEPTH;
    
    // Define diamond shape points for block top (same as tile)
    const topPoints = [
      [screenX, screenY],                    // top point
      [screenX + tileW/2, screenY + tileH/2], // right point
      [screenX, screenY + tileH],            // bottom point
      [screenX - tileW/2, screenY + tileH/2]  // left point
    ];
    
    // Block type colors
    const blockColors = {
      wall: { top: '#D2B48C', left: '#C8A575', right: '#B8956F' },
      door: { top: '#654321', left: '#5A3A1C', right: '#4F3318' },
      window: { top: '#D2B48C', left: '#C8A575', right: '#B8956F' },
      roof: { top: '#8B4513', left: '#7A3C10', right: '#6B350E' },
      chimney: { top: '#696969', left: '#5A5A5A', right: '#4F4F4F' }
    };
    
    const colors = blockColors[blockType as keyof typeof blockColors] || blockColors.wall;
    
    // Draw block top (diamond shape)
    ctx.fillStyle = colors.top;
    ctx.beginPath();
    ctx.moveTo(topPoints[0][0], topPoints[0][1]);
    for (let i = 1; i < topPoints.length; i++) {
      ctx.lineTo(topPoints[i][0], topPoints[i][1]);
    }
    ctx.closePath();
    ctx.fill();
    
    // Draw left side for 3D effect
    ctx.fillStyle = colors.left;
    ctx.beginPath();
    ctx.moveTo(screenX - tileW/2, screenY + tileH/2);
    ctx.lineTo(screenX - tileW/2, screenY + tileH/2 + depth);
    ctx.lineTo(screenX, screenY + tileH + depth);
    ctx.lineTo(screenX, screenY + tileH);
    ctx.closePath();
    ctx.fill();
    
    // Draw right side for 3D effect
    ctx.fillStyle = colors.right;
    ctx.beginPath();
    ctx.moveTo(screenX + tileW/2, screenY + tileH/2);
    ctx.lineTo(screenX + tileW/2, screenY + tileH/2 + depth);
    ctx.lineTo(screenX, screenY + tileH + depth);
    ctx.lineTo(screenX, screenY + tileH);
    ctx.closePath();
    ctx.fill();
    
    // Add special details for specific block types
    switch (blockType) {
      case 'door':
        // Door handle
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(screenX + 8, screenY + tileH/2 + 2, 3, 3);
        // Door frame lines
        ctx.fillStyle = '#8B4513';
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(screenX - 8, screenY + tileH/2 - 4);
        ctx.lineTo(screenX + 8, screenY + tileH/2 - 4);
        ctx.moveTo(screenX - 8, screenY + tileH/2 + 8);
        ctx.lineTo(screenX + 8, screenY + tileH/2 + 8);
        ctx.stroke();
        break;
        
      case 'window':
        // Window glass
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(screenX - 8, screenY + tileH/2 - 3, 16, 6);
        // Window frame
        ctx.fillStyle = '#8B4513';
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 1;
        ctx.strokeRect(screenX - 9, screenY + tileH/2 - 4, 18, 8);
        // Window cross
        ctx.beginPath();
        ctx.moveTo(screenX, screenY + tileH/2 - 4);
        ctx.lineTo(screenX, screenY + tileH/2 + 4);
        ctx.moveTo(screenX - 9, screenY + tileH/2);
        ctx.lineTo(screenX + 9, screenY + tileH/2);
        ctx.stroke();
        break;
        
      case 'chimney':
        // Chimney smoke
        ctx.fillStyle = 'rgba(200, 200, 200, 0.6)';
        ctx.fillRect(screenX - 2, screenY - 8, 2, 4);
        ctx.fillRect(screenX, screenY - 12, 2, 4);
        ctx.fillRect(screenX + 2, screenY - 10, 1, 2);
        break;
    }
  }, [gridToScreen]);

  // Draw quarter-view isometric house built from stacked blocks (3x3 tiles)
  const drawQuarterViewHut = useCallback((ctx: CanvasRenderingContext2D, gridX: number, gridY: number) => {
    const { screenX: baseX, screenY: baseY } = gridToScreen(gridX, gridY, 0);
    
    // 3x3 diamond-shaped house shadow matching the block layout
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    
    // Draw shadow for each foundation block position
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const { screenX: shadowX, screenY: shadowY } = gridToScreen(gridX + dx, gridY + dy, 0);
        const tileW = QUARTER_VIEW.TILE_WIDTH;
        const tileH = QUARTER_VIEW.TILE_HEIGHT;
        
        // Shadow diamond shape (slightly offset down and right)
        ctx.beginPath();
        ctx.moveTo(shadowX + 2, shadowY + 2);                         // top point
        ctx.lineTo(shadowX + tileW/2 + 2, shadowY + tileH/2 + 2);      // right point
        ctx.lineTo(shadowX + 2, shadowY + tileH + 2);                 // bottom point
        ctx.lineTo(shadowX - tileW/2 + 2, shadowY + tileH/2 + 2);      // left point
        ctx.closePath();
        ctx.fill();
      }
    }
    
    const blockSize = 16;
    
    // Build house layer by layer with individual blocks
    
    // Layer 1: Foundation blocks (height 0.5)
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const { screenX, screenY } = gridToScreen(gridX + dx, gridY + dy, 0.5);
        
        // Foundation block
        ctx.fillStyle = '#8B7355';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize, blockSize);
        
        // Foundation highlights
        ctx.fillStyle = '#A0895C';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize - 1, 2);
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, 2, blockSize - 1);
        
        // Foundation shadows
        ctx.fillStyle = '#6B5D47';
        ctx.fillRect(screenX - blockSize/2 + 1, screenY + blockSize/2 - 2, blockSize - 1, 2);
        ctx.fillRect(screenX + blockSize/2 - 2, screenY - blockSize/2 + 1, 2, blockSize - 1);
      }
    }
    
    // Layer 2: Wall blocks (height 1.5)
    const wallPositions = [
      // Back wall
      [-1, -1], [0, -1], [1, -1],
      // Side walls
      [-1, 0], [1, 0], [-1, 1], [1, 1],
      // Front center (will be door)
      [0, 1]
    ];
    
    wallPositions.forEach(([dx, dy]) => {
      const { screenX, screenY } = gridToScreen(gridX + dx, gridY + dy, 1.5);
      
      if (dx === 0 && dy === 1) {
        // Door block
        ctx.fillStyle = '#654321';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize, blockSize);
        
        // Door frame
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize, 2);
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, 2, blockSize);
        ctx.fillRect(screenX + blockSize/2 - 2, screenY - blockSize/2, 2, blockSize);
        
        // Door handle
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(screenX + 3, screenY, 2, 2);
        
      } else if ((dx === -1 && dy === 0) || (dx === 1 && dy === 0)) {
        // Window blocks
        ctx.fillStyle = '#D2B48C';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize, blockSize);
        
        // Wall highlights
        ctx.fillStyle = '#F5DEB3';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize - 1, 2);
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, 2, blockSize - 1);
        
        // Wall shadows
        ctx.fillStyle = '#C8A575';
        ctx.fillRect(screenX - blockSize/2 + 1, screenY + blockSize/2 - 2, blockSize - 1, 2);
        ctx.fillRect(screenX + blockSize/2 - 2, screenY - blockSize/2 + 1, 2, blockSize - 1);
        
        // Window glass
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(screenX - 6, screenY - 4, 12, 8);
        
        // Window frame
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(screenX - 7, screenY - 5, 14, 1);
        ctx.fillRect(screenX - 7, screenY - 5, 1, 10);
        ctx.fillRect(screenX + 6, screenY - 5, 1, 10);
        ctx.fillRect(screenX - 7, screenY + 4, 14, 1);
        
      } else {
        // Regular wall blocks
        ctx.fillStyle = '#D2B48C';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize, blockSize);
        
        // Wall highlights
        ctx.fillStyle = '#F5DEB3';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize - 1, 2);
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, 2, blockSize - 1);
        
        // Wall shadows
        ctx.fillStyle = '#C8A575';
        ctx.fillRect(screenX - blockSize/2 + 1, screenY + blockSize/2 - 2, blockSize - 1, 2);
        ctx.fillRect(screenX + blockSize/2 - 2, screenY - blockSize/2 + 1, 2, blockSize - 1);
      }
    });
    
    // Layer 3: Roof blocks (height 2.5)
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const { screenX, screenY } = gridToScreen(gridX + dx, gridY + dy, 2.5);
        
        // Roof block
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize, blockSize);
        
        // Roof highlights
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, blockSize - 1, 2);
        ctx.fillRect(screenX - blockSize/2, screenY - blockSize/2, 2, blockSize - 1);
        
        // Roof shadows
        ctx.fillStyle = '#654321';
        ctx.fillRect(screenX - blockSize/2 + 1, screenY + blockSize/2 - 2, blockSize - 1, 2);
        ctx.fillRect(screenX + blockSize/2 - 2, screenY - blockSize/2 + 1, 2, blockSize - 1);
      }
    }
    
    // Chimney block (height 3.5)
    const { screenX: chimneyX, screenY: chimneyY } = gridToScreen(gridX + 1, gridY - 1, 3.5);
    
    // Chimney block
    ctx.fillStyle = '#696969';
    ctx.fillRect(chimneyX - 6, chimneyY - 8, 12, 16);
    
    // Chimney highlights
    ctx.fillStyle = '#808080';
    ctx.fillRect(chimneyX - 6, chimneyY - 8, 12, 2);
    ctx.fillRect(chimneyX - 6, chimneyY - 8, 2, 16);
    
    // Chimney shadows
    ctx.fillStyle = '#505050';
    ctx.fillRect(chimneyX - 5, chimneyY + 6, 11, 2);
    ctx.fillRect(chimneyX + 4, chimneyY - 7, 2, 15);
    
    // Chimney top
    ctx.fillStyle = '#A0A0A0';
    ctx.fillRect(chimneyX - 7, chimneyY - 10, 14, 3);
    
    // Smoke from chimney
    ctx.fillStyle = 'rgba(200, 200, 200, 0.6)';
    ctx.fillRect(chimneyX - 1, chimneyY - 14, 2, 4);
    ctx.fillRect(chimneyX + 1, chimneyY - 18, 2, 4);
    ctx.fillRect(chimneyX + 3, chimneyY - 16, 1, 2);
  }, [gridToScreen]);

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

        // Store weed data for quarter-view depth sorting
        if (tile.weed) {
          const weedHeight = 0.2;
          const { screenY } = gridToScreen(x, y, weedHeight);
          const weedData = { x, y };
          renderQueue.push({ type: 'weed', data: weedData, sortY: screenY + weedHeight * 0.01 });
        }

        // Store tree data for quarter-view depth sorting
        if (tile.tree) {
          const treeHeight = 2;
          const { screenY } = gridToScreen(x, y, treeHeight);
          const treeData = { x, y };
          renderQueue.push({ type: 'tree', data: treeData, sortY: screenY + treeHeight * 0.01 });
        }
      }
    }

    // Add buildings to render queue for quarter-view depth sorting
    if (gameState.map.buildings) {
      for (const building of gameState.map.buildings) {
        const buildingHeight = 1.5;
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

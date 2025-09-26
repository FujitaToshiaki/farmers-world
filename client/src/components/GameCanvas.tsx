import React, { useRef, useEffect, useCallback } from 'react';
import { useFarmGame } from '../lib/stores/useFarmGame';
import { TILE_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT } from '../lib/gameEngine';

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { gameState, handleCanvasClick } = useFarmGame();

  // Handle canvas clicks for planting/harvesting/weed removal
  const handleClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    
    const tileX = Math.floor(x / TILE_SIZE);
    const tileY = Math.floor(y / TILE_SIZE);
    
    handleCanvasClick(tileX, tileY);
  }, [handleCanvasClick]);

  // Draw EarthBound-style tile with warmth, roundedness, and quarter-view depth
  const drawDetailedTile = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, tile: any) => {
    const pixelX = x * TILE_SIZE;
    const pixelY = y * TILE_SIZE;
    const tileType = tile.type;
    const mask = tile.neighborMask || 0;

    // Define warm EarthBound-inspired color palettes
    const palettes = {
      grass: {
        base: '#5f8b57',
        highlight: '#8fbf6a',
        shadow: '#3f6a3e',
        accent: '#7fa36f'
      },
      soil: {
        base: '#7a4a2a', 
        highlight: '#a0643a',
        shadow: '#4f2f1a',
        accent: '#8b5a3a'
      },
      water: {
        base: '#4682b4',
        highlight: '#6ba3d6',
        shadow: '#2c5a8a',
        accent: '#5b95c4'
      },
      path: {
        base: '#c89a6a',
        highlight: '#e3bf86', 
        shadow: '#8a6846',
        accent: '#d4a876'
      }
    };

    const palette = palettes[tileType as keyof typeof palettes] || palettes.grass;

    // Draw base tile with rounded corners and depth
    ctx.fillStyle = palette.base;
    ctx.fillRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);

    // Add quarter-view depth: top-left highlight
    ctx.fillStyle = palette.highlight;
    ctx.fillRect(pixelX, pixelY, TILE_SIZE - 2, 2); // Top edge
    ctx.fillRect(pixelX, pixelY, 2, TILE_SIZE - 2); // Left edge
    
    // Bottom-right shadow for depth
    ctx.fillStyle = palette.shadow;
    ctx.fillRect(pixelX + 2, pixelY + TILE_SIZE - 2, TILE_SIZE - 2, 2); // Bottom edge
    ctx.fillRect(pixelX + TILE_SIZE - 2, pixelY + 2, 2, TILE_SIZE - 2); // Right edge

    // Add tile-specific textures with warmth
    switch (tileType) {
      case 'grass':
        // Grass tufts with organic placement
        ctx.fillStyle = palette.accent;
        for (let i = 0; i < 8; i++) {
          const tuftX = pixelX + (i % 4) * 8 + 4;
          const tuftY = pixelY + Math.floor(i / 4) * 12 + 6;
          ctx.fillRect(tuftX, tuftY, 2, 3);
          ctx.fillRect(tuftX + 1, tuftY - 1, 1, 2);
        }
        
        // Small organic grass details
        ctx.fillStyle = palette.highlight;
        for (let i = 0; i < 6; i++) {
          const detailX = pixelX + (i * 5) + 3;
          const detailY = pixelY + ((i * 7) % 20) + 8;
          ctx.fillRect(detailX, detailY, 1, 2);
        }
        break;
        
      case 'path':
        // Path stones with organic shapes
        ctx.fillStyle = palette.accent;
        for (let i = 0; i < 12; i++) {
          const stoneX = pixelX + (i % 4) * 8 + 2;
          const stoneY = pixelY + Math.floor(i / 4) * 8 + 4;
          ctx.fillRect(stoneX, stoneY, 3, 2);
          if (i % 3 === 0) {
            ctx.fillRect(stoneX + 1, stoneY + 2, 2, 1);
          }
        }
        
        // Path worn texture
        ctx.fillStyle = palette.shadow;
        for (let i = 0; i < 6; i++) {
          const lineX = pixelX + (i * 5) + 1;
          const lineY = pixelY + 10 + (i % 3) * 6;
          ctx.fillRect(lineX, lineY, 4, 1);
        }
        break;
        
      case 'soil':
        // Tilled soil furrows
        ctx.fillStyle = palette.accent;
        for (let i = 0; i < 4; i++) {
          const furrowY = pixelY + i * 6 + 4;
          ctx.fillRect(pixelX + 2, furrowY, TILE_SIZE - 4, 2);
          ctx.fillRect(pixelX + 4, furrowY + 2, TILE_SIZE - 8, 1);
        }
        
        // Soil clumps
        ctx.fillStyle = palette.shadow;
        for (let i = 0; i < 8; i++) {
          const clumpX = pixelX + (i % 4) * 7 + 3;
          const clumpY = pixelY + Math.floor(i / 4) * 12 + 6;
          ctx.fillRect(clumpX, clumpY, 2, 2);
          ctx.fillRect(clumpX + 1, clumpY + 1, 1, 1);
        }
        break;
        
      case 'water':
        // Water waves with organic movement
        ctx.fillStyle = palette.accent;
        for (let i = 0; i < 6; i++) {
          const waveX = pixelX + (i * 5) + 2;
          const waveY = pixelY + 8 + (i % 3) * 6;
          ctx.fillRect(waveX, waveY, 4, 2);
          ctx.fillRect(waveX + 1, waveY + 2, 2, 1);
        }
        
        // Water reflections and depth
        ctx.fillStyle = palette.highlight;
        ctx.fillRect(pixelX + 4, pixelY + 4, 8, 1);
        ctx.fillRect(pixelX + 10, pixelY + 12, 6, 1);
        ctx.fillRect(pixelX + 6, pixelY + 20, 4, 1);
        
        // Deep water shadows
        ctx.fillStyle = palette.shadow;
        ctx.fillRect(pixelX + 2, pixelY + 28, TILE_SIZE - 4, 2);
        ctx.fillRect(pixelX + 28, pixelY + 4, 2, TILE_SIZE - 8);
        break;
    }

    // Draw rounded borders where this tile meets different tile types
    drawRoundedBorders(ctx, pixelX, pixelY, mask, palette);
  }, []);

  // Helper function to draw rounded borders for smooth transitions
  const drawRoundedBorders = useCallback((ctx: CanvasRenderingContext2D, pixelX: number, pixelY: number, mask: number, palette: any) => {
    // Check if we need rounded corners (when neighbor is different type)
    const hasNorth = (mask & 1) !== 0;
    const hasEast = (mask & 4) !== 0;
    const hasSouth = (mask & 16) !== 0;
    const hasWest = (mask & 64) !== 0;

    ctx.fillStyle = palette.accent;
    const cornerRadius = 4;

    // Top-left corner
    if (!hasNorth && !hasWest) {
      ctx.beginPath();
      ctx.arc(pixelX + cornerRadius, pixelY + cornerRadius, cornerRadius, Math.PI, 1.5 * Math.PI);
      ctx.fill();
    }

    // Top-right corner  
    if (!hasNorth && !hasEast) {
      ctx.beginPath();
      ctx.arc(pixelX + TILE_SIZE - cornerRadius, pixelY + cornerRadius, cornerRadius, 1.5 * Math.PI, 0);
      ctx.fill();
    }

    // Bottom-left corner
    if (!hasSouth && !hasWest) {
      ctx.beginPath();
      ctx.arc(pixelX + cornerRadius, pixelY + TILE_SIZE - cornerRadius, cornerRadius, 0.5 * Math.PI, Math.PI);
      ctx.fill();
    }

    // Bottom-right corner
    if (!hasSouth && !hasEast) {
      ctx.beginPath();
      ctx.arc(pixelX + TILE_SIZE - cornerRadius, pixelY + TILE_SIZE - cornerRadius, cornerRadius, 0, 0.5 * Math.PI);
      ctx.fill();
    }
  }, []);

  // Draw EarthBound-style tree with depth and shadows
  const drawEarthBoundTree = useCallback((ctx: CanvasRenderingContext2D, pixelX: number, pixelY: number) => {
    const centerX = pixelX + TILE_SIZE / 2;
    const centerY = pixelY + TILE_SIZE / 2;
    
    // Tree shadow (elliptical ground shadow)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(centerX, pixelY + TILE_SIZE - 2, 14, 6, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Tree trunk with quarter-view depth
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(centerX - 3, centerY + 4, 6, 12);
    
    // Tree trunk highlighting (top-left light)
    ctx.fillStyle = '#D2691E';
    ctx.fillRect(centerX - 3, centerY + 4, 2, 12);
    ctx.fillRect(centerX - 3, centerY + 4, 6, 2);
    
    // Tree trunk shadow (bottom-right)
    ctx.fillStyle = '#654321';
    ctx.fillRect(centerX + 1, centerY + 14, 2, 2);
    ctx.fillRect(centerX - 1, centerY + 8, 1, 8);
    
    // Tree crown - base layer with organic shape
    ctx.fillStyle = '#228B22';
    ctx.fillRect(centerX - 12, centerY - 8, 24, 16);
    
    // Crown shaping (more organic)
    ctx.fillRect(centerX - 10, centerY - 10, 20, 2);
    ctx.fillRect(centerX - 8, centerY - 12, 16, 2);
    ctx.fillRect(centerX - 14, centerY - 6, 4, 12);
    ctx.fillRect(centerX + 10, centerY - 6, 4, 12);
    
    // Tree crown highlighting (top-left light)
    ctx.fillStyle = '#90EE90';
    ctx.fillRect(centerX - 12, centerY - 8, 20, 3);
    ctx.fillRect(centerX - 12, centerY - 8, 3, 12);
    
    // Tree crown shadow (bottom-right)
    ctx.fillStyle = '#1A5A1A';
    ctx.fillRect(centerX + 6, centerY + 2, 6, 6);
    ctx.fillRect(centerX - 6, centerY + 5, 18, 3);
    
    // Small leaves and details
    ctx.fillStyle = '#32CD32';
    ctx.fillRect(centerX - 14, centerY - 2, 3, 3);
    ctx.fillRect(centerX + 11, centerY + 1, 3, 3);
    ctx.fillRect(centerX - 1, centerY - 11, 2, 3);
  }, []);

  // Draw EarthBound-style crops with depth
  const drawEarthBoundCrop = useCallback((ctx: CanvasRenderingContext2D, crop: any, pixelX: number, pixelY: number) => {
    const centerX = pixelX + TILE_SIZE / 2;
    const centerY = pixelY + TILE_SIZE / 2;

    // Crop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(centerX, pixelY + TILE_SIZE - 2, 6, 3, 0, 0, 2 * Math.PI);
    ctx.fill();

    switch (crop.stage) {
      case 'seed':
        // Small brown seed with depth
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(centerX - 2, centerY - 2, 4, 4);
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(centerX - 2, centerY - 2, 2, 2);
        break;
        
      case 'sprout':
        // Green sprout with stem and depth
        ctx.fillStyle = '#654321';
        ctx.fillRect(centerX - 1, centerY + 2, 2, 6);
        
        // Stem highlight
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(centerX - 1, centerY + 2, 1, 6);
        
        // Leaves with quarter-view depth
        ctx.fillStyle = '#90EE90';
        ctx.fillRect(centerX - 4, centerY - 2, 8, 4);
        ctx.fillRect(centerX - 2, centerY - 4, 4, 4);
        
        // Leaf highlights
        ctx.fillStyle = '#ADFF2F';
        ctx.fillRect(centerX - 4, centerY - 2, 2, 2);
        ctx.fillRect(centerX - 2, centerY - 4, 2, 2);
        break;
        
      case 'mature':
        // Large soybean plant with full depth
        ctx.fillStyle = '#654321';
        ctx.fillRect(centerX - 2, centerY + 4, 4, 8);
        
        // Stem highlight
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(centerX - 2, centerY + 4, 2, 8);
        
        // Large leaves with depth
        ctx.fillStyle = '#228B22';
        ctx.fillRect(centerX - 8, centerY - 4, 16, 8);
        ctx.fillRect(centerX - 6, centerY - 8, 12, 6);
        
        // Leaf highlights
        ctx.fillStyle = '#32CD32';
        ctx.fillRect(centerX - 8, centerY - 4, 4, 3);
        ctx.fillRect(centerX - 6, centerY - 8, 3, 3);
        
        // Soybean pods with depth
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(centerX - 6, centerY + 2, 3, 6);
        ctx.fillRect(centerX + 3, centerY + 1, 3, 6);
        ctx.fillRect(centerX - 1, centerY + 3, 3, 5);
        
        // Pod highlights
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(centerX - 6, centerY + 2, 1, 3);
        ctx.fillRect(centerX + 3, centerY + 1, 1, 3);
        ctx.fillRect(centerX - 1, centerY + 3, 1, 3);
        break;
    }
  }, []);

  // Draw EarthBound-style player with depth
  const drawEarthBoundPlayer = useCallback((ctx: CanvasRenderingContext2D, player: any) => {
    const pixelX = player.x * TILE_SIZE + TILE_SIZE * 0.25;
    const pixelY = player.y * TILE_SIZE + TILE_SIZE * 0.25;
    const centerX = player.x * TILE_SIZE + TILE_SIZE * 0.5;
    const centerY = player.y * TILE_SIZE + TILE_SIZE * 0.5;
    
    // Player shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(centerX, player.y * TILE_SIZE + TILE_SIZE - 2, 8, 4, 0, 0, 2 * Math.PI);
    ctx.fill();
    
    // Player body with EarthBound-style depth
    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(pixelX, pixelY, TILE_SIZE * 0.5, TILE_SIZE * 0.5);
    
    // Body highlights (top-left light)
    ctx.fillStyle = '#FF9999';
    ctx.fillRect(pixelX, pixelY, TILE_SIZE * 0.5 - 2, 2);
    ctx.fillRect(pixelX, pixelY, 2, TILE_SIZE * 0.5 - 2);
    
    // Body shadow (bottom-right)
    ctx.fillStyle = '#CC5555';
    ctx.fillRect(pixelX + 2, pixelY + TILE_SIZE * 0.5 - 2, TILE_SIZE * 0.5 - 2, 2);
    ctx.fillRect(pixelX + TILE_SIZE * 0.5 - 2, pixelY + 2, 2, TILE_SIZE * 0.5 - 2);

    // Direction indicator with depth
    ctx.fillStyle = '#FF0000';
    const dirSize = 4;
    let dirX = centerX;
    let dirY = centerY;

    switch (player.direction) {
      case 'up':
        dirY -= TILE_SIZE * 0.3;
        ctx.fillRect(dirX - dirSize / 2, dirY, dirSize, dirSize);
        ctx.fillStyle = '#FF6666';
        ctx.fillRect(dirX - dirSize / 2, dirY, 2, 2);
        break;
      case 'down':
        dirY += TILE_SIZE * 0.3 - dirSize;
        ctx.fillRect(dirX - dirSize / 2, dirY, dirSize, dirSize);
        ctx.fillStyle = '#FF6666';
        ctx.fillRect(dirX - dirSize / 2, dirY, 2, 2);
        break;
      case 'left':
        dirX -= TILE_SIZE * 0.3;
        ctx.fillRect(dirX, dirY - dirSize / 2, dirSize, dirSize);
        ctx.fillStyle = '#FF6666';
        ctx.fillRect(dirX, dirY - dirSize / 2, 2, 2);
        break;
      case 'right':
        dirX += TILE_SIZE * 0.3 - dirSize;
        ctx.fillRect(dirX, dirY - dirSize / 2, dirSize, dirSize);
        ctx.fillStyle = '#FF6666';
        ctx.fillRect(dirX, dirY - dirSize / 2, 2, 2);
        break;
    }
  }, []);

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
        
        drawDetailedTile(ctx, x, y, tile);

        // Store crop data for y-sorted rendering
        if (tile.crop) {
          const cropData = { crop: tile.crop, pixelX, pixelY };
          renderQueue.push({ type: 'crop', data: cropData, sortY: y });
        }

        // Draw weeds with EarthBound style
        if (tile.weed) {
          const centerX = pixelX + TILE_SIZE / 2;
          const centerY = pixelY + TILE_SIZE / 2;
          
          // Darker green weed base
          ctx.fillStyle = '#556B2F';
          ctx.fillRect(centerX - 6, centerY - 2, 12, 8);
          
          // Jagged weed tops
          ctx.fillStyle = '#6B8E23';
          ctx.fillRect(centerX - 4, centerY - 6, 2, 4);
          ctx.fillRect(centerX - 1, centerY - 8, 2, 6);
          ctx.fillRect(centerX + 2, centerY - 5, 2, 3);
          
          // Small weed details
          ctx.fillStyle = '#556B2F';
          ctx.fillRect(centerX - 8, centerY + 2, 3, 4);
          ctx.fillRect(centerX + 5, centerY + 1, 3, 5);
        }

        // Store tree data for y-sorted rendering later
        if (tile.tree) {
          const treeData = { x, y, pixelX, pixelY };
          renderQueue.push({ type: 'tree', data: treeData, sortY: y });
        }
      }
    }

    // Add player to render queue
    const player = gameState.player;
    renderQueue.push({ type: 'player', data: player, sortY: player.y });

    // Sort render queue by Y position for proper depth layering
    renderQueue.sort((a, b) => a.sortY - b.sortY);

    // Render all y-sorted objects
    renderQueue.forEach(({ type, data }) => {
      switch (type) {
        case 'tree':
          drawEarthBoundTree(ctx, data.pixelX, data.pixelY);
          break;
        case 'crop':
          drawEarthBoundCrop(ctx, data.crop, data.pixelX, data.pixelY);
          break;
        case 'player':
          drawEarthBoundPlayer(ctx, data);
          break;
      }
    });

  }, [gameState, drawDetailedTile, drawEarthBoundTree, drawEarthBoundCrop, drawEarthBoundPlayer]);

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

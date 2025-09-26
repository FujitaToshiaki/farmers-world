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

  // Draw detailed EarthBound-style tile
  const drawDetailedTile = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, tileType: string) => {
    const pixelX = x * TILE_SIZE;
    const pixelY = y * TILE_SIZE;

    switch (tileType) {
      case 'grass':
        // Base grass color
        ctx.fillStyle = '#4a7c59';
        ctx.fillRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
        
        // Add grass texture details
        ctx.fillStyle = '#5a8a69';
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(pixelX + (i * 8) + 2, pixelY + 6, 2, 4);
          ctx.fillRect(pixelX + (i * 8) + 4, pixelY + 16, 2, 4);
          ctx.fillRect(pixelX + (i * 8) + 1, pixelY + 26, 2, 4);
        }
        
        // Add small grass details
        ctx.fillStyle = '#3a6c49';
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(pixelX + (i * 5) + 1, pixelY + (i * 5) + 2, 1, 2);
        }
        break;
        
      case 'path':
        // Base path color (light brown/tan)
        ctx.fillStyle = '#d2b48c';
        ctx.fillRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
        
        // Add path texture (darker brown lines)
        ctx.fillStyle = '#a0522d';
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(pixelX + (i * 8), pixelY + 4, 6, 1);
          ctx.fillRect(pixelX + (i * 8) + 2, pixelY + 12, 4, 1);
          ctx.fillRect(pixelX + (i * 8), pixelY + 20, 6, 1);
          ctx.fillRect(pixelX + (i * 8) + 1, pixelY + 28, 5, 1);
        }
        
        // Add small stones/pebbles
        ctx.fillStyle = '#8b7355';
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(
            pixelX + (i % 3) * 10 + 3, 
            pixelY + Math.floor(i / 3) * 16 + 8, 
            2, 2
          );
        }
        break;
        
      case 'soil':
        // Base soil color - darker brown
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
        
        // Add soil texture
        ctx.fillStyle = '#a0522d';
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            ctx.fillRect(pixelX + (i * 10) + 3, pixelY + (j * 10) + 3, 4, 4);
          }
        }
        
        // Add darker spots for depth
        ctx.fillStyle = '#654321';
        for (let i = 0; i < 8; i++) {
          ctx.fillRect(
            pixelX + (i % 4) * 8 + 1, 
            pixelY + Math.floor(i / 4) * 16 + 1, 
            2, 2
          );
        }
        
        // Border
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;
        ctx.strokeRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
        break;
        
      case 'water':
        // Base water color
        ctx.fillStyle = '#4682b4';
        ctx.fillRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
        
        // Add water wave effect
        ctx.fillStyle = '#5b9bd5';
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(pixelX + (i * 8), pixelY + 8, 6, 2);
          ctx.fillRect(pixelX + (i * 8) + 2, pixelY + 18, 6, 2);
        }
        
        // Add light reflections
        ctx.fillStyle = '#87ceeb';
        ctx.fillRect(pixelX + 4, pixelY + 4, 8, 2);
        ctx.fillRect(pixelX + 12, pixelY + 12, 6, 2);
        ctx.fillRect(pixelX + 2, pixelY + 22, 4, 2);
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

    // Render map tiles with detailed graphics
    for (let y = 0; y < gameState.map.height; y++) {
      for (let x = 0; x < gameState.map.width; x++) {
        const tile = gameState.map.tiles[y][x];
        const pixelX = x * TILE_SIZE;
        const pixelY = y * TILE_SIZE;
        
        drawDetailedTile(ctx, x, y, tile.type);

        // Draw crops with EarthBound style
        if (tile.crop) {
          const crop = tile.crop;
          const centerX = pixelX + TILE_SIZE / 2;
          const centerY = pixelY + TILE_SIZE / 2;

          switch (crop.stage) {
            case 'seed':
              // Small brown seed
              ctx.fillStyle = '#8B4513';
              ctx.fillRect(centerX - 2, centerY - 2, 4, 4);
              break;
              
            case 'sprout':
              // Green sprout with stem
              ctx.fillStyle = '#654321'; // Brown stem
              ctx.fillRect(centerX - 1, centerY + 2, 2, 6);
              
              ctx.fillStyle = '#90EE90'; // Light green leaves
              ctx.fillRect(centerX - 4, centerY - 2, 8, 4);
              ctx.fillRect(centerX - 2, centerY - 4, 4, 4);
              break;
              
            case 'mature':
              // Large soybean plant
              ctx.fillStyle = '#654321'; // Brown stem
              ctx.fillRect(centerX - 2, centerY + 4, 4, 8);
              
              // Green leaves
              ctx.fillStyle = '#228B22';
              ctx.fillRect(centerX - 8, centerY - 4, 16, 8);
              ctx.fillRect(centerX - 6, centerY - 8, 12, 6);
              
              // Soybean pods
              ctx.fillStyle = '#8B4513';
              ctx.fillRect(centerX - 6, centerY + 2, 3, 6);
              ctx.fillRect(centerX + 3, centerY + 1, 3, 6);
              ctx.fillRect(centerX - 1, centerY + 3, 3, 5);
              break;
          }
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

        // Draw trees with EarthBound style
        if (tile.tree) {
          const centerX = pixelX + TILE_SIZE / 2;
          const centerY = pixelY + TILE_SIZE / 2;
          
          // Tree trunk
          ctx.fillStyle = '#8B4513';
          ctx.fillRect(centerX - 3, centerY + 4, 6, 12);
          
          // Tree trunk shading
          ctx.fillStyle = '#654321';
          ctx.fillRect(centerX - 3, centerY + 4, 2, 12);
          ctx.fillRect(centerX - 1, centerY + 8, 1, 8);
          
          // Tree crown - base layer (dark green)
          ctx.fillStyle = '#228B22';
          ctx.fillRect(centerX - 12, centerY - 8, 24, 16);
          
          // Tree crown - middle layer (medium green)
          ctx.fillStyle = '#32CD32';
          ctx.fillRect(centerX - 10, centerY - 6, 20, 12);
          
          // Tree crown - top layer (light green highlights)
          ctx.fillStyle = '#90EE90';
          ctx.fillRect(centerX - 8, centerY - 4, 16, 8);
          
          // Tree crown details (darker spots for depth)
          ctx.fillStyle = '#1A5A1A';
          ctx.fillRect(centerX - 6, centerY - 2, 3, 3);
          ctx.fillRect(centerX + 3, centerY + 1, 2, 2);
          ctx.fillRect(centerX - 2, centerY + 3, 2, 2);
          
          // Small leaves on edges
          ctx.fillStyle = '#32CD32';
          ctx.fillRect(centerX - 14, centerY - 2, 4, 4);
          ctx.fillRect(centerX + 10, centerY + 1, 4, 4);
          ctx.fillRect(centerX - 1, centerY - 10, 2, 4);
        }
      }
    }

    // Draw player
    const player = gameState.player;
    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(
      player.x * TILE_SIZE + TILE_SIZE * 0.25,
      player.y * TILE_SIZE + TILE_SIZE * 0.25,
      TILE_SIZE * 0.5,
      TILE_SIZE * 0.5
    );

    // Draw player direction indicator
    ctx.fillStyle = '#FF0000';
    const dirX = player.x * TILE_SIZE + TILE_SIZE * 0.5;
    const dirY = player.y * TILE_SIZE + TILE_SIZE * 0.5;
    const dirSize = 4;

    switch (player.direction) {
      case 'up':
        ctx.fillRect(dirX - dirSize / 2, dirY - TILE_SIZE * 0.3, dirSize, dirSize);
        break;
      case 'down':
        ctx.fillRect(dirX - dirSize / 2, dirY + TILE_SIZE * 0.3 - dirSize, dirSize, dirSize);
        break;
      case 'left':
        ctx.fillRect(dirX - TILE_SIZE * 0.3, dirY - dirSize / 2, dirSize, dirSize);
        break;
      case 'right':
        ctx.fillRect(dirX + TILE_SIZE * 0.3 - dirSize, dirY - dirSize / 2, dirSize, dirSize);
        break;
    }

  }, [gameState, drawDetailedTile]);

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

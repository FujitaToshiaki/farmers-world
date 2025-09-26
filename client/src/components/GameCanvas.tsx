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

  // Render the game
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#4a7c59';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Render map tiles
    for (let y = 0; y < gameState.map.height; y++) {
      for (let x = 0; x < gameState.map.width; x++) {
        const tile = gameState.map.tiles[y][x];
        const pixelX = x * TILE_SIZE;
        const pixelY = y * TILE_SIZE;

        // Draw base tile
        switch (tile.type) {
          case 'grass':
            ctx.fillStyle = '#4a7c59';
            break;
          case 'soil':
            ctx.fillStyle = '#8b4513';
            break;
          case 'water':
            ctx.fillStyle = '#4682b4';
            break;
        }
        ctx.fillRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);

        // Draw tile border for soil
        if (tile.type === 'soil') {
          ctx.strokeStyle = '#654321';
          ctx.lineWidth = 1;
          ctx.strokeRect(pixelX, pixelY, TILE_SIZE, TILE_SIZE);
        }

        // Draw crops
        if (tile.crop) {
          const crop = tile.crop;
          let cropColor = '#90EE90';
          let size = TILE_SIZE * 0.3;

          switch (crop.stage) {
            case 'seed':
              cropColor = '#8B4513';
              size = TILE_SIZE * 0.2;
              break;
            case 'sprout':
              cropColor = '#90EE90';
              size = TILE_SIZE * 0.4;
              break;
            case 'mature':
              cropColor = '#228B22';
              size = TILE_SIZE * 0.6;
              break;
          }

          ctx.fillStyle = cropColor;
          const centerX = pixelX + TILE_SIZE / 2;
          const centerY = pixelY + TILE_SIZE / 2;
          ctx.fillRect(
            centerX - size / 2,
            centerY - size / 2,
            size,
            size
          );

          // Add soybean pods for mature crops
          if (crop.stage === 'mature') {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(
              centerX - size / 4,
              centerY - size / 4,
              size / 2,
              size / 2
            );
          }
        }

        // Draw weeds
        if (tile.weed) {
          ctx.fillStyle = '#556B2F';
          const weedSize = TILE_SIZE * 0.3;
          const weedX = pixelX + Math.random() * (TILE_SIZE - weedSize);
          const weedY = pixelY + Math.random() * (TILE_SIZE - weedSize);
          ctx.fillRect(weedX, weedY, weedSize, weedSize);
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

  }, [gameState]);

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

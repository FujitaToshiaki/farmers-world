import React, { useEffect, useCallback } from 'react';
import GameCanvas from './GameCanvas';
import GameUI from './GameUI';
import StartModal from './StartModal';
import { useFarmGame } from '../lib/stores/useFarmGame';

const FarmGame: React.FC = () => {
  const { 
    initializeGame,
    updateGame,
    handleKeyDown,
    handleKeyUp,
    isInitialized
  } = useFarmGame();

  // Initialize the game
  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  // Handle keyboard input
  const onKeyDown = useCallback((event: KeyboardEvent) => {
    event.preventDefault();
    handleKeyDown(event.code);
  }, [handleKeyDown]);

  const onKeyUp = useCallback((event: KeyboardEvent) => {
    event.preventDefault();
    handleKeyUp(event.code);
  }, [handleKeyUp]);

  // Set up keyboard listeners
  useEffect(() => {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onKeyDown, onKeyUp]);

  // Game loop
  useEffect(() => {
    if (!isInitialized) return;

    const gameLoop = setInterval(() => {
      updateGame();
    }, 100); // Update every 100ms

    return () => clearInterval(gameLoop);
  }, [isInitialized, updateGame]);

  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      position: 'relative',
      backgroundColor: '#2a5a2a'
    }}>
      <GameCanvas />
      <GameUI />
      <StartModal />
    </div>
  );
};

export default FarmGame;

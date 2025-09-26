import React from 'react';
import { useFarmGame } from '../lib/stores/useFarmGame';

const GameUI: React.FC = () => {
  const { gameState } = useFarmGame();

  if (!gameState) return null;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'none',
      color: 'white',
      fontFamily: 'monospace',
      fontSize: '16px'
    }}>
      {/* Top UI Panel */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: '15px',
        borderRadius: '8px',
        border: '2px solid #4a7c59',
        pointerEvents: 'auto'
      }}>
        <h2 style={{ 
          margin: '0 0 10px 0', 
          color: '#90EE90',
          fontSize: '18px',
          textAlign: 'center'
        }}>
          🌱 Soybean Farm
        </h2>
        
        <div style={{ marginBottom: '8px' }}>
          <strong>Soybeans:</strong> {gameState.inventory.soybeans}
        </div>
        
        <div style={{ marginBottom: '8px' }}>
          <strong>Seeds:</strong> {gameState.inventory.seeds}
        </div>
        
        <div>
          <strong>Money:</strong> ${gameState.inventory.money}
        </div>
      </div>

      {/* Controls Panel */}
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '10px',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: '15px',
        borderRadius: '8px',
        border: '2px solid #4a7c59',
        pointerEvents: 'auto',
        fontSize: '14px'
      }}>
        <div style={{ marginBottom: '8px', color: '#90EE90' }}>
          <strong>Controls:</strong>
        </div>
        <div>Arrow Keys: Move</div>
        <div>Click Soil: Plant Seeds</div>
        <div>Click Mature Crops: Harvest</div>
        <div>Click Weeds: Remove</div>
      </div>

      {/* Game Stats */}
      <div style={{
        position: 'absolute',
        top: '10px',
        right: '10px',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: '15px',
        borderRadius: '8px',
        border: '2px solid #4a7c59',
        pointerEvents: 'auto',
        fontSize: '14px'
      }}>
        <div style={{ marginBottom: '8px', color: '#90EE90' }}>
          <strong>Farm Stats:</strong>
        </div>
        <div>Total Harvested: {gameState.stats.totalHarvested}</div>
        <div>Weeds Removed: {gameState.stats.weedsRemoved}</div>
        <div>Seeds Planted: {gameState.stats.seedsPlanted}</div>
      </div>

      {/* Action Feedback */}
      {gameState.lastAction && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          padding: '20px',
          borderRadius: '8px',
          border: '2px solid #90EE90',
          fontSize: '18px',
          color: '#90EE90',
          textAlign: 'center',
          pointerEvents: 'auto',
          animation: 'fadeInOut 2s ease-in-out'
        }}>
          {gameState.lastAction}
        </div>
      )}

      <style>
        {`
          @keyframes fadeInOut {
            0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
            50% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
          }
        `}
      </style>
    </div>
  );
};

export default GameUI;

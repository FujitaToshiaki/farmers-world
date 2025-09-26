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
      fontFamily: '"M PLUS Rounded 1c", "Zen Kurenaido", sans-serif',
      fontSize: '16px',
      fontWeight: '500'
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
          textAlign: 'center',
          fontFamily: '"M PLUS Rounded 1c", "Zen Kurenaido", sans-serif',
          fontWeight: '700'
        }}>
          🌱 だいず2.0ファーム
        </h2>
        
        <div style={{ marginBottom: '8px' }}>
          <strong>えりあ：</strong>ふくしまけん
        </div>
        
        <div style={{ marginBottom: '8px' }}>
          <strong>だいず：</strong>{gameState.inventory.soybeans}
        </div>
        
        <div style={{ marginBottom: '8px' }}>
          <strong>たね　：</strong>{gameState.inventory.seeds}
        </div>
        
        <div>
          <strong>おかね：</strong>¥{gameState.inventory.money}
        </div>
        
        {/* Calendar Display */}
        <div style={{ 
          marginTop: '15px', 
          padding: '8px',
          backgroundColor: 'rgba(30, 50, 30, 0.9)',
          borderRadius: '6px',
          border: '1px solid #90EE90'
        }}>
          <div style={{ 
            color: '#90EE90', 
            fontSize: '12px', 
            marginBottom: '4px',
            textAlign: 'center'
          }}>
            きせつ
          </div>
          <div style={{
            fontSize: '24px',
            fontWeight: '700',
            textAlign: 'center',
            color: '#FFD700',
            fontFamily: '"M PLUS Rounded 1c", "Zen Kurenaido", sans-serif',
            textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
            background: 'linear-gradient(180deg, #FFD700 0%, #FFA500 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            {gameState.calendar.monthName}
          </div>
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
          <strong>そうさ:</strong>
        </div>
        <div>いどう　　：やじるしキー</div>
        <div>はしゅ　　：つちをクリック</div>
        <div>しゅうかく：さくもつをクリック</div>
        <div>じょそう　：ざっそうをクリック</div>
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
          <strong>のうじょうのきろく:</strong>
        </div>
        <div>しゅうかくごうけい: {gameState.stats.totalHarvested}</div>
        <div>ざっそうをとった: {gameState.stats.weedsRemoved}</div>
        <div>たねをうえた: {gameState.stats.seedsPlanted}</div>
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

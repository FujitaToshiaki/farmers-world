import React from 'react';
import { useFarmGame } from '../lib/stores/useFarmGame';

// Time control button component
const TimeControlButton: React.FC<{
  label: string;
  onClick: () => void;
  title: string;
}> = ({ label, onClick, title }) => (
  <button
    onClick={onClick}
    title={title}
    style={{
      backgroundColor: '#2a2a2a',
      border: '1px solid #4CAF50',
      borderRadius: '4px',
      color: '#00FF00',
      fontSize: '16px',
      width: '32px',
      height: '24px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'monospace',
      transition: 'all 0.2s ease',
      boxShadow: '0 0 5px rgba(0,255,0,0.3)'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.backgroundColor = '#4CAF50';
      e.currentTarget.style.color = '#000';
      e.currentTarget.style.boxShadow = '0 0 10px rgba(76,175,80,0.6)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.backgroundColor = '#2a2a2a';
      e.currentTarget.style.color = '#00FF00';
      e.currentTarget.style.boxShadow = '0 0 5px rgba(0,255,0,0.3)';
    }}
  >
    {label}
  </button>
);

// Function to get area display name
const getAreaDisplayName = (areaId: string): string => {
  const areaMap: { [key: string]: string } = {
    'fukushima-munokawa': 'ふくしま（むのかい）',
    'fukushima-iwaki': 'ふくしま（いわき）',
    'toyama-imizu': 'とやま（いみず）',
    'ehime-uwajima': 'えひめ（うわじま）'
  };
  return areaMap[areaId] || 'ふくしまけん';
};

const GameUI: React.FC = () => {
  const { gameState, isPaused, pauseGame, resumeGame, resetGame, selectedArea, endGame } = useFarmGame();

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
          <strong>えりあ：</strong>{getAreaDisplayName(selectedArea)}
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
        
        {/* Drum-style Calendar Display */}
        <div style={{ 
          marginTop: '15px', 
          padding: '10px',
          backgroundColor: 'rgba(20, 20, 20, 0.95)',
          borderRadius: '8px',
          border: '2px solid #4CAF50',
          boxShadow: '0 4px 8px rgba(0,0,0,0.3)'
        }}>
          <div style={{ 
            color: '#90EE90', 
            fontSize: '14px', 
            marginBottom: '8px',
            textAlign: 'center',
            fontFamily: '"M PLUS Rounded 1c", sans-serif',
            fontWeight: '500'
          }}>
            きせつ
          </div>
          
          {/* Drum Counter Container */}
          <div style={{
            position: 'relative',
            height: '50px',
            backgroundColor: '#1a1a1a',
            borderRadius: '6px',
            border: '1px solid #333',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 50%, #2a2a2a 100%)'
          }}>
            {/* Previous Month (dimmed) */}
            <div style={{
              position: 'absolute',
              top: '-20px',
              fontSize: '16px',
              color: '#555',
              fontFamily: '"M PLUS Rounded 1c", sans-serif',
              fontWeight: '700'
            }}>
              {gameState.calendar.month === 1 ? '12月' : `${gameState.calendar.month - 1}月`}
            </div>
            
            {/* Current Month (highlighted) */}
            <div style={{
              fontSize: '32px',
              fontWeight: '700',
              textAlign: 'center',
              color: '#00FF00',
              fontFamily: '"M PLUS Rounded 1c", sans-serif',
              textShadow: '0 0 10px #00FF00, 2px 2px 4px rgba(0,0,0,0.8)',
              animation: isPaused ? 'none' : 'pulse 2s infinite ease-in-out',
              opacity: isPaused ? 0.7 : 1
            }}>
              {gameState.calendar.monthName}
            </div>
            
            {/* Next Month (dimmed) */}
            <div style={{
              position: 'absolute',
              bottom: '-20px',
              fontSize: '16px',
              color: '#555',
              fontFamily: '"M PLUS Rounded 1c", sans-serif',
              fontWeight: '700'
            }}>
              {gameState.calendar.month === 12 ? '1月' : `${gameState.calendar.month + 1}月`}
            </div>
            
            {/* LED-style dots */}
            <div style={{
              position: 'absolute',
              right: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px'
            }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} style={{
                  width: '4px',
                  height: '4px',
                  borderRadius: '50%',
                  backgroundColor: i <= (gameState.calendar.month % 4) + 1 ? '#00FF00' : '#333',
                  boxShadow: i <= (gameState.calendar.month % 4) + 1 ? '0 0 4px #00FF00' : 'none',
                  opacity: isPaused ? 0.5 : 1
                }} />
              ))}
            </div>
          </div>
          
          {/* Time control buttons */}
          <div style={{
            marginTop: '8px',
            display: 'flex',
            gap: '6px',
            justifyContent: 'center'
          }}>
            <TimeControlButton 
              label={isPaused ? "▶" : "⏸"} 
              onClick={() => {
                if (isPaused) {
                  resumeGame();
                } else {
                  pauseGame();
                }
              }}
              title={isPaused ? "さいかい" : "ていし"}
            />
            <TimeControlButton 
              label="⏹" 
              onClick={resetGame}
              title="りせっと"
            />
            <TimeControlButton 
              label="🚪" 
              onClick={endGame}
              title="ゲームしゅうりょう"
            />
          </div>
          
          {/* Progress indicator */}
          <div style={{
            marginTop: '6px',
            fontSize: '10px',
            color: '#888',
            textAlign: 'center',
            fontFamily: '"M PLUS Rounded 1c", sans-serif'
          }}>
            {isPaused ? 'じかんていし' : '5びょうで1かげつすすむ'}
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
          
          @keyframes pulse {
            0% { 
              text-shadow: 0 0 5px #00FF00, 2px 2px 4px rgba(0,0,0,0.8);
              transform: scale(1);
            }
            50% { 
              text-shadow: 0 0 20px #00FF00, 0 0 30px #00FF00, 2px 2px 4px rgba(0,0,0,0.8);
              transform: scale(1.05);
            }
            100% { 
              text-shadow: 0 0 5px #00FF00, 2px 2px 4px rgba(0,0,0,0.8);
              transform: scale(1);
            }
          }
        `}
      </style>
    </div>
  );
};

export default GameUI;

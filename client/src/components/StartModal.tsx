import React from 'react';
import { useFarmGame } from '../lib/stores/useFarmGame';

const StartModal: React.FC = () => {
  const { showStartModal, selectArea, selectedArea } = useFarmGame();

  if (!showStartModal) return null;

  const areas = [
    { id: 'fukushima-munokawa', name: 'ふくしま（むのかい）' },
    { id: 'fukushima-iwaki', name: 'ふくしま（いわき）' },
    { id: 'toyama-imizu', name: 'とやま（いみず）' },
    { id: 'ehime-uwajima', name: 'えひめ（うわじま）' }
  ];

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      fontFamily: '"M PLUS Rounded 1c", "Zen Kurenaido", sans-serif'
    }}>
      <div style={{
        backgroundColor: '#1a4a2a',
        borderRadius: '16px',
        padding: '40px',
        border: '3px solid #4CAF50',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        textAlign: 'center',
        minWidth: '400px'
      }}>
        {/* Title */}
        <h1 style={{
          color: '#00FF00',
          fontSize: '28px',
          fontWeight: '700',
          marginBottom: '30px',
          textShadow: '0 0 15px #00FF00',
          lineHeight: '1.2'
        }}>
          🌱 だいず2.0<br/>じっしょうデジタルツイン
        </h1>

        {/* Start Selection */}
        <div style={{
          marginBottom: '30px'
        }}>
          <h2 style={{
            color: '#90EE90',
            fontSize: '20px',
            fontWeight: '600',
            marginBottom: '20px'
          }}>
            スタートをせんたく
          </h2>
          
          <div style={{
            color: '#FFF',
            fontSize: '16px',
            marginBottom: '20px'
          }}>
            えりあをえらんでね
          </div>

          {/* Area Selection */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            {areas.map((area) => (
              <button
                key={area.id}
                onClick={() => selectArea(area.id)}
                style={{
                  backgroundColor: selectedArea === area.id ? '#4CAF50' : '#2a2a2a',
                  border: '2px solid #4CAF50',
                  borderRadius: '8px',
                  color: selectedArea === area.id ? '#000' : '#00FF00',
                  fontSize: '16px',
                  fontWeight: '600',
                  padding: '12px 20px',
                  cursor: 'pointer',
                  fontFamily: '"M PLUS Rounded 1c", sans-serif',
                  transition: 'all 0.3s ease',
                  textShadow: selectedArea === area.id ? 'none' : '0 0 8px #00FF00'
                }}
                onMouseEnter={(e) => {
                  if (selectedArea !== area.id) {
                    e.currentTarget.style.backgroundColor = '#3a3a3a';
                    e.currentTarget.style.boxShadow = '0 0 15px rgba(76,175,80,0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedArea !== area.id) {
                    e.currentTarget.style.backgroundColor = '#2a2a2a';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                {area.name}
              </button>
            ))}
          </div>
        </div>

        {/* Note */}
        <div style={{
          color: '#888',
          fontSize: '12px',
          fontStyle: 'italic',
          marginTop: '20px'
        }}>
          ※ いまはすべてのえりあがおなじマップです
        </div>
      </div>
    </div>
  );
};

export default StartModal;
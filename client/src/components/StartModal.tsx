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
        backgroundColor: '#2d5a3d',
        borderRadius: '16px',
        padding: '40px',
        border: '3px solid #66BB6A',
        boxShadow: '0 10px 30px rgba(0,0,0,0.4), 0 0 20px rgba(102,187,106,0.3)',
        textAlign: 'center',
        minWidth: '400px'
      }}>
        {/* Title */}
        <h1 style={{
          color: '#A5D6A7',
          fontSize: '28px',
          fontWeight: '700',
          marginBottom: '30px',
          textShadow: '0 0 15px #A5D6A7, 0 0 25px #81C784',
          lineHeight: '1.2'
        }}>
          🌱 だいず2.0<br/>じっしょうデジタルツイン
        </h1>

        {/* Start Selection */}
        <div style={{
          marginBottom: '30px'
        }}>
          <h2 style={{
            color: '#C8E6C9',
            fontSize: '20px',
            fontWeight: '600',
            marginBottom: '20px',
            textShadow: '0 0 8px #C8E6C9'
          }}>
            スタートをせんたく
          </h2>
          
          <div style={{
            color: '#E8F5E8',
            fontSize: '16px',
            marginBottom: '20px',
            textShadow: '0 0 5px rgba(232,245,232,0.8)'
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
                  backgroundColor: selectedArea === area.id ? '#66BB6A' : '#3d4a3d',
                  border: '2px solid #81C784',
                  borderRadius: '8px',
                  color: selectedArea === area.id ? '#1B5E20' : '#A5D6A7',
                  fontSize: '16px',
                  fontWeight: '600',
                  padding: '12px 20px',
                  cursor: 'pointer',
                  fontFamily: '"M PLUS Rounded 1c", sans-serif',
                  transition: 'all 0.3s ease',
                  textShadow: selectedArea === area.id ? '0 0 5px rgba(27,94,32,0.8)' : '0 0 8px #A5D6A7',
                  boxShadow: selectedArea === area.id ? '0 0 15px rgba(129,199,132,0.6)' : '0 0 8px rgba(165,214,167,0.3)'
                }}
                onMouseEnter={(e) => {
                  if (selectedArea !== area.id) {
                    e.currentTarget.style.backgroundColor = '#4a5a4a';
                    e.currentTarget.style.boxShadow = '0 0 15px rgba(129,199,132,0.5)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedArea !== area.id) {
                    e.currentTarget.style.backgroundColor = '#3d4a3d';
                    e.currentTarget.style.boxShadow = '0 0 8px rgba(165,214,167,0.3)';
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
          color: '#B0BDB0',
          fontSize: '12px',
          fontStyle: 'italic',
          marginTop: '20px',
          textShadow: '0 0 3px rgba(176,189,176,0.6)'
        }}>
          ※ いまはすべてのえりあがおなじマップです
        </div>
      </div>
    </div>
  );
};

export default StartModal;
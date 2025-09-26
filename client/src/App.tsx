import { Suspense, useEffect, useState } from "react";
import "@fontsource/inter";
import FarmGame from "./components/FarmGame";

// Main App component
function App() {
  const [showGame, setShowGame] = useState(false);

  // Show the game once everything is loaded
  useEffect(() => {
    setShowGame(true);
  }, []);

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      position: 'relative', 
      overflow: 'hidden',
      backgroundColor: '#2a5a2a'
    }}>
      {showGame && (
        <Suspense fallback={
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#2a5a2a',
            color: 'white',
            fontSize: '24px'
          }}>
            Loading Farm...
          </div>
        }>
          <FarmGame />
        </Suspense>
      )}
    </div>
  );
}

export default App;

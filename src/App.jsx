// App.jsx final version
import React from 'react';
import CardScene from './cardsPlayground/CardScene';

const App = () => {
  return (
    <>
      {/* First section */}
      <div style={{
        height: '100vh',
        background: '#f8f8f8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <h1>Scroll Down to See Animation</h1>
      </div>
      
      {/* BabylonJS Section - This is the full container that controls the scroll range */}
      <div 
        id="babylon-section"
        style={{ 
          position: 'relative',
          width: '100%', 
          height: '300vh', // This defines the full scrollable height
        }}
      >
        {/* BabylonJS scene container - sticky to keep it visible */}
        <div
          style={{
            width: '100%',
            height: '100vh', // Viewport height for the canvas
            position: 'sticky',
            top: 0,
            left: 0,
            zIndex: 0
          }}
        >
          <CardScene 
            containerStyle={{ 
              background: 'linear-gradient(180deg, #000000, #1a1a2e)',
              height: '100%'
            }}
          />
        </div>
        
        {/* Content overlay */}
        <div style={{ 
          position: 'absolute', 
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          pointerEvents: 'none'
        }}>
          {/* Section content with spacing to match the 300vh height */}
          <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <h1 style={{ color: 'white', pointerEvents: 'auto' }}>Beginning the Journey</h1>
          </div>
          <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <h1 style={{ color: 'white', pointerEvents: 'auto' }}>Middle of the Path</h1>
          </div>
          <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <h1 style={{ color: 'white', pointerEvents: 'auto' }}>End of the Story</h1>
          </div>
        </div>
      </div>
      
      {/* Final section */}
      <div style={{
        height: '100vh',
        background: '#f8f8f8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <h1>Animation Complete</h1>
      </div>
    </>
  );
};

export default App;
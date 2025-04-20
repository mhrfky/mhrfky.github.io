import React, { useRef, useState } from 'react';
import AcademicScene from '../../backgrounds/AcademicScene/AcademicScene';
import BackgroundOptimizer from '../../components/BackgroundOptimizer';
import AcademicSceneConfig from '../../backgrounds/AcademicScene/academicSceneConfig';

/**
 * OptimizedAcademicScene - A wrapper for AcademicScene that properly manages resources
 * by only mounting the component when it's in or near the viewport.
 */
const OptimizedAcademicScene = (props) => {
  const [sceneActive, setSceneActive] = useState(false);
  const sceneRef = useRef(null);
  
  // Handler for visibility changes
  const handleVisibilityChange = (isVisible) => {
    console.log(`Academic scene visibility changed to: ${isVisible}`);
    
    // If scene was active but is now hidden, dispose resources
    if (!isVisible && sceneActive) {
      console.log('Disposing academic scene resources');
      
      // Call the scene's dispose method directly if available
      if (AcademicSceneConfig && typeof AcademicSceneConfig.dispose === 'function') {
        AcademicSceneConfig.dispose();
      }
      
      setSceneActive(false);
    } 
    // If scene is now visible and wasn't active before
    else if (isVisible && !sceneActive) {
      console.log('Academic scene is now visible');
      setSceneActive(true);
    }
  };
  
  // Simple placeholder with matching gradient
  const fallbackBackground = (
    <div 
      style={{ 
        background: 'linear-gradient(180deg, #000000, #1a1a2e)',
        height: '100%',
        width: '100%'
      }} 
    />
  );
  
  return (
    <BackgroundOptimizer
      fallback={fallbackBackground}
      bufferPx={250} // Load a bit earlier for smoother transition
      onVisibilityChange={handleVisibilityChange}
    >
      <div ref={sceneRef}>
        <AcademicScene {...props} />
      </div>
    </BackgroundOptimizer>
  );
};

export default OptimizedAcademicScene;
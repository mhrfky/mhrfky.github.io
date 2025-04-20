// MatrixScene.jsx
import React, { useEffect, useRef, useState } from 'react';
import { 
  loadDuckImage, 
  updateAsciiMap, 
  drawMatrixFrame, 
  initializeDrops, 
  getScrollInfo 
} from './MatrixUtils';

const ExperiencesScene = ({ containerStyle = {} }) => {
  // Refs for DOM elements and animation
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const requestRef = useRef(null);
  
  // State for visibility and animation
  const [scrollState, setScrollState] = useState({
    isInView: false,
    scrollPercentage: 0,
    elementScrollProgress: 0.5,
    visiblePercentage: 0
  });
  
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    
    // Set up canvas
    const ctx = canvas.getContext('2d');
    let width = container.clientWidth;
    let height = container.clientHeight;
    
    // Update canvas dimensions
    const updateDimensions = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width;
      canvas.height = height;
      drops = initializeDrops(width);
    };
    
    // Animation variables
    let drops = initializeDrops(width);
    
    // Set initial dimensions
    updateDimensions();
    
    let img = null;
    let imageWidth = 0;
    let imageHeight = 0;
    let angle = 0;
    let asciiMap = [];
    let matrixOpacity = 0;
    let targetY = height / 2;
    
    // Load the duck image
    loadDuckImage((loadedImg, imgWidth, imgHeight) => {
      img = loadedImg;
      imageWidth = imgWidth;
      imageHeight = imgHeight;
    });
    
    // Check scroll position and update state
    const checkScrollPosition = () => {
      const info = getScrollInfo(container);
      setScrollState(info);
      
      // Fade in/out based on visibility
      if (info.visiblePercentage > 0) {
        // Smoothly fade in as element enters view, fade out as it leaves
        matrixOpacity = Math.min(1, info.visiblePercentage * 2); // Faster fade in/out
      } else {
        matrixOpacity = 0;
      }
      
      // Duck position based on scroll direction and element progress
      // Map 0-1 element progress to positions:
      // 0.0 = duck at top (just entering)
      // 0.5 = duck in center
      // 1.0 = duck at bottom (just leaving)
      
      // We'll use progress values of 0.1 to 0.9 to control duck position
      // to avoid abrupt edges
      const cappedProgress = Math.max(0.1, Math.min(0.9, info.elementScrollProgress));
      
      // Map to vertical position
      // When cappedProgress is 0.1, duck is at -10% (just above top edge)
      // When cappedProgress is 0.5, duck is at 50% (center)
      // When cappedProgress is 0.9, duck is at 110% (just below bottom edge)
      const yPosition = (cappedProgress - 0.1) / 0.8; // Normalize to 0-1
      targetY = height * yPosition;
    };
    
    // Animation function
    const animate = () => {
      if (matrixOpacity <= 0) {
        // Fully clear canvas when invisible
        ctx.clearRect(0, 0, width, height);
        requestRef.current = requestAnimationFrame(animate);
        return;
      }
      
      // Duck position with interpolation for smooth movement
      const imageX = width / 2;
      let imageY = targetY;
      
      // Add subtle horizontal movement
      const time = Date.now() / 1000;
      const bounceX = Math.sin(time * 0.3) * width * 0.03;
      
      // Update duck rotation and ASCII map
      angle = (angle - 0.5) % 360;
      
      if (img) {
        asciiMap = updateAsciiMap({
          img,
          angle,
          imageWidth,
          imageHeight,
          imageX: imageX + bounceX,
          imageY,
          width,
          height
        });
      }
      
      // Draw the matrix frame with current opacity
      drops = drawMatrixFrame({
        ctx,
        width,
        height,
        drops,
        asciiMap,
        img,
        opacity: matrixOpacity
      });
      
      // Continue animation
      requestRef.current = requestAnimationFrame(animate);
    };
    
    // Set up event listeners
    window.addEventListener('resize', updateDimensions);
    window.addEventListener('scroll', checkScrollPosition);
    
    // Initial check
    checkScrollPosition();
    
    // Start animation
    requestRef.current = requestAnimationFrame(animate);
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', updateDimensions);
      window.removeEventListener('scroll', checkScrollPosition);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);
  
  return (
    <div 
      ref={containerRef} 
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#111',
        ...containerStyle
      }}
    >
      <canvas 
        ref={canvasRef} 
        style={{
          display: 'block',
          width: '100%',
          height: '100%'
        }}
      />
      
      {/* Optional - for debugging scroll position
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        color: '#00ff44',
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: '5px',
        borderRadius: '5px',
        fontSize: '12px',
        fontFamily: 'monospace'
      }}>
        Scroll: {Math.round(scrollState.elementScrollProgress * 100)}%
      </div>
      */}
    </div>
  );
};

export default ExperiencesScene;
import React, { useRef, useState, useEffect } from 'react';

/**
 * BackgroundOptimizer - A component that efficiently manages resource-intensive backgrounds
 * by only rendering them when they're close to or within the viewport.
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - The background component to render when visible
 * @param {React.ReactNode} props.fallback - Simple placeholder to show when not visible
 * @param {number} props.bufferPx - Buffer in pixels to load the background before it's visible
 * @param {Function} props.onVisibilityChange - Optional callback when visibility changes
 */
const BackgroundOptimizer = ({ 
  children, 
  fallback, 
  bufferPx = 200,
  onVisibilityChange = null
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef(null);
  
  useEffect(() => {
    const currentRef = containerRef.current;
    if (!currentRef) return;
    
    const observerOptions = {
      root: null,
      rootMargin: `${bufferPx}px 0px`,
      threshold: 0.01
    };
    
    const handleIntersection = (entries) => {
      entries.forEach(entry => {
        const newVisibility = entry.isIntersecting;
        
        // Only trigger state update if visibility changes
        if (newVisibility !== isVisible) {
          setIsVisible(newVisibility);
          
          // Call the visibility change handler if provided
          if (onVisibilityChange && typeof onVisibilityChange === 'function') {
            onVisibilityChange(newVisibility);
          }
          
          console.log(`Background visibility changed to: ${newVisibility}`);
        }
      });
    };
    
    const observer = new IntersectionObserver(handleIntersection, observerOptions);
    observer.observe(currentRef);
    
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [bufferPx, isVisible, onVisibilityChange]);
  
  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      {isVisible ? children : (fallback || null)}
    </div>
  );
};

export default BackgroundOptimizer;
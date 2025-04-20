// OptimizedBackground.js
import React, { useRef, useState, useEffect } from 'react';

const OptimizedBackground = ({ children, fallback, bufferPx = 200 }) => {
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
        setIsVisible(entry.isIntersecting);
      });
    };
    
    const observer = new IntersectionObserver(handleIntersection, observerOptions);
    observer.observe(currentRef);
    
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [bufferPx]);
  
  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      {isVisible ? children : (fallback || null)}
    </div>
  );
};

export default OptimizedBackground;
import React, { useEffect, useRef, useState } from 'react';
import TalentsSceneConfig from './TalentsSceneConfig';

// React component for BabylonJS background
const TalentsScene = ({ 
    height = 20, 
    containerStyle = {}, 
    canvasStyle = {},
    bufferZone = 200 // Buffer zone in pixels or as string (e.g., '20%', '20vh')
}) => {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const observerRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    
    // Set up IntersectionObserver for visibility detection
    useEffect(() => {
        if (!containerRef.current) return;
        
        // Parse rootMargin from bufferZone
        let rootMargin;
        if (typeof bufferZone === 'string') {
            // Keep the string format for vh, vw, % values
            rootMargin = bufferZone;
        } else {
            rootMargin = `${bufferZone}px`;
        }
        
        // Create IntersectionObserver
        observerRef.current = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                const newIsVisible = entry.isIntersecting;
                
                if (newIsVisible && !isVisible) {
                    // Scene becomes visible - initialize
                    console.log('Talents Scene: Becoming visible - initializing scene');
                    if (canvasRef.current) {
                        TalentsSceneConfig.init(canvasRef.current, height, containerRef.current);
                    }
                    setIsVisible(true);
                } else if (!newIsVisible && isVisible) {
                    // Scene goes out of view - completely dispose
                    console.log('Talents Scene: Going out of view - disposing scene');
                    TalentsSceneConfig.dispose();
                    
                    // Force a complete clean slate
                    if (canvasRef.current) {
                        const ctx = canvasRef.current.getContext('2d');
                        if (ctx) {
                            // Clear the canvas to black
                            ctx.fillStyle = '#000000';
                            ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                        }
                    }
                    
                    setIsVisible(false);
                }
            },
            { 
                rootMargin: `${rootMargin} ${rootMargin} ${rootMargin} ${rootMargin}`,
                threshold: 0
            }
        );
        
        // Start observing
        observerRef.current.observe(containerRef.current);
        
        // Cleanup when component unmounts
        return () => {
            console.log('Talents Scene: Component unmounting - cleanup');
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
            TalentsSceneConfig.dispose();
        };
    }, [height, bufferZone]);
    
    // Handle scroll events (only when visible)
    useEffect(() => {
        if (!isVisible) return;
        
        console.log('Talents Scene: Setting up scroll handler');
        
        const handleScroll = () => {
            if (isVisible) {
                TalentsSceneConfig.handleScroll();
            }
        };
        
        window.addEventListener('scroll', handleScroll);
        
        // Call once to set initial positions
        handleScroll();
        
        return () => {
            console.log('Talents Scene: Removing scroll handler');
            window.removeEventListener('scroll', handleScroll);
        };
    }, [isVisible]);
    
    // Default container styles - can be overridden with containerStyle prop
    const defaultContainerStyle = {
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        ...containerStyle
    };
    
    // Default canvas styles - can be overridden with canvasStyle prop
    const defaultCanvasStyle = {
        width: '100%',
        height: '100%',
        display: 'block',
        ...canvasStyle
    };
    
    return (
        <div ref={containerRef} style={defaultContainerStyle} className="babylon-container">
            <canvas 
                ref={canvasRef} 
                style={defaultCanvasStyle}
                touch-action="none"
            />
        </div>
    );
};

export default TalentsScene;
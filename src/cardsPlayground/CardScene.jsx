// CardScene.jsx
import React, { useEffect, useRef, useState } from 'react';
import CardSceneConfig from './CardSceneConfig';
import PortalSceneConfig from './PortalSceneConfig';
// React component for BabylonJS background
const CardScene = ({ 
    height = 20, 
    containerStyle = {}, 
    canvasStyle = {}
}) => {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const [isInitialized, setIsInitialized] = useState(false);
    
    // Initialize scene on component mount
    useEffect(() => {
        if (canvasRef.current && containerRef.current) {
            PortalSceneConfig.init(canvasRef.current, height, containerRef.current);
            setIsInitialized(true);
        }
        
        // Cleanup when component unmounts
        return () => {
            PortalSceneConfig.dispose();
        };
    }, [height]);
    
    // Handle scroll events
    useEffect(() => {
        if (!isInitialized) return;
        
        const handleScroll = () => {
            PortalSceneConfig.handleScroll();
        };
        
        window.addEventListener('scroll', handleScroll);
        
        // Call once to set initial positions
        handleScroll();
        
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, [isInitialized]);
    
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

export default CardScene;
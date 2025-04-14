// cardLayoutConfig.js - Configuration for fixed card positions and rotations

export const cardLayoutConfig = {
    // Global scaling factor for position adjustments (will be multiplied by viewport scale)
    baseScale: 1.0,
    
    // Configuration for big "anchor" cards at start and end
    anchorCards: {
      start: {
        position: { x: 2, y: 2, z: 2 },          // Centered at top
        rotation: { x: 0, y: 0, z: 0 },           // No rotation - facing forward
        rotationSpeed: { x: 0, y: 0.001, z: 0 },  // Very slow Y-axis rotation only
        scale: 1.5                                // 50% larger than regular cards
      },
      end: {
        position: { x: 0, y: -40, z: 0 },         // Centered at bottom
        rotation: { x: 0, y: 0, z: 0 },           // No rotation - facing forward
        rotationSpeed: { x: 0, y: 0.001, z: 0 },  // Very slow Y-axis rotation only
        scale: 1.5                                // 50% larger than regular cards
      }
    },
    
    // Cards positions along the path (alternating left/right)
    pathPositions: [
      // Define positions as percentages of viewport for scaling
      // Pattern: top to bottom, alternating left/right sides
      
      // First pair (near top)
      {
        position: { x: -15, y: 30, z: -2 },              // Left side
        rotation: { x: 0.1, y: -0.2, z: 0.05 },          // Slightly tilted
        rotationSpeed: { x: 0.0005, y: 0.001, z: 0.0003 },
        scale: 1.0
      },
      {
        position: { x: 15, y: 25, z: -3 },               // Right side
        rotation: { x: -0.1, y: 0.3, z: -0.05 },
        rotationSpeed: { x: 0.0003, y: 0.0008, z: 0.0002 },
        scale: 1.0
      },
      
      // Second pair
      {
        position: { x: -18, y: 15, z: -4 },              // Left side
        rotation: { x: 0.15, y: -0.25, z: 0.1 },
        rotationSpeed: { x: 0.0004, y: 0.0009, z: 0.0004 },
        scale: 1.0
      },
      {
        position: { x: 18, y: 10, z: -2 },               // Right side
        rotation: { x: -0.05, y: 0.15, z: -0.1 },
        rotationSpeed: { x: 0.0006, y: 0.0007, z: 0.0005 },
        scale: 1.0
      },
      
      // Middle pair
      {
        position: { x: -16, y: 0, z: -3 },               // Left side
        rotation: { x: 0.05, y: -0.3, z: 0.05 },
        rotationSpeed: { x: 0.0008, y: 0.0006, z: 0.0004 },
        scale: 1.0
      },
      {
        position: { x: 16, y: -5, z: -5 },               // Right side
        rotation: { x: -0.1, y: 0.2, z: -0.05 },
        rotationSpeed: { x: 0.0004, y: 0.001, z: 0.0003 },
        scale: 1.0
      },
      
      // Fourth pair
      {
        position: { x: -18, y: -15, z: -2 },             // Left side
        rotation: { x: 0.1, y: -0.15, z: 0.1 },
        rotationSpeed: { x: 0.0005, y: 0.0008, z: 0.0002 },
        scale: 1.0
      },
      {
        position: { x: 18, y: -20, z: -4 },              // Right side
        rotation: { x: -0.15, y: 0.25, z: -0.05 },
        rotationSpeed: { x: 0.0007, y: 0.0006, z: 0.0004 },
        scale: 1.0
      },
      
      // Bottom pair (near end)
      {
        position: { x: -15, y: -30, z: -3 },             // Left side
        rotation: { x: 0.05, y: -0.1, z: 0.05 },
        rotationSpeed: { x: 0.0004, y: 0.0009, z: 0.0003 },
        scale: 1.0
      },
      {
        position: { x: 15, y: -35, z: -2 },              // Right side
        rotation: { x: -0.1, y: 0.15, z: -0.1 },
        rotationSpeed: { x: 0.0006, y: 0.0007, z: 0.0005 },
        scale: 1.0
      }
    ],
    
    // Define card distribution by suits (for organization)
    suitPositions: {
      // For top big card and first row, use hearts
      heart: [0, 1, 2],
      
      // For middle rows, use spades and diamonds
      spade: [3, 4, 5, 6],
      diamond: [7, 8, 9],
      
      // For bottom rows and last big card, use clubs
      club: [10, 11]
    },
    
    // Camera boundaries
    camera: {
      start: { y: 45 },  // Start position (top)
      end: { y: -45 },   // End position (bottom)
      z: 25,             // Camera z distance
      lookAtOffset: -5   // Y offset for lookAt point
    }
  };
  
  // Helper function to get card configuration by index
  export const getCardConfigByIndex = (index, totalCards) => {
    const config = cardLayoutConfig;
    
    // Special case: first card is the start anchor
    if (index === 0) {
      return config.anchorCards.start;
    }
    
    // Special case: last card is the end anchor
    if (index === totalCards - 1) {
      return config.anchorCards.end;
    }
    
    // For the remaining cards, distribute along the path positions
    // Adjust index to account for anchor cards
    const adjustedIndex = index - 1;
    const pathIndex = adjustedIndex % config.pathPositions.length;
    
    return config.pathPositions[pathIndex];
  };
  
  // Helper to determine if a card should be a "special" (big) card based on its data
  export const isSpecialCard = (card, index, totalCards) => {
    // Check if it's the first or last card
    if (index === 0 || index === totalCards - 1) {
      return true;
    }
    
    // Or check based on card properties (for example, aces could be special)
    return card.number === 'A';
  };
  
  // Helper to get special textures for "special" (big) cards
  export const getSpecialTexture = (card) => {
    // Here you could define logic to select special images for important cards
    const specialTextureMap = {
      'python': 'special-python.png',
      'javascript': 'special-javascript.png',
      'cpp': 'special-cpp.png',
      'docker': 'special-docker.png'
    };
    
    return specialTextureMap[card.id] || null;
  };
// CardsManager.js
import * as BABYLON from 'babylonjs';
import { SUITS, techCards } from './cardsData';

class CardsManager {
    constructor(scene) {
        this.scene = scene;
        this.cards = [];
        this.rotationSpeeds = [];
        this.initialRotationSpeeds = [];
        this.cardsCount = techCards.length; // Use the actual number of cards from data
        this.cylinderRadius = 2; // Radius of empty cylinder in the center
        this.ellipticCylinderRadiusX = 6; // Elliptic cylinder X radius
        this.ellipticCylinderRadiusZ = 4; // Elliptic cylinder Z radius
        
        // Create textures once for reuse
        this.cardBackTexture = null;
        this.createCardTextures();
    }
    
    // Create reusable textures
    createCardTextures() {
        // Create card back texture once for all cards
        this.cardBackTexture = new BABYLON.DynamicTexture("cardBackTexture", 512, this.scene, true);
        const backCtx = this.cardBackTexture.getContext();
        
        // Draw card back pattern (blue pattern with white border)
        backCtx.fillStyle = "white";
        backCtx.fillRect(0, 0, 512, 512);
        
        backCtx.fillStyle = "#1E56A0"; // Dark blue
        backCtx.fillRect(20, 20, 472, 472);
        
        // Add pattern to back
        backCtx.fillStyle = "#D6E4F0"; // Light blue
        for (let y = 40; y < 472; y += 30) {
            for (let x = 40; x < 472; x += 30) {
                backCtx.beginPath();
                backCtx.arc(x, y, 10, 0, Math.PI * 2);
                backCtx.fill();
            }
        }
        
        this.cardBackTexture.update();
    }
    
    // Create a unique texture for each card
    createCardFaceTexture(cardData) {
        const { suit, value, skill } = cardData;
        
        // Create a dynamic texture for the card face
        const cardTexture = new BABYLON.DynamicTexture("cardFaceTexture_" + value + suit, 512, this.scene, true);
        const ctx = cardTexture.getContext();
        
        // Draw card background (white)
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, 512, 512);
        
        // Set suit color
        const isRed = suit === SUITS.HEARTS || suit === SUITS.DIAMONDS;
        const suitColor = isRed ? "#D12C2C" : "#202020";
        ctx.fillStyle = suitColor;
        
        // Draw suit and value in corners
        ctx.font = "bold 70px Arial";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(value, 30, 30);  // Top left
        ctx.fillText(suit, 30, 100);  // Top left
        
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText(value, 482, 412); // Bottom right
        ctx.fillText(suit, 482, 482); // Bottom right
        
        // Draw skill name in center
        ctx.fillStyle = "#000";
        ctx.font = "bold 40px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(skill, 256, 240);
        
        // Draw a decorative line
        ctx.strokeStyle = suitColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(100, 300);
        ctx.lineTo(412, 300);
        ctx.stroke();
        
        // Draw larger suit in center
        ctx.font = "120px Arial";
        ctx.fillStyle = suitColor;
        ctx.fillText(suit, 256, 360);
        
        cardTexture.update();
        return cardTexture;
    }

    // Generate cards in an elliptic cylinder distribution throughout the full height
    generateCards(height) {
        console.log("Generating cards for height:", height);
        
        // Clear existing cards if any
        this.clearCards();
        
        // Use actual card count from the data
        const actualCardsCount = Math.min(this.cardsCount, techCards.length);
        
        for (let i = 0; i < actualCardsCount; i++) {
            // Get card data
            const cardData = techCards[i];
            
            // Instead of using a Box with multimaterial, create two planes for front/back
            
            // Create the main card container
            const cardContainer = new BABYLON.TransformNode("cardContainer" + i, this.scene);
            
            // 1. Create front side plane
            const frontCard = BABYLON.MeshBuilder.CreatePlane(
                "frontCard" + i, 
                { width: 2.5, height: 3.5 }, 
                this.scene
            );
            frontCard.parent = cardContainer;
            
            // Create front material
            const frontMaterial = new BABYLON.StandardMaterial("frontMaterial" + i, this.scene);
            frontMaterial.diffuseTexture = this.createCardFaceTexture(cardData);
            frontMaterial.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
            frontMaterial.backFaceCulling = true;
            frontCard.material = frontMaterial;
            
            // 2. Create back side plane (flipped)
            const backCard = BABYLON.MeshBuilder.CreatePlane(
                "backCard" + i, 
                { width: 2.5, height: 3.5 }, 
                this.scene
            );
            backCard.parent = cardContainer;
            backCard.position.z = -0.01; // Slightly offset to avoid z-fighting
            backCard.rotation.y = Math.PI; // Rotate 180 degrees to face backward
            
            // Create back material
            const backMaterial = new BABYLON.StandardMaterial("backMaterial" + i, this.scene);
            backMaterial.diffuseTexture = this.cardBackTexture;
            backMaterial.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
            backMaterial.backFaceCulling = true;
            backCard.material = backMaterial;
            
            // Use the container as our main card object for positioning and rotation
            const card = cardContainer;
            
            // Position the card in an elliptic cylinder with empty center
            let validPosition = false;
            let posX, posY, posZ;
            
            while (!validPosition) {
                // Generate random angle and radius for elliptic distribution
                const angle = Math.random() * Math.PI * 2;
                const radiusMultiplier = Math.random() * 0.7 + 0.3; // Between 0.3 and 1.0
                
                // Calculate X and Z based on elliptic distribution
                posX = Math.cos(angle) * this.ellipticCylinderRadiusX * radiusMultiplier;
                posZ = Math.sin(angle) * this.ellipticCylinderRadiusZ * radiusMultiplier;
                
                // Calculate distance from center
                const distFromCenter = Math.sqrt(posX * posX + posZ * posZ);
                
                // Only place if outside the center cylinder radius
                if (distFromCenter > this.cylinderRadius) {
                    validPosition = true;
                    
                    // Only use half of the cylinder (for camera viewing)
                    if (posZ < 0) {
                        posZ = Math.abs(posZ); // Reflect negative Z values
                    }
                }
            }
            
            // Group related cards by distributing them into similar Y positions
            // Get the index of the card within its category
            let categoryIndex = 0;
            let cardIndex = i;
            
            // Determine the category and index
            if (cardData.suit === SUITS.SPADES) {
                if (i < 13) {
                    categoryIndex = 0; // Frontend
                } else {
                    categoryIndex = 1; // GameDev
                    cardIndex -= 13;
                }
            } else if (cardData.suit === SUITS.HEARTS) {
                if (i < (13 + 4 + 13)) {
                    categoryIndex = 2; // Backend
                    cardIndex -= (13 + 4);
                } else {
                    categoryIndex = 3; // Async
                    cardIndex -= (13 + 4 + 13);
                }
            } else if (cardData.suit === SUITS.DIAMONDS) {
                if (i < (13 + 4 + 13 + 3 + 13)) {
                    categoryIndex = 4; // ML
                    cardIndex -= (13 + 4 + 13 + 3);
                } else {
                    categoryIndex = 5; // DataViz
                    cardIndex -= (13 + 4 + 13 + 3 + 13);
                }
            } else {
                categoryIndex = 6; // DevOps
                cardIndex -= (13 + 4 + 13 + 3 + 13 + 2);
            }
            
            // Calculate section height
            const sectionHeight = height / 7; // 7 sections
            const sectionStart = categoryIndex * sectionHeight;
            
            // Position Y within the section
            // Add some randomness but keep related cards close
            posY = -1 - (sectionStart + (cardIndex / 15) * sectionHeight + Math.random() * 0.5);
            
            // Set card position
            card.position = new BABYLON.Vector3(posX, posY, posZ);
            
            // Apply slight initial rotation so cards are visible to camera
            // Face up with slight variations
            card.rotation = new BABYLON.Vector3(
                Math.random() * 0.2 - 0.1, // Small random X rotation
                Math.random() * Math.PI * 2, // Random Y rotation (facing)
                Math.random() * 0.2 - 0.1  // Small random Z rotation
            );
            
            // Set random rotation speeds between -0.002 and 0.002 radians per frame
            const rotationSpeed = {
                x: (Math.random() * 0.004 - 0.002),
                y: (Math.random() * 0.004 - 0.002),
                z: (Math.random() * 0.004 - 0.002)
            };
            
            this.rotationSpeeds.push({...rotationSpeed});
            this.initialRotationSpeeds.push({...rotationSpeed}); // Store initial speeds
            
            // Add card to cards array
            this.cards.push(cardContainer);
        }
    }
    
    // Update card rotations
    updateCards() {
        for (let i = 0; i < this.cards.length; i++) {
            const card = this.cards[i];
            const speed = this.rotationSpeeds[i];
            
            // Apply rotation speeds
            card.rotation.x += speed.x;
            card.rotation.y += speed.y;
            card.rotation.z += speed.z;
        }
    }
    
    // Adjust card rotation speeds based on scroll velocity
    adjustRotationSpeeds(scrollVelocity) {
        if (scrollVelocity <= 0.5) return;
        
        // Calculate speed multiplier based on scroll velocity
        const speedMultiplier = Math.min(5, 1 + scrollVelocity * 0.05); // Cap at 5x speed
        
        // Apply speed multiplier to all cards with decay
        for (let i = 0; i < this.cards.length; i++) {
            const initialSpeed = this.initialRotationSpeeds[i];
            
            // Calculate new speeds with multiplier
            this.rotationSpeeds[i] = {
                x: initialSpeed.x * speedMultiplier,
                y: initialSpeed.y * speedMultiplier,
                z: initialSpeed.z * speedMultiplier
            };
            
            // Apply decay to speed multiplier
            setTimeout(() => {
                // Gradually return to initial speeds
                this.rotationSpeeds[i] = {
                    x: initialSpeed.x * Math.max(1, speedMultiplier * 0.8),
                    y: initialSpeed.y * Math.max(1, speedMultiplier * 0.8),
                    z: initialSpeed.z * Math.max(1, speedMultiplier * 0.8)
                };
            }, 100);
            
            setTimeout(() => {
                // Fully return to initial speeds
                this.rotationSpeeds[i] = {
                    x: initialSpeed.x,
                    y: initialSpeed.y,
                    z: initialSpeed.z
                };
            }, 500);
        }
    }
    
    // Clear all cards
    clearCards() {
        for (const card of this.cards) {
            card.dispose();
        }
        this.cards = [];
        this.rotationSpeeds = [];
        this.initialRotationSpeeds = [];
    }
    
    // Set the number of cards to generate (max is the total number in techCards)
    setCardsCount(count) {
        this.cardsCount = Math.min(count, techCards.length);
    }
    
    // Set the cylinder parameters
    setCylinderParameters(centerRadius, ellipticX, ellipticZ) {
        this.cylinderRadius = centerRadius;
        this.ellipticCylinderRadiusX = ellipticX;
        this.ellipticCylinderRadiusZ = ellipticZ;
    }
    
    // Dispose of all resources
    dispose() {
        this.clearCards();
        if (this.cardBackTexture) {
            this.cardBackTexture.dispose();
        }
    }
}

export default CardsManager;
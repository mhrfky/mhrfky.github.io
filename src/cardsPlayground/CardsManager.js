// CardsManager.js
import * as BABYLON from 'babylonjs';
import { SUITS, techCards } from './cardsData';

class CardsManager {
    constructor(scene) {
        this.scene = scene;
        this.cards = [];
        this.rotationSpeeds = [];
        this.initialRotationSpeeds = [];
        this.originalRotations = []; // Store original rotation values
        this.cardsCount = techCards.length; // Use the actual number of cards from data
        this.cylinderRadius = 2; // Radius of empty cylinder in the center
        this.ellipticCylinderRadiusX = 7; // Increased elliptic cylinder X radius
        this.ellipticCylinderRadiusZ = 5; // Increased elliptic cylinder Z radius
        
        // Camera-facing parameters
        this.yThreshold = 3; // Threshold for Y-distance to camera target point
        this.camera = null; // Will be set externally
        this.faceTransitionSpeed = 0.05; // Lerp speed for rotation transition
        
        // Card unique rotation parameters
        this.uniqueRotationFactor = 0.4; // Increased to preserve more uniqueness
        
        // Minimum distance between cards in the same category
        this.minXDistance = 1.5; // Minimum horizontal distance between cards in the same category
        this.minYDistance = 2.5; // Minimum vertical distance between cards in the same category
        
        // Storage for card positions by category (for distance checking)
        this.categoryPositions = {};
        
        // Create textures once for reuse
        this.cardBackTexture = null;
        this.createCardTextures();
    }
    
    // Set the camera reference
    setCamera(camera) {
        this.camera = camera;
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

    // Check if a position is too close to existing cards in the same category
    isTooCloseToExistingCards(posX, posY, posZ, categoryIndex) {
        // If no cards in this category yet, it's not too close
        if (!this.categoryPositions[categoryIndex] || this.categoryPositions[categoryIndex].length === 0) {
            return false;
        }
        
        // Check distance against all cards in this category
        for (const position of this.categoryPositions[categoryIndex]) {
            const xDist = Math.abs(posX - position.x);
            const yDist = Math.abs(posY - position.y);
            
            // If both X and Y are too close, it's too close
            if (xDist < this.minXDistance && yDist < this.minYDistance) {
                return true;
            }
        }
        
        return false;
    }
    
    // Get category index for a card
    getCategoryIndex(cardData, i) {
        if (cardData.suit === SUITS.SPADES) {
            if (i < 13) {
                return 0; // Frontend
            } else {
                return 1; // GameDev
            }
        } else if (cardData.suit === SUITS.HEARTS) {
            if (i < (13 + 4 + 13)) {
                return 2; // Backend
            } else {
                return 3; // Async
            }
        } else if (cardData.suit === SUITS.DIAMONDS) {
            if (i < (13 + 4 + 13 + 3 + 13)) {
                return 4; // ML
            } else {
                return 5; // DataViz
            }
        } else {
            return 6; // DevOps
        }
    }

    // Generate cards in an elliptic cylinder distribution throughout the full height
    generateCards(height) {
        console.log("Generating cards for height:", height);
        
        // Clear existing cards if any
        this.clearCards();
        
        // Initialize category positions storage
        this.categoryPositions = {0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: []};
        
        // Use actual card count from the data
        const actualCardsCount = Math.min(this.cardsCount, techCards.length);
        
        for (let i = 0; i < actualCardsCount; i++) {
            // Get card data
            const cardData = techCards[i];
            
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
            
            // Determine the card's category
            let categoryIndex = this.getCategoryIndex(cardData, i);
            let cardIndex = i;
            
            // Adjust cardIndex to be relative to the category
            if (categoryIndex === 1) cardIndex -= 13;
            else if (categoryIndex === 2) cardIndex -= (13 + 4);
            else if (categoryIndex === 3) cardIndex -= (13 + 4 + 13);
            else if (categoryIndex === 4) cardIndex -= (13 + 4 + 13 + 3);
            else if (categoryIndex === 5) cardIndex -= (13 + 4 + 13 + 3 + 13);
            else if (categoryIndex === 6) cardIndex -= (13 + 4 + 13 + 3 + 13 + 2);
            
            // Calculate section height
            const sectionHeight = height / 7; // 7 sections
            const sectionStart = categoryIndex * sectionHeight;
            
            // Find a valid position that's not too close to other cards in same category
            let posX, posY, posZ;
            let validPosition = false;
            let attempts = 0;
            const maxAttempts = 50; // Prevent infinite loops
            
            while (!validPosition && attempts < maxAttempts) {
                attempts++;
                
                // Generate random angle and radius for elliptic distribution
                const angle = Math.random() * Math.PI * 2;
                
                // Use a smaller range for radius multiplier to ensure better distribution
                // This spreads cards more toward the edges, avoiding central clumping
                const radiusMultiplier = Math.random() * 0.5 + 0.5; // Between 0.5 and 1.0
                
                // Calculate X and Z based on elliptic distribution
                posX = Math.cos(angle) * this.ellipticCylinderRadiusX * radiusMultiplier;
                posZ = Math.sin(angle) * this.ellipticCylinderRadiusZ * radiusMultiplier;
                
                // Calculate distance from center
                const distFromCenter = Math.sqrt(posX * posX + posZ * posZ);
                
                // Only place if outside the center cylinder radius
                if (distFromCenter > this.cylinderRadius) {
                    // Only use half of the cylinder (for camera viewing)
                    if (posZ < 0) {
                        posZ = Math.abs(posZ); // Reflect negative Z values
                    }
                    
                    // Calculate position Y with deliberate zigzag pattern
                    // Base Y position within section
                    const baseY = -1 - (sectionStart + (cardIndex / 15) * sectionHeight);
                    
                    // Add zigzag variation based on X position
                    // This creates a more deliberate staggering effect
                    const zigzagOffset = (Math.abs(posX) % 2) * 0.8;
                    
                    // Add slight randomness for natural look
                    const randomOffset = Math.random() * 0.3;
                    
                    // Combine for final Y position
                    posY = baseY - zigzagOffset - randomOffset;
                    
                    // Check if this position is too close to existing cards in same category
                    if (!this.isTooCloseToExistingCards(posX, posY, posZ, categoryIndex)) {
                        validPosition = true;
                    }
                }
            }
            
            // If we couldn't find a good position after max attempts, use the last one anyway
            if (!validPosition) {
                console.warn(`Couldn't find optimal position for card ${i} after ${maxAttempts} attempts`);
            }
            
            // Store the position in the category positions array for future checks
            this.categoryPositions[categoryIndex].push(new BABYLON.Vector3(posX, posY, posZ));
            
            // Set card position
            card.position = new BABYLON.Vector3(posX, posY, posZ);
            
            // Apply slight initial rotation so cards are visible to camera
            // Face up with slight variations
            card.rotation = new BABYLON.Vector3(
                Math.random() * 0.2 - 0.1, // Small random X rotation
                Math.random() * Math.PI * 2, // Random Y rotation (facing)
                Math.random() * 0.2 - 0.1  // Small random Z rotation
            );
            
            // Store original rotation as a new Vector3 to avoid reference issues
            this.originalRotations.push(new BABYLON.Vector3(
                card.rotation.x,
                card.rotation.y,
                card.rotation.z
            ));
            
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
    
    // Calculate the quaternion needed to face the camera while preserving uniqueness
    calculateFacingRotation(cardPosition, cardIndex) {
        if (!this.camera) return null;
        
        // Get camera position
        const cameraPosition = this.camera.position.clone();
        
        // Calculate the direction vector from card to camera
        const directionToCamera = cameraPosition.subtract(cardPosition).normalize();
        
        // Create quaternion to face the camera directly
        const targetRotation = BABYLON.Quaternion.FromLookDirectionLH(
            directionToCamera,
            BABYLON.Vector3.Up()
        );
        
        // Store rotation speed for this card (if not already set)
        if (!this.rotationSpeeds) {
            this.rotationSpeeds = [];
        }
        
        if (!this.rotationSpeeds[cardIndex]) {
            // Initialize rotation speed vector if it doesn't exist
            this.rotationSpeeds[cardIndex] = new BABYLON.Vector3(0, 0, 0);
        }
        
        return targetRotation;
    }
    
    // Check if a card is within the threshold to face the camera
    isWithinCameraFacingThreshold(cardPosition) {
        if (!this.camera) return false;
        
        // Get the camera target position (center point the camera is looking at)
        // This is typically the center of the scene or where the offset is calculated from
        const cameraTarget = this.camera.target || new BABYLON.Vector3(0, 0, 0);
        
        // Check if the card's Y position is within threshold of the camera target's Y
        return Math.abs(cardPosition.y - cameraTarget.y) < this.yThreshold;
    }
    
    // Update card rotations
    updateCards() {
        if (!this.camera) return;
        
        for (let i = 0; i < this.cards.length; i++) {
            const card = this.cards[i];
            const speed = this.rotationSpeeds[i];
            
            // Check if card should face the camera
            if (this.isWithinCameraFacingThreshold(card.position)) {
                // Calculate the quaternion to face the camera while preserving uniqueness
                const targetQuaternion = this.calculateFacingRotation(card.position, i);
                
                if (targetQuaternion) {
                    // Get the current rotation as quaternion
                    const currentQuaternion = BABYLON.Quaternion.RotationYawPitchRoll(
                        card.rotation.y,
                        card.rotation.x,
                        card.rotation.z
                    );
                    
                    // Interpolate between current rotation and target
                    const resultQuaternion = BABYLON.Quaternion.Slerp(
                        currentQuaternion,
                        targetQuaternion,
                        this.faceTransitionSpeed
                    );
                    
                    // Extract Euler angles from the result quaternion
                    const resultEuler = resultQuaternion.toEulerAngles();
                    
                    // Apply the result to the card's rotation
                    card.rotation.x = resultEuler.x;
                    card.rotation.y = resultEuler.y;
                    card.rotation.z = resultEuler.z;
                }
            } else {
                // Regular rotation for cards outside threshold
                card.rotation.x += speed.x;
                card.rotation.y += speed.y;
                card.rotation.z += speed.z;
            }
        }
    }
    
    // Set the threshold for camera-facing behavior
    setFacingThreshold(threshold) {
        this.yThreshold = threshold;
    }
    
    // Set the lerp speed for rotation transition
    setFacingTransitionSpeed(speed) {
        this.faceTransitionSpeed = speed;
    }
    
    // Set how much of each card's original rotation character to preserve
    setUniqueRotationFactor(factor) {
        // Clamp between 0 and 1
        this.uniqueRotationFactor = Math.max(0, Math.min(1, factor));
    }
    
    // Set minimum distances between cards
    setMinimumDistances(xDistance, yDistance) {
        this.minXDistance = xDistance;
        this.minYDistance = yDistance;
    }
    
    // Clear all cards
    clearCards() {
        for (const card of this.cards) {
            card.dispose();
        }
        this.cards = [];
        this.rotationSpeeds = [];
        this.initialRotationSpeeds = [];
        this.originalRotations = [];
        this.categoryPositions = {};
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
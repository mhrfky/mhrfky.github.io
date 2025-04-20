// CardSceneConfig.js
import * as BABYLON from 'babylonjs';
import CardsManager from './CardsManager';
import CameraManager from '../utils/CameraManager';
import PortalObject from '../utils/PortalObject';
import "babylonjs-loaders";
// Card Scene configuration object
const TalentsSceneConfig = {
    // Scene properties
    canvas: null,
    engine: null,
    scene: null,
    camera: null,
    character: null,
    cardsManager: null,
    cameraManager: null,
    containerTop: 0, // Top position of the container relative to document
    containerHeight: 0, // Height of the container
    sceneHeight: 0, // Height parameter for scene scaling
    targetFPS: 24, // Target frames per second
    lastFrameTime: 0, // For FPS limiting
    
    // Initialize the scene with a canvas and height parameter
    init: function(canvas, height, containerElement) {
        if (!canvas) return;
        
        // Get container dimensions and position
        if (containerElement) {
            // Get the parent element (which is the full-height container)
            const containerRect = containerElement.getBoundingClientRect();
            this.containerTop = containerRect.top + window.scrollY;
            
            // Get parent element (the overall section with 300vh height)
            const parentElement = containerElement.parentElement && 
                                 containerElement.parentElement.parentElement; // Go up two levels to get the main container
            
            if (parentElement && parentElement.id === "babylon-section") {
                // Use the full section height (300vh)
                this.containerHeight = parentElement.scrollHeight || parentElement.offsetHeight;
                console.log("Using parent section height:", this.containerHeight);
            } else {
                // Fallback to container element height
                this.containerHeight = containerElement.scrollHeight || containerRect.height;
                console.log("Using container height:", this.containerHeight);
            }
            
            // Match scene height to the container height
            this.sceneHeight = this.containerHeight / 30; // Scale factor to convert pixels to scene units
        } else {
            // Fallback to provided height if no container
            this.sceneHeight = height;
        }
        
        console.log("Container Top:", this.containerTop, "Container Height:", this.containerHeight, "Scene Height:", this.sceneHeight);
        
        // Create canvas and engine with alpha enabled
        this.canvas = canvas;
        this.engine = new BABYLON.Engine(this.canvas, true, {
            preserveDrawingBuffer: true,
            stencil: true,
            alpha: true // Enable alpha channel for transparency
        });
        
        // Create the scene
        this.scene = new BABYLON.Scene(this.engine);
        
        // Set to transparent background - use full transparency
        this.scene.clearColor = new BABYLON.Color4(0, 0, 0, 0);
        
        // Initialize camera manager
        this.cameraManager = new CameraManager(this.scene);
        this.camera = this.cameraManager.initialize();
        
        // Add lights
        const directionalLight = new BABYLON.DirectionalLight("directionalLight", new BABYLON.Vector3(0, -1, 1), this.scene);
        directionalLight.intensity = 0.5;
        
        // Create the ceiling plane at y=0
        this.createCeilingPlane();
        // Create the portal at the ceiling plane
        this.createPortal();
        
        // Create the floor plane at y=-this.sceneHeight
        this.createFloorPlane();
        // Create the portal at the floor plane
        this.createBottomPortal();
        
        // Create the ball (sphere)
        this.createCharacter();
        
        // Set camera target to follow the ball with thresholds
        this.cameraManager.setTarget(this.character);
        
        // Set the camera thresholds - camera will follow ball between these Y positions
        // The values can be adjusted as needed
        const cameraEnterThreshold = -3; // Camera starts following when ball is 2 units down
        const cameraExitThreshold = -this.sceneHeight + 2; // Camera stops following 2 units from bottom
        this.cameraManager.setThresholds(cameraEnterThreshold, cameraExitThreshold);
        
        // Initialize cards manager
        this.cardsManager = new CardsManager(this.scene);
        
        // Set the camera reference for cards manager
        this.cardsManager.setCamera(this.camera);
        
        // Generate cards distributed throughout the entire scene height
        this.cardsManager.generateCards(this.sceneHeight);
        
        // Run the render loop with frame rate limiting to 24 FPS
        this.lastFrameTime = performance.now();
        this.engine.runRenderLoop(() => {
            const currentTime = performance.now();
            const deltaTime = currentTime - this.lastFrameTime;
            
            // Limit to target FPS (approximately 41.67ms between frames for 24fps)
            const frameInterval = 1000 / this.targetFPS;
            
            if (deltaTime >= frameInterval) {
                // Update camera (will follow ball within thresholds)
                this.cameraManager.update();
                
                // Update cards
                this.cardsManager.updateCards();
                
                // Render scene
                this.scene.render();
                
                // Update last frame time, accounting for any extra time spent
                // This helps maintain precise timing over longer periods
                this.lastFrameTime = currentTime - (deltaTime % frameInterval);
            }
        });
        
        // Handle browser resize
        const handleResize = () => {
            this.engine.resize();
            
            // Re-measure container dimensions on resize
            if (containerElement) {
                const containerRect = containerElement.getBoundingClientRect();
                this.containerTop = containerRect.top + window.scrollY;
                
                // Get parent element height again
                const parentElement = containerElement.parentElement && 
                                     containerElement.parentElement.parentElement;
                
                if (parentElement && parentElement.id === "babylon-section") {
                    this.containerHeight = parentElement.scrollHeight || parentElement.offsetHeight;
                } else {
                    this.containerHeight = containerElement.scrollHeight || containerRect.height;
                }
                
                // Update scene height if container resizes
                this.sceneHeight = this.containerHeight / 30;
                
                // Update camera thresholds
                const cameraEnterThreshold = -2;
                const cameraExitThreshold = -this.sceneHeight + 2;
                this.cameraManager.setThresholds(cameraEnterThreshold, cameraExitThreshold);
                
                // Update floor plane position
                if (this.floorPlane) {
                    this.floorPlane.position.y = -this.sceneHeight;
                }
                
                // Update bottom portal position
                if (this.bottomPortal) {
                    this.bottomPortal.mesh.position.y = -this.sceneHeight;
                }
            }
        };
        
        window.addEventListener("resize", handleResize);
        
        // Store the resize handler for cleanup
        this._resizeHandler = handleResize;
    },
    // Create a portal at the ceiling position
    createPortal: function() {
        // Create the portal object
        const portal = new PortalObject(this.scene, {
            position: { x: 0, y: 0, z: 0 }, // At the ceiling level
            rotation: { x: -Math.PI / 2, y: 0, z: 0 } // Horizontal orientation
        });
        
        // Initialize the portal
        portal.init();
        
        // Cut a hole in the ceiling plane for the portal
        // Create a hollow cylinder to subtract from the ceiling
        const cutout = BABYLON.MeshBuilder.CreateCylinder("portalCutout", {
            height: 0.2,
            diameter: 3.0, // Slightly larger than portal diameter
            tessellation: 64
        }, this.scene);
        
        // Position the cutout at the same position as the portal
        cutout.position.y = 0;
        
        // Use CSG to subtract the cutout from the ceiling
        if (this.ceilingPlane) {
            // Create CSG objects
            const ceilingCSG = BABYLON.CSG.FromMesh(this.ceilingPlane);
            const cutoutCSG = BABYLON.CSG.FromMesh(cutout);
            
            // Subtract cutout from ceiling
            const resultCSG = ceilingCSG.subtract(cutoutCSG);
            
            // Convert back to mesh
            const newCeiling = resultCSG.toMesh("newCeiling", this.ceilingPlane.material, this.scene);
            
            // Replace old ceiling
            this.ceilingPlane.dispose();
            this.ceilingPlane = newCeiling;
            
            // Clean up cutout
            cutout.dispose();
        }
        
        // Store reference to the portal
        this.portal = portal;
    },
    // Create the bottom portal at the floor level
    createBottomPortal: function() {
        // Create the portal object at the floor level
        const bottomPortal = new PortalObject(this.scene, {
            position: { x: 0, y: -this.sceneHeight, z: 0 }, // At the floor level
            rotation: { x: Math.PI / 2, y: 0, z: 0 } // Horizontal orientation, facing up
        });
        
        // Initialize the portal
        bottomPortal.init();
        
        // Cut a hole in the floor plane for the portal
        // Create a hollow cylinder to subtract from the floor
        const cutout = BABYLON.MeshBuilder.CreateCylinder("bottomPortalCutout", {
            height: 0.2,
            diameter: 3.0, // Slightly larger than portal diameter
            tessellation: 64
        }, this.scene);
        
        // Position the cutout at the same position as the portal
        cutout.position.y = -this.sceneHeight;
        
        // Use CSG to subtract the cutout from the floor
        if (this.floorPlane) {
            // Create CSG objects
            const floorCSG = BABYLON.CSG.FromMesh(this.floorPlane);
            const cutoutCSG = BABYLON.CSG.FromMesh(cutout);
            
            // Subtract cutout from floor
            const resultCSG = floorCSG.subtract(cutoutCSG);
            
            // Convert back to mesh
            const newFloor = resultCSG.toMesh("newFloor", this.floorPlane.material, this.scene);
            
            // Replace old floor
            this.floorPlane.dispose();
            this.floorPlane = newFloor;
            
            // Clean up cutout
            cutout.dispose();
        }
        
        // Store reference to the bottom portal
        this.bottomPortal = bottomPortal;
    },
    // This will create a ceiling plane at y=0
    createCeilingPlane: function() {
        // Create a large horizontal plane to act as a ceiling
        // Use a box instead of a plane for better occlusion
        const ceilingPlane = BABYLON.MeshBuilder.CreateBox("ceilingPlane", {
            width: 100,    // Width (x-axis)
            height: 0.1,   // Thickness (y-axis)
            depth: 100     // Depth (z-axis)
        }, this.scene);
        
        // Position it at y=0 (top of the visible scene)
        ceilingPlane.position.y = 0;
        
        // Create a material for the ceiling
        const ceilingMaterial = new BABYLON.StandardMaterial("ceilingMaterial", this.scene);
        
        // Make it match your scene background color or make it transparent
        // Using a very dark color with some transparency to create a subtle effect
        ceilingMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        ceilingMaterial.alpha = 0.8; // Slightly transparent
        
        // Ensure the material is not affected by lights in a way that makes it see-through
        ceilingMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
        ceilingMaterial.emissiveColor = new BABYLON.Color3(0, 0, 0);
        
        // Make sure backfaces are rendered too
        ceilingMaterial.backFaceCulling = false;
        
        // Apply the material
        ceilingPlane.material = ceilingMaterial;
        
        // Ensure the ceiling has the proper properties to block view
        ceilingPlane.isPickable = true;
        ceilingPlane.checkCollisions = true;
        
        // Store a reference to the ceiling plane
        this.ceilingPlane = ceilingPlane;
    },
    // This will create a floor plane at y=-sceneHeight
    createFloorPlane: function() {
        // Create a large horizontal plane to act as a floor
        // Use a box instead of a plane for better occlusion
        const floorPlane = BABYLON.MeshBuilder.CreateBox("floorPlane", {
            width: 100,    // Width (x-axis)
            height: 0.1,   // Thickness (y-axis)
            depth: 100     // Depth (z-axis)
        }, this.scene);
        
        // Position it at y=-sceneHeight (bottom of the visible scene)
        floorPlane.position.y = -this.sceneHeight;
        
        // Create a material for the floor
        const floorMaterial = new BABYLON.StandardMaterial("floorMaterial", this.scene);
        
        // Make it match your scene background color or make it transparent
        // Using a very dark color with some transparency to create a subtle effect
        floorMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        floorMaterial.alpha = 0.8; // Slightly transparent
        
        // Ensure the material is not affected by lights in a way that makes it see-through
        floorMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
        floorMaterial.emissiveColor = new BABYLON.Color3(0, 0, 0);
        
        // Make sure backfaces are rendered too
        floorMaterial.backFaceCulling = false;
        
        // Apply the material
        floorPlane.material = floorMaterial;
        
        // Ensure the floor has the proper properties to block view
        floorPlane.isPickable = true;
        floorPlane.checkCollisions = true;
        
        // Store a reference to the floor plane
        this.floorPlane = floorPlane;
    },
    // Create the central character (now a low-poly human)
    createCharacter: function() {
        // Ensure character doesn't already exist
        if (this.character) {
            this.character.dispose();
        }
        
        // Create the low-poly human character
        const humanParts = this.createLowPolyHuman(this.scene);
        
        // Create a container mesh to act as the character's root
        this.character = new BABYLON.Mesh("character", this.scene);
        
        // Parent all body parts to the container
        Object.values(humanParts).forEach(part => {
            part.parent = this.character;
        });
        
        // Position the character initially outside the visible area
        this.character.position.y = 10; // Position well above view area
        this.character.isVisible = false; // Hide the character initially
        
        // Add a light to make the character more visible
        const characterLight = new BABYLON.PointLight("characterLight", new BABYLON.Vector3(0, 0, 0), this.scene);
        characterLight.diffuse = new BABYLON.Color3(1, 0.2, 0.7);
        characterLight.intensity = 0.5;
        characterLight.parent = this.character; // Attach light to character
    },

    // Create a low-poly human character
    createLowPolyHuman: function(scene) {
        // Parameters for human proportions
        const headHeight = 0.25;
        const torsoHeight = 0.5;
        const armLength = 0.7;
        const legLength = 0.9;
        const shoulderWidth = 0.4;
        const hipWidth = 0.25;
        
        // Create materials
        const skinMaterial = new BABYLON.StandardMaterial("skinMaterial", scene);
        skinMaterial.diffuseColor = new BABYLON.Color3(0.94, 0.76, 0.66);
        skinMaterial.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        
        const clothMaterial = new BABYLON.StandardMaterial("clothMaterial", scene);
        clothMaterial.diffuseColor = new BABYLON.Color3(0.2, 0.4, 0.8);
        
        // Create body parts and parent them properly
        
        // 1. Head
        const head = BABYLON.MeshBuilder.CreateBox("head", {
            width: 0.2, 
            height: headHeight, 
            depth: 0.2,
            faceColors: [
                new BABYLON.Color4(0.9, 0.7, 0.6, 1), // front (face)
                new BABYLON.Color4(0.9, 0.7, 0.6, 1), // back
                new BABYLON.Color4(0.8, 0.6, 0.5, 1), // right
                new BABYLON.Color4(0.8, 0.6, 0.5, 1), // left
                new BABYLON.Color4(0.8, 0.6, 0.5, 1), // top
                new BABYLON.Color4(0.8, 0.6, 0.5, 1)  // bottom
            ]
        }, scene);
        head.position.y = torsoHeight + headHeight/2;
        head.material = skinMaterial;
        
        // 2. Torso
        const torso = BABYLON.MeshBuilder.CreateBox("torso", {
            width: shoulderWidth, 
            height: torsoHeight, 
            depth: 0.2,
            updatable: true
        }, scene);
        torso.position.y = torsoHeight/2;
        torso.material = clothMaterial;
        
        // 3. Left Arm
        const leftArm = BABYLON.MeshBuilder.CreateBox("leftArm", {
            width: armLength, 
            height: 0.1, 
            depth: 0.1
        }, scene);
        leftArm.position.x = -(shoulderWidth/2 + armLength/2);
        leftArm.position.y = torsoHeight - 0.1;
        leftArm.material = skinMaterial;
        
        // 4. Right Arm
        const rightArm = BABYLON.MeshBuilder.CreateBox("rightArm", {
            width: armLength, 
            height: 0.1, 
            depth: 0.1
        }, scene);
        rightArm.position.x = shoulderWidth/2 + armLength/2;
        rightArm.position.y = torsoHeight - 0.1;
        rightArm.material = skinMaterial;
        
        // 5. Left Leg
        const leftLeg = BABYLON.MeshBuilder.CreateBox("leftLeg", {
            width: 0.12, 
            height: legLength, 
            depth: 0.12
        }, scene);
        leftLeg.position.x = -hipWidth/2;
        leftLeg.position.y = -legLength/2;
        leftLeg.material = clothMaterial;
        
        // 6. Right Leg
        const rightLeg = BABYLON.MeshBuilder.CreateBox("rightLeg", {
            width: 0.12, 
            height: legLength, 
            depth: 0.12
        }, scene);
        rightLeg.position.x = hipWidth/2;
        rightLeg.position.y = -legLength/2;
        rightLeg.material = clothMaterial;
        
        // Store references to body parts
        const bodyParts = {
            head: head,
            torso: torso,
            leftArm: leftArm,
            rightArm: rightArm,
            leftLeg: leftLeg,
            rightLeg: rightLeg
        };
        
        // Create joints (pivots) for arms
        leftArm.setPivotMatrix(
            BABYLON.Matrix.Translation(armLength/2, 0, 0),
            false
        );
        rightArm.setPivotMatrix(
            BABYLON.Matrix.Translation(-armLength/2, 0, 0),
            false
        );
        
        // We'll skip the setupPoses function since it's not provided
        // If you have this function, you can uncomment the line below
        // setupPoses(bodyParts, scene);
        
        // Return the complete body
        return bodyParts;
    },
    
    // Modified handleScroll function to control ball appearance and movement
    handleScroll: function() {
        if (!this.character || !this.camera || this.containerHeight === 0 || !this.cardsManager) return;
        
        const currentScroll = window.scrollY;
        
        // Get the babylon-section element - this is the whole 300vh container
        const babylonSection = document.getElementById("babylon-section");
        if (!babylonSection) return;
        
        // Get the actual top position of the section in the document
        const sectionTop = babylonSection.getBoundingClientRect().top + window.scrollY;
        
        // Calculate the section's bottom position
        const sectionHeight = babylonSection.scrollHeight;
        
        // Calculate the viewport height (for visibility checks)
        const viewportHeight = window.innerHeight;
        
        // Calculate the effective scrollable distance
        const effectiveScrollableDistance = sectionHeight - viewportHeight;
        
        // Ball is always visible
        this.character.isVisible = true;
        
        // Calculate scroll position relative to section
        const relativeScroll = currentScroll - sectionTop;
        
        // Define a start position well above the view (positive Y value)
        const startPosition = 10; // Start 10 units above the scene
        
        // Define how far the ball can go past the scene height (extra depth)
        const extraDepth = this.sceneHeight * 0.5; // Allow ball to go 50% deeper than scene height
        
        // Map the scroll position directly to the ball Y position
        // This will allow the ball to continue moving even after scrollProgress > 1
        let targetBallY;
        
        if (relativeScroll <= 0) {
            // Before entering the section, keep ball at start position
            targetBallY = startPosition;
        } else if (relativeScroll >= effectiveScrollableDistance) {
            // After section is fully scrolled, calculate how much extra to go
            // This allows the ball to continue past the scene height
            const extraScrollPercent = (relativeScroll - effectiveScrollableDistance) / (viewportHeight * 0.5);
            const extraDistance = Math.min(extraDepth, extraScrollPercent * extraDepth);
            targetBallY = -this.sceneHeight - extraDistance;
        } else {
            // During normal section scrolling
            const scrollProgress = relativeScroll / effectiveScrollableDistance;
            const extendedHeight = this.sceneHeight + startPosition;
            targetBallY = startPosition - (scrollProgress * extendedHeight);
        }
        
        // Smooth ball movement - adjusted for 24 FPS
        // Make the easing slightly stronger to compensate for fewer frames
        this.character.position.y += (targetBallY - this.character.position.y) * 0.15;
        
        // Store current scroll for velocity calculation
        this._lastScrollY = currentScroll;
    },
    
    // Clean up resources
    dispose: function() {
        if (this.engine) {
            this.engine.stopRenderLoop();
        }
        
        if (this.cardsManager) {
            this.cardsManager.dispose();
        }
        
        if (this.cameraManager) {
            this.cameraManager.dispose();
        }
        
        if (this.character) {
            this.character.dispose();
        }
        
        if (this.floorPlane) {
            this.floorPlane.dispose();
        }
        
        if (this.ceilingPlane) {
            this.ceilingPlane.dispose();
        }
        
        if (this.portal) {
            this.portal.dispose();
        }
        
        if (this.bottomPortal) {
            this.bottomPortal.dispose();
        }
        
        if (this.scene) {
            this.scene.dispose();
        }
        
        if (this.engine) {
            this.engine.dispose();
        }
        
        if (this._resizeHandler) {
            window.removeEventListener("resize", this._resizeHandler);
        }
        
        this._lastScrollY = undefined;
    }
};

export default TalentsSceneConfig;
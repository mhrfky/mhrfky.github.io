// CardSceneConfig.js
import * as BABYLON from 'babylonjs';
import CardsManager from './CardsManager';
import CameraManager from './CameraManager';
import PortalObject from './PortalObject';

// Card Scene configuration object
const CardSceneConfig = {
    // Scene properties
    canvas: null,
    engine: null,
    scene: null,
    camera: null,
    ball: null,
    cardsManager: null,
    cameraManager: null,
    containerTop: 0, // Top position of the container relative to document
    containerHeight: 0, // Height of the container
    sceneHeight: 0, // Height parameter for scene scaling
    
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
        
        // Create canvas and engine
        this.canvas = canvas;
        this.engine = new BABYLON.Engine(this.canvas, true);
        
        // Create the scene
        this.scene = new BABYLON.Scene(this.engine);
        this.scene.clearColor = new BABYLON.Color4(0.1, 0.1, 0.1, 1);
        
        // Initialize camera manager
        this.cameraManager = new CameraManager(this.scene);
        this.camera = this.cameraManager.initialize();
        
        // Add lights
        // const hemisphericLight = new BABYLON.HemisphericLight("hemisphericLight", new BABYLON.Vector3(0, 1, 0), this.scene);
        // hemisphericLight.intensity = 0.7;
        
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
        this.createBall();
        
        // Set camera target to follow the ball with thresholds
        this.cameraManager.setTarget(this.ball);
        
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
        
        // Run the render loop
        this.engine.runRenderLoop(() => {
            // Update camera (will follow ball within thresholds)
            this.cameraManager.update();
            
            // Update cards
            this.cardsManager.updateCards();
            
            // Render scene
            this.scene.render();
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
        
        // Make it match your scene background color
        ceilingMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        
        // Ensure the material is opaque and not affected by lights in a way that makes it see-through
        ceilingMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
        ceilingMaterial.emissiveColor = new BABYLON.Color3(0, 0, 0);
        ceilingMaterial.alpha = 1.0; // Make sure it's fully opaque
        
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
        
        // Make it match your scene background color
        floorMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        
        // Ensure the material is opaque and not affected by lights in a way that makes it see-through
        floorMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
        floorMaterial.emissiveColor = new BABYLON.Color3(0, 0, 0);
        floorMaterial.alpha = 1.0; // Make sure it's fully opaque
        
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
    // Create the central ball
    createBall: function() {
        // Ensure ball doesn't already exist
        if (this.ball) {
            this.ball.dispose();
        }
        
        // Create the ball but initially position it outside the visible area
        this.ball = BABYLON.MeshBuilder.CreateSphere("ball", { diameter: 1.5 }, this.scene);
        
        // Position the ball above the camera's entrance threshold
        // Initially the ball is hidden/not visible in the scene
        this.ball.position.y = 10; // Position well above view area
        this.ball.isVisible = false; // Hide the ball initially
        
        // Create material for the ball with a more visible color
        const ballMaterial = new BABYLON.StandardMaterial("ballMaterial", this.scene);
        ballMaterial.diffuseColor = new BABYLON.Color3(1, 0.2, 0.7); // Bright pink/purple
        ballMaterial.specularColor = new BABYLON.Color3(1, 1, 1);
        ballMaterial.emissiveColor = new BABYLON.Color3(0.3, 0.1, 0.3); // Add slight glow
        this.ball.material = ballMaterial;
        
        // Add a slight emissive light to make the ball more visible
        const ballLight = new BABYLON.PointLight("ballLight", new BABYLON.Vector3(0, 0, 0), this.scene);
        ballLight.diffuse = new BABYLON.Color3(1, 0.2, 0.7);
        ballLight.intensity = 0.5;
        ballLight.parent = this.ball; // Attach light to ball
    },
    
    // Modified handleScroll function to control ball appearance and movement
    handleScroll: function() {
        if (!this.ball || !this.camera || this.containerHeight === 0 || !this.cardsManager) return;
        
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
        this.ball.isVisible = true;
        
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
        
        // Smooth ball movement (optional - remove for direct mapping)
        this.ball.position.y += (targetBallY - this.ball.position.y) * 0.1;
        
        // Adjust card rotation speeds based on scroll velocity
        if (this._lastScrollY !== undefined) {
            // Calculate scroll velocity
            const scrollVelocity = Math.abs(currentScroll - this._lastScrollY);
            
            if (scrollVelocity > 0.5) {
                // Update card rotation speeds
                this.cardsManager.adjustRotationSpeeds(scrollVelocity);
            }
        }
        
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
        
        if (this.ball) {
            this.ball.dispose();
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

export default CardSceneConfig;
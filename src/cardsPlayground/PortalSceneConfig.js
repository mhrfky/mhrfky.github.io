// PortalSceneConfig.js
import * as BABYLON from 'babylonjs';
import "babylonjs-loaders";
import PortalObject from './PortalObject'; 
import CameraManager from './CameraManager';
import AcademicSymbolsEffect from './AcademicSymbolsEffect'; // Import our new effect

// Portal Scene configuration object
const PortalSceneConfig = {
    // Scene properties
    canvas: null,
    engine: null,
    scene: null,
    camera: null,
    character: null,
    cameraManager: null,
    symbolsEffect: null, // Added new property for our symbols effect
    containerTop: 0,
    containerHeight: 0,
    sceneHeight: 0,
    targetFPS: 24,
    lastFrameTime: 0,
    
    // Initialize the scene with a canvas and height parameter
    init: function(canvas, height, containerElement) {
        if (!canvas) return;
        
        // Get container dimensions and position - exactly as in CardSceneConfig.js
        if (containerElement) {
            const containerRect = containerElement.getBoundingClientRect();
            this.containerTop = containerRect.top + window.scrollY;
            
            const parentElement = containerElement.parentElement && 
                                 containerElement.parentElement.parentElement;
            
            if (parentElement && parentElement.id === "babylon-section") {
                this.containerHeight = parentElement.scrollHeight || parentElement.offsetHeight;
                console.log("Using parent section height:", this.containerHeight);
            } else {
                this.containerHeight = containerElement.scrollHeight || containerRect.height;
                console.log("Using container height:", this.containerHeight);
            }
            
            // Adjust the scene height to be taller (1/20 instead of 1/30)
            // This makes the scene larger relative to scroll, resulting in slower apparent movement
            this.sceneHeight = this.containerHeight / 100;
        } else {
            this.sceneHeight = height;
        }
        
        console.log("Container Top:", this.containerTop, "Container Height:", this.containerHeight, "Scene Height:", this.sceneHeight);
        
        // Create canvas and engine with alpha enabled
        this.canvas = canvas;
        this.engine = new BABYLON.Engine(this.canvas, true, {
            preserveDrawingBuffer: true,
            stencil: true,
            alpha: true
        });
        
        // Create the scene
        this.scene = new BABYLON.Scene(this.engine);
        this.scene.clearColor = new BABYLON.Color4(0, 0, 0, 0);
        
        // Setup lighting for best visibility and shadow quality
        this.setupLighting();
        
        // Create the ceiling plane at y=0
        this.createCeilingPlane();
        
        // Create the floor plane at y=-this.sceneHeight
        // this.createFloorPlane();
        
        // Load base scene
        this.loadBaseScene();
        
        // Create the character (ball)
        this.createCharacter();
        
        // Create the portal at the end of scene
        this.createPortal();
        
        // Initialize academic symbols effect
        this.initSymbolsEffect();
        
        // Initialize camera manager - exactly as in CardSceneConfig.js
        this.cameraManager = new CameraManager(this.scene);
        this.camera = this.cameraManager.initialize();
        
        // Set the camera reference
        this.cameraManager.setTarget(this.character);
        
        // Set the camera thresholds - camera will follow ball between these Y positions
        const cameraEnterThreshold = -3;
        const cameraExitThreshold = -this.sceneHeight + 2;
        this.cameraManager.setThresholds(cameraEnterThreshold, cameraExitThreshold);
        
        // Enable shadows in the scene
        const shadowGenerator = new BABYLON.ShadowGenerator(1024, this.directionalLight);
        shadowGenerator.useBlurExponentialShadowMap = true;
        shadowGenerator.blurScale = 2;
        shadowGenerator.setDarkness(0.2);
        
        // Add the character to shadow generator
        shadowGenerator.addShadowCaster(this.character);
        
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
                
                // Update portal effects
                if (this.portal) {
                    this.portal.update();
                }
                
                // Render scene
                this.scene.render();
                
                // Update last frame time, accounting for any extra time spent
                this.lastFrameTime = currentTime - (deltaTime % frameInterval);
            }
        });
        
        // Handle browser resize
        const handleResize = () => {
            this.engine.resize();
            
            if (containerElement) {
                const containerRect = containerElement.getBoundingClientRect();
                this.containerTop = containerRect.top + window.scrollY;
                
                const parentElement = containerElement.parentElement && 
                                     containerElement.parentElement.parentElement;
                
                if (parentElement && parentElement.id === "babylon-section") {
                    this.containerHeight = parentElement.scrollHeight || parentElement.offsetHeight;
                } else {
                    this.containerHeight = containerElement.scrollHeight || containerRect.height;
                }
                
                this.sceneHeight = this.containerHeight / 30;
                
                // Update camera thresholds
                const cameraEnterThreshold = -3;
                const cameraExitThreshold = -this.sceneHeight + 2;
                this.cameraManager.setThresholds(cameraEnterThreshold, cameraExitThreshold);
                
                // Update floor plane position
                if (this.floorPlane) {
                    this.floorPlane.position.y = -this.sceneHeight;
                }
                
                // Update portal position if needed
                if (this.portal) {
                    this.portal.updateConfig({
                        position: { x: 0, y: -this.sceneHeight + 2, z: 0 }
                    });
                }
            }
        };
        
        window.addEventListener("resize", handleResize);
        this._resizeHandler = handleResize;
    },
    
    // Initialize the academic symbols effect
    initSymbolsEffect: function() {
        // Create the symbols effect with the character as the target
        this.symbolsEffect = new AcademicSymbolsEffect(this.scene, {
            numSymbols: 40,
            sphereRadius: 12,  // Larger radius than default for wider distribution
            targetMesh: this.character,  // Set the character as the target for symbols
            minLifetime: 2,  // Shorter minimum lifetime for more dynamic effect
            maxLifetime: 6,  // Shorter maximum lifetime
            minScale: 0.5,   // Smaller minimum scale
            maxScale: 1,   // Smaller maximum scale
            fadeStartProgress: 1    ,
            minScaleFactor: 0.3
        });
        
        // Initialize the effect
        this.symbolsEffect.init();
        console.log("Academic symbols effect initialized");
    },
    
    // Setup lighting similar to the Three.js implementation
    setupLighting: function() {
        // Add ambient light (equivalent to Three.js AmbientLight)
        const ambientLight = new BABYLON.HemisphericLight("ambientLight", new BABYLON.Vector3(0, 1, 0), this.scene);
        ambientLight.intensity = 0.4; // Warmer ambient light
        ambientLight.diffuse = new BABYLON.Color3(1, 0.87, 0.67); // Warm color (FFDDAA)
        ambientLight.groundColor = new BABYLON.Color3(0.2, 0.2, 0.3); // Slightly cooler ground color
        
        // Add directional sunlight (equivalent to Three.js DirectionalLight)
        this.directionalLight = new BABYLON.DirectionalLight(
            "sunLight", 
            new BABYLON.Vector3(-10, 8, 10), 
            this.scene
        );
        this.directionalLight.intensity = 1.2;
        this.directionalLight.diffuse = new BABYLON.Color3(1, 0.53, 0.27); // Sunset orange (FF8844)
        
        // Setup shadow casting
        this.directionalLight.autoUpdateExtends = false;
        this.directionalLight.shadowMinZ = 0.5;
        this.directionalLight.shadowMaxZ = 50;
        
        // Store references to lights
        this.ambientLight = ambientLight;
    },
    
    // This will create a ceiling plane at y=0 (copied from CardSceneConfig.js)
    createCeilingPlane: function() {
        // Create a large horizontal plane to act as a ceiling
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
    
    // This will create a floor plane at y=-sceneHeight (copied from CardSceneConfig.js)
    createFloorPlane: function() {
        // Create a large horizontal plane to act as a floor
        const floorPlane = BABYLON.MeshBuilder.CreateBox("floorPlane", {
            width: 100,    // Width (x-axis)
            height: 0.1,   // Thickness (y-axis)
            depth: 100     // Depth (z-axis)
        }, this.scene);
        
        // Position it at y=-sceneHeight (bottom of the visible scene)
        floorPlane.position.y = -this.sceneHeight;
        
        // Create a material for the floor
        const floorMaterial = new BABYLON.StandardMaterial("floorMaterial", this.scene);
        
        floorMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        floorMaterial.alpha = 0.8; // Slightly transparent
        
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
    
    // Load the base scene
    loadBaseScene: function() {
        const assetsManager = new BABYLON.AssetsManager(this.scene);
        
        // Add task to load your academicScene5.glb (using the same path from Three.js)
        const meshTask = assetsManager.addMeshTask("baseScene", "", "src/assets/models/", "academicScene_bookshelves.glb");
        
        meshTask.onSuccess = (task) => {
            const baseScene = task.loadedMeshes[0];
            baseScene.scaling = new BABYLON.Vector3(15, 15, 15);
            
            // Apply materials to all meshes in the scene - similar to Three.js settings
            task.loadedMeshes.forEach((mesh) => {
                if (mesh.material) {
                    // Make meshes double-sided (equivalent to THREE.DoubleSide)
                    mesh.material.backFaceCulling = false;
                    
                    // Ensure no transparency issues
                    mesh.material.transparencyMode = BABYLON.Material.MATERIAL_OPAQUE;
                    mesh.material.alpha = 1.0;
                    
                    // Fix depth settings for correct rendering
                    mesh.material.needDepthPrePass = false;
                    mesh.material.disableDepthWrite = false;
                    
                    // Enable shadows
                    mesh.receiveShadows = true;
                }
            });
            
            // Position the scene within view
            baseScene.position.y = -this.sceneHeight;
            baseScene.position.z = 9;
            console.log("Base scene loaded successfully");
        };
        
        meshTask.onError = (task, message, exception) => {
            console.error("Error loading base scene:", message, exception);
        };
        
        // Start loading assets
        assetsManager.load();
    },
    
    // Create the portal at the floor plane
    createPortal: function() {
        // Create portal at the bottom of the scene
        const portalPosition = { x: 0, y: 0.1-this.sceneHeight, z: 0 };
        
        // Create portal with our PortalObject class
        this.portal = new PortalObject(this.scene, {
            position: portalPosition,
            rotation: { x: Math.PI / 2, y: 0, z: 0 }, // Facing up (from bottom)
            radius: 1.5,
            glowScale: 1.13
        });
        
        // Initialize the portal
        this.portal.init();
        
        console.log("Portal created at position:", portalPosition);
    },
    
    // Create the character (simple ball placeholder)
    createCharacter: function() {
        // Create a sphere for the character
        this.character = BABYLON.MeshBuilder.CreateSphere("character", {
            diameter: 0.5,
            segments: 16
        }, this.scene);
        
        // Create material for the character
        const characterMaterial = new BABYLON.StandardMaterial("characterMaterial", this.scene);
        characterMaterial.diffuseColor = new BABYLON.Color3(0.8, 0.2, 0.3); // Red/pink color
        characterMaterial.specularColor = new BABYLON.Color3(0.5, 0.5, 0.5);
        characterMaterial.emissiveColor = new BABYLON.Color3(0.2, 0.1, 0.1);
        
        // Apply material
        this.character.material = characterMaterial;
        
        // Position the character initially outside the visible area
        this.character.position.y = 2; // Position well above view area
        this.character.isVisible = false; // Hide the character initially
        
        // Add a light to make the character more visible
        const characterLight = new BABYLON.PointLight("characterLight", new BABYLON.Vector3(0, 0, 0), this.scene);
        characterLight.diffuse = new BABYLON.Color3(0.8, 0.2, 0.3);
        characterLight.intensity = 0.5;
        characterLight.parent = this.character;
        
        // Store a reference to the character light
        this.characterLight = characterLight;
    },
    
    // Handle scroll function - Modified to reduce scroll speed
    handleScroll: function() {
        if (!this.character || !this.camera || this.containerHeight === 0) return;
        
        const currentScroll = window.scrollY;
        
        // Get the babylon-section element
        const babylonSection = document.getElementById("babylon-section");
        if (!babylonSection) return;
        
        // Get the actual top position of the section
        const sectionTop = babylonSection.getBoundingClientRect().top + window.scrollY;
        
        // Calculate section height
        const sectionHeight = babylonSection.scrollHeight;
        
        // Calculate the viewport height
        const viewportHeight = window.innerHeight;
        
        // Calculate the effective scrollable distance
        const effectiveScrollableDistance = sectionHeight - viewportHeight;
        
        // Ball is always visible
        this.character.isVisible = true;
        
        // Calculate scroll position relative to section
        const relativeScroll = currentScroll - sectionTop;
        
        // Define a start position well above the view (positive Y value)
        const startPosition = 2; // Start 10 units above the scene
        
        // Define how far the ball can go past the scene height (extra depth)
        const extraDepth = this.sceneHeight * 0.3; // Reduced from 0.5 to 0.3 for less travel past scene end
        
        // Map the scroll position directly to the ball Y position with reduced scale factor
        let targetBallY;
        console.log(this.character.position.x,this.character.position.y ,this.character.position.z)
        if (relativeScroll <= 0) {
            // Before entering the section, keep ball at start position
            targetBallY = startPosition;
        } else if (relativeScroll >= effectiveScrollableDistance) {
            // After section is fully scrolled, calculate how much extra to go
            const extraScrollPercent = (relativeScroll - effectiveScrollableDistance) / (viewportHeight * 0.8); // Increased denominator for slower end movement
            const extraDistance = Math.min(extraDepth, extraScrollPercent * extraDepth);
            targetBallY = -this.sceneHeight - extraDistance;
        } else {
            // During normal section scrolling - adjust speed factor here
            const scrollProgress = relativeScroll / effectiveScrollableDistance;
            
            // Apply easing for smoother acceleration/deceleration
            // Using a cubic easing function for smoother movement
            const easedProgress = scrollProgress * scrollProgress * (3 - 2 * scrollProgress);
            
            const extendedHeight = this.sceneHeight + startPosition;
            targetBallY = startPosition - (easedProgress * extendedHeight);
        }
        
        // Smooth ball movement with reduced lerp factor for slower response
        const smoothingFactor = 0.08; // Reduced from 0.15 for smoother movement
        this.character.position.y += (targetBallY - this.character.position.y) * smoothingFactor;
        
        // Update the symbols effect target if it exists
        if (this.symbolsEffect && this.symbolsEffect.options.targetMesh) {
            // The symbols effect is already set to follow the character,
            // which will move with scrolling automatically
        }
        
        // Store current scroll for velocity calculation
        this._lastScrollY = currentScroll;
    },
    
    // Clean up resources
    dispose: function() {
        if (this.engine) {
            this.engine.stopRenderLoop();
        }
        
        // Dispose the symbols effect
        if (this.symbolsEffect) {
            this.symbolsEffect.dispose();
            this.symbolsEffect = null;
        }
        
        if (this.character) {
            this.character.dispose();
        }
        
        if (this.characterLight) {
            this.characterLight.dispose();
        }
        
        if (this.portal) {
            this.portal.dispose();
        }
        
        if (this.cameraManager) {
            this.cameraManager.dispose();
        }
        
        if (this.ceilingPlane) {
            this.ceilingPlane.dispose();
        }
        
        if (this.floorPlane) {
            this.floorPlane.dispose();
        }
        
        if (this.directionalLight) {
            this.directionalLight.dispose();
        }
        
        if (this.ambientLight) {
            this.ambientLight.dispose();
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

export default PortalSceneConfig;
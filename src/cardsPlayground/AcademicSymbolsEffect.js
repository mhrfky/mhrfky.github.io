// AcademicSymbolsEffect.js
import * as BABYLON from 'babylonjs';

/**
 * Class to create and manage academic symbols that float towards a target object
 */
class AcademicSymbolsEffect {
    /**
     * @param {BABYLON.Scene} scene - The Babylon.js scene
     * @param {Object} options - Configuration options
     */
    constructor(scene, options = {}) {
        this.scene = scene;
        this.options = {
            numSymbols: options.numSymbols || 40,
            sphereRadius: options.sphereRadius || 8,
            targetMesh: options.targetMesh || null,
            minLifetime: options.minLifetime || 6,
            maxLifetime: options.maxLifetime || 9,
            minScale: options.minScale || 0.3,
            maxScale: options.maxScale || 0.6,
            fadeStartProgress: options.fadeStartProgress || 0.7,
            minScaleFactor: options.minScaleFactor || 0.4
        };

        // Academic characters to use (Latin, Greek, Math symbols, and functions)
        this.academicSymbols = [
            // Greek letters
            "α", "β", "γ", "Γ", "Δ", "δ", "ε", "ζ", "η", "θ", "Θ", "ι", "κ", "λ", "Λ", "μ", "ν", "ξ", "π", "Π", "ρ", "σ", "Σ", "τ", "υ", "φ", "Φ", "χ", "ψ", "Ψ", "ω", "Ω",
            // Math symbols
            "∫", "∑", "∏", "√", "∂", "∇", "∞", "≈", "≠", "≤", "≥", "⊂", "⊃", "∈", "∉", "∪", "∩", "⊕", "⊗",
            // Functions and expressions
            "f(x)", "e^x", "ln(x)", "sin(θ)", "cos(θ)", "∫f(x)dx", "dy/dx", "lim", "d²y/dx²", "∮", "∇²",
            // Misc academic symbols
            "h", "ℏ", "c²", "E=mc²", "F=ma", "PV=nRT"
        ];

        this.symbolMeshes = [];
        this.isRunning = false;
        this.beforeRenderObserver = null;
    }

    /**
     * Initialize the effect
     */
    init() {
        // Initially create symbols
        for (let i = 0; i < this.options.numSymbols; i++) {
            this.symbolMeshes.push(this.createSymbol());
        }

        // Register render loop to animate symbols
        this.beforeRenderObserver = this.scene.onBeforeRenderObservable.add(() => {
            this.updateSymbols();
        });

        this.isRunning = true;
        return this;
    }

    /**
     * Create a new academic symbol
     * @returns {Object} Symbol object with mesh and animation properties
     */
    createSymbol() {
        // Choose a random academic symbol
        const symbol = this.academicSymbols[Math.floor(Math.random() * this.academicSymbols.length)];
        
        // Create a plane to hold the texture
        const plane = BABYLON.MeshBuilder.CreatePlane("symbol", {width: 1, height: 1}, this.scene);
        
        // Create a dynamic texture
        const textureSize = 512; // Increased texture size for sharper text
        const texture = new BABYLON.DynamicTexture("symbolTexture", textureSize, this.scene);
        
        // Get the context to draw on
        const ctx = texture.getContext();
        
        // Clear the context
        ctx.clearRect(0, 0, textureSize, textureSize);
        
        // Determine font size based on length of symbol (shorter for longer expressions)
        const fontSize = Math.max(120, 240 - symbol.length * 10);
        
        // Set font properties - use serif font for academic look
        ctx.font = "bold " + fontSize + "px 'Times New Roman', serif";
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        
        // Draw the symbol
        ctx.fillText(symbol, textureSize / 2, textureSize / 2);
        
        // Update the texture
        texture.update();
        
        // Create a material with the texture
        const material = new BABYLON.StandardMaterial("symbolMat", this.scene);
        material.diffuseTexture = texture;
        material.specularColor = new BABYLON.Color3(0, 0, 0);
        material.emissiveColor = new BABYLON.Color3(1, 1, 1);
        material.backFaceCulling = false;
        
        // Enable alpha blending for transparency
        material.diffuseTexture.hasAlpha = true;
        material.useAlphaFromDiffuseTexture = true;
        material.alpha = 0.0; // Start invisible for fade-in
        
        // Apply the material to the plane
        plane.material = material;
        
        // Generate a random point on a sphere (using spherical coordinates)
        const phi = Math.random() * Math.PI * 2; // 0 to 2π (longitude)
        const theta = Math.acos(2 * Math.random() - 1); // 0 to π (latitude)
        const r = 3 + Math.random() * (this.options.sphereRadius - 3); // Min distance from center
        
        // Target position
        const targetPosition = this.options.targetMesh ? this.options.targetMesh.position : new BABYLON.Vector3(0, 0, 0);
        
        // Convert spherical to Cartesian coordinates
        const x = targetPosition.x + r * Math.sin(theta) * Math.cos(phi);
        const y = targetPosition.y + r * Math.sin(theta) * Math.sin(phi);
        const z = targetPosition.z + r * Math.cos(theta);
        
        // Position the plane
        plane.position = new BABYLON.Vector3(x, y, z);
        
        // Make sure the plane always faces the camera
        plane.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
        
        // Scale the plane - ensure visibility with larger scales
        const scale = this.options.minScale + Math.random() * (this.options.maxScale - this.options.minScale);
        plane.scaling = new BABYLON.Vector3(scale, scale, scale);
        
        // Return mesh and animation properties
        return {
            mesh: plane,
            initialPos: new BABYLON.Vector3(x, y, z),
            initialScale: scale,
            rotationSpeed: new BABYLON.Vector3(
                (Math.random() - 0.5) * 0.08, // Rotation speed
                (Math.random() - 0.5) * 0.08,
                (Math.random() - 0.5) * 0.08
            ),
            moveSpeed: 0.02 + Math.random() * 0.01, // Slower movement speed
            timeCreated: performance.now() / 1000,
            lifetime: this.options.minLifetime + Math.random() * (this.options.maxLifetime - this.options.minLifetime),
            entranceProgress: 0, // Start invisible for entrance animation
            entranceDuration: 0.15 + Math.random() * 0.1 // 0.15-0.25 second fade-in
        };
    }

    /**
     * Update all symbols on each frame
     */
    updateSymbols() {
        if (!this.isRunning) return;

        const currentTime = performance.now() / 1000;
        
        // Track symbols to replace
        const symbolsToReplace = [];
        
        // For each symbol
        this.symbolMeshes.forEach((symbol, index) => {
            // Get age of symbol
            const age = currentTime - symbol.timeCreated;
            
            // Calculate progress based on age relative to lifetime
            const progress = Math.min(age / symbol.lifetime, 1);
            
            // Calculate new position - moving toward target if available
            // Use non-linear easing for smoother movement
            const easeInQuad = progress * progress; // Quadratic easing
            
            let targetPosition = new BABYLON.Vector3(0, 0, 0); // Default target is scene origin
            
            // If a target mesh is specified, use its position
            if (this.options.targetMesh && this.options.targetMesh.position) {
                targetPosition = this.options.targetMesh.position.clone();
            }
            
            // Calculate position along path from initial position to target
            const newPos = BABYLON.Vector3.Lerp(
                symbol.initialPos,
                targetPosition,
                easeInQuad
            );
            
            // Update position
            symbol.mesh.position = newPos;
            
            // Update scale based on progress - can get smaller
            const scaleFactor = 1 - (progress * (1 - this.options.minScaleFactor));
            symbol.mesh.scaling = new BABYLON.Vector3(
                symbol.initialScale * scaleFactor,
                symbol.initialScale * scaleFactor,
                symbol.initialScale * scaleFactor
            );
            
            // Update opacity based on progress - start fading sooner
            if (symbol.mesh.material) {
                // Start fading at specified progress
                if (progress < this.options.fadeStartProgress) {
                    symbol.mesh.material.alpha = 1.0; // Keep full opacity
                } else {
                    // Fade in the last portion of journey
                    const fadeProgress = (progress - this.options.fadeStartProgress) * 
                                        (1 / (1 - this.options.fadeStartProgress)); // Rescale to 0-1
                    symbol.mesh.material.alpha = Math.max(0.1, 1 - fadeProgress);
                }
            }
            
            // If symbol lifetime exceeded, mark for replacement
            if (progress >= 1.0) {
                symbolsToReplace.push(index);
            }
        });
        
        // Replace symbols that have reached the center
        // Process in reverse order to avoid index shifting problems
        for (let i = symbolsToReplace.length - 1; i >= 0; i--) {
            const index = symbolsToReplace[i];
            
            // Dispose the old symbol resources
            if (this.symbolMeshes[index].mesh.material) {
                if (this.symbolMeshes[index].mesh.material.diffuseTexture) {
                    this.symbolMeshes[index].mesh.material.diffuseTexture.dispose();
                }
                this.symbolMeshes[index].mesh.material.dispose();
            }
            this.symbolMeshes[index].mesh.dispose();
            
            // Create a new symbol
            this.symbolMeshes[index] = this.createSymbol();
        }
        
        // Continuously spawn additional symbols at random intervals
        if (Math.random() < 0.05) { // ~5% chance per frame to spawn a new symbol
            // Create a new symbol
            this.symbolMeshes.push(this.createSymbol());
            
            // If we have too many symbols, remove the oldest one
            if (this.symbolMeshes.length > this.options.numSymbols) {
                // Find the oldest symbol (not necessarily the first in the array)
                let oldestIndex = 0;
                let oldestTime = Infinity;
                
                for (let i = 0; i < this.symbolMeshes.length; i++) {
                    if (this.symbolMeshes[i].timeCreated < oldestTime) {
                        oldestTime = this.symbolMeshes[i].timeCreated;
                        oldestIndex = i;
                    }
                }
                
                // Dispose the oldest symbol
                if (this.symbolMeshes[oldestIndex].mesh.material) {
                    if (this.symbolMeshes[oldestIndex].mesh.material.diffuseTexture) {
                        this.symbolMeshes[oldestIndex].mesh.material.diffuseTexture.dispose();
                    }
                    this.symbolMeshes[oldestIndex].mesh.material.dispose();
                }
                this.symbolMeshes[oldestIndex].mesh.dispose();
                
                // Remove it from the array
                this.symbolMeshes.splice(oldestIndex, 1);
            }
        }
    }

    /**
     * Set a new target mesh for symbols to float towards
     * @param {BABYLON.Mesh} targetMesh - The target mesh
     */
    setTarget(targetMesh) {
        this.options.targetMesh = targetMesh;
    }

    /**
     * Start the animation effect
     */
    start() {
        if (!this.isRunning && !this.beforeRenderObserver) {
            this.beforeRenderObserver = this.scene.onBeforeRenderObservable.add(() => {
                this.updateSymbols();
            });
            this.isRunning = true;
        }
    }

    /**
     * Pause the animation effect
     */
    pause() {
        this.isRunning = false;
    }

    /**
     * Resume the animation effect
     */
    resume() {
        this.isRunning = true;
    }

    /**
     * Clean up resources
     */
    dispose() {
        // Remove render observer
        if (this.beforeRenderObserver) {
            this.scene.onBeforeRenderObservable.remove(this.beforeRenderObserver);
            this.beforeRenderObserver = null;
        }

        // Dispose all symbol meshes
        this.symbolMeshes.forEach(symbol => {
            if (symbol.mesh.material) {
                if (symbol.mesh.material.diffuseTexture) {
                    symbol.mesh.material.diffuseTexture.dispose();
                }
                symbol.mesh.material.dispose();
            }
            symbol.mesh.dispose();
        });

        this.symbolMeshes = [];
        this.isRunning = false;
    }
}

export default AcademicSymbolsEffect;
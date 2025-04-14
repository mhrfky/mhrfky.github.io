// CameraManager.js
import * as BABYLON from 'babylonjs';

class CameraManager {
    constructor(scene) {
        this.scene = scene;
        this.camera = null;
        this.target = null;
        
        // Camera settings
        this.offset = new BABYLON.Vector3(0, 0, -15); // Offset from target
        this.lerpFactor = 1; // Smoothing factor for camera movement
        
        // Thresholds for following behavior
        this.enterThreshold = 0; // Y position where camera starts following
        this.exitThreshold = -Infinity; // Y position where camera stops following
    }
    
    // Initialize the camera
    initialize() {
        this.camera = new BABYLON.TargetCamera("camera", 
            this.offset.clone(), 
            this.scene
        );
        this.camera.setTarget(BABYLON.Vector3.Zero());
        this.camera.position.y = -3;
        return this.camera;
    }
    
    // Set target to follow
    setTarget(target) {
        this.target = target;
    }
    
    // Set thresholds for following behavior
    setThresholds(enterY, exitY) {
        this.enterThreshold = enterY;
        this.exitThreshold = exitY;
    }
    
    // Update camera position based on target position
    update() {
        if (!this.camera || !this.target) return;
        const targetPosition = this.target.position;
        
        // Check if we should be following the target
        if (targetPosition.y <= this.enterThreshold && targetPosition.y >= this.exitThreshold) {
            // Within follow range - smoothly move camera to follow target
            const targetY = targetPosition.y;
            const currentY = this.camera.position.y;
            
            // Use lerp for smooth camera movement
            const newY = currentY + (targetY - currentY) * this.lerpFactor;
            
            // Update camera position (keeping X and Z unchanged)
            this.camera.position.y = newY;
            
            // Update camera target
            this.camera.setTarget(new BABYLON.Vector3(0, targetY, 0));
        } else if (targetPosition.y < this.exitThreshold) {
            // Below exit threshold - lock at exit position
            this.camera.position.y = this.exitThreshold;
            this.camera.setTarget(new BABYLON.Vector3(0, this.exitThreshold, 0));
        }
        // Above enter threshold - camera stays at starting position (no change needed)
    }
    
    // Clean up resources
    dispose() {
        if (this.camera) {
            this.camera.dispose();
        }
        this.target = null;
    }
}

export default CameraManager;
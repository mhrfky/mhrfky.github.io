// PortalObject.js
import * as BABYLON from 'babylonjs';
import PortalShader from './PortalShader';

/**
 * Portal object with visual effects
 */
class PortalObject {
  /**
   * @param {BABYLON.Scene} scene - The BabylonJS scene
   * @param {Object} options - Configuration options
   */
  constructor(scene, options = {}) {
    this.scene = scene;
    
    // Default configuration
    this.config = {
      // Position and orientation
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: -Math.PI / 2, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      
      // Portal properties
      radius: 1.5,
      segments: 64,
      
      // Visual settings
      rimColor: new BABYLON.Color3(0.2, 0.667, 0.2), // Green (0x33AA33)
      rimEmissiveIntensity: 0.9,
      rimThickness: 0.1,
      glowColor: new BABYLON.Color3(0.267, 1, 0.267), // Bright green (0x44ff44)
      glowOpacity: 0.15,
      glowScale: 1.13,
      
      // Light settings
      lightColor: new BABYLON.Color3(0.267, 1, 0.267), // Bright green (0x44ff44)
      lightIntensity: 2,
      lightDistance: 10,
      animateLight: true,
      
      // Animation settings
      glowAnimationSpeed: 1,
      rimAnimationSpeed: 0.1,
      lightAnimationSpeed: 2,
      lightAnimationIntensity: 0.5,
      
      ...options
    };
    
    // BabylonJS objects
    this.portalGroup = new BABYLON.TransformNode("portalGroup", this.scene);
    this.portal = null;
    this.portalGlow = null;
    this.rim = null;
    this.portalLight = null;
    this.glowLight = null;
    
    // Shader material
    this.portalMaterial = null;
    
    // Animation time
    this.time = 0;
  }
  
  /**
   * Initialize the object
   */
  init() {
    // Create portal
    this.createPortal();
    
    // Create glow effect
    this.createGlowEffect();
    
    // Create rim
    // this.createRim();
    
    // Create lights
    this.createLights();
    
    // Position the entire group
    this.portalGroup.position = new BABYLON.Vector3(
      this.config.position.x,
      this.config.position.y,
      this.config.position.z
    );
    
    // Set up animation
    this.scene.registerBeforeRender(() => {
      this.update();
    });
  }
  
  /**
   * Create the main portal
   */
  createPortal() {
    // Create portal geometry
    const portalMesh = BABYLON.MeshBuilder.CreateDisc("portal", {
      radius: this.config.radius,
      tessellation: this.config.segments,
      sideOrientation: BABYLON.Mesh.DOUBLESIDE
    }, this.scene);
    
    // Create shader material
    this.portalMaterial = PortalShader.getShader(this.scene);
    
    // Apply material
    portalMesh.material = this.portalMaterial;
    
    // Set rotation
    portalMesh.rotation = new BABYLON.Vector3(
      this.config.rotation.x,
      this.config.rotation.y,
      this.config.rotation.z
    );
    
    // Parent to group
    portalMesh.parent = this.portalGroup;
    
    // Store reference
    this.portal = portalMesh;
  }
  
  /**
   * Create glow effect
   */
  createGlowEffect() {
    // Create glow geometry (larger than the portal)
    const glowMesh = BABYLON.MeshBuilder.CreateDisc("portalGlow", {
      radius: this.config.radius * this.config.glowScale,
      tessellation: this.config.segments,
      sideOrientation: BABYLON.Mesh.DOUBLESIDE
    }, this.scene);
    
    // Create glow material
    const glowMaterial = new BABYLON.StandardMaterial("portalGlowMaterial", this.scene);
    glowMaterial.diffuseColor = this.config.glowColor;
    glowMaterial.emissiveColor = this.config.glowColor;
    glowMaterial.alpha = this.config.glowOpacity;
    glowMaterial.disableLighting = true;
    
    // Apply material
    glowMesh.material = glowMaterial;
    
    // Set rotation to match portal
    glowMesh.rotation = new BABYLON.Vector3(
      this.config.rotation.x,
      this.config.rotation.y,
      this.config.rotation.z
    );
    
    // Offset position slightly for visual effect
    glowMesh.position.y = -0.2;
    
    // Parent to group
    glowMesh.parent = this.portalGroup;
    
    // Store reference
    this.portalGlow = glowMesh;
  }
  
  /**
   * Create portal rim
   */
  createRim() {
    // Create rim geometry
    const rimMesh = BABYLON.MeshBuilder.CreateTorus("portalRim", {
      diameter: this.config.radius * 2,
      thickness: this.config.rimThickness * 2,
      tessellation: 100,
    }, this.scene);
    
    // Create rim material
    const rimMaterial = new BABYLON.StandardMaterial("portalRimMaterial", this.scene);
    rimMaterial.diffuseColor = new BABYLON.Color3(0.133, 0.133, 0.133); // Dark gray
    rimMaterial.emissiveColor = this.config.rimColor;
    rimMaterial.emissiveIntensity = this.config.rimEmissiveIntensity;
    rimMaterial.roughness = 0.1;
    rimMaterial.metallicF0Factor = 0.8;
    
    // Apply material
    rimMesh.material = rimMaterial;
    
    // Set rotation (perpendicular to portal)
    rimMesh.rotation.x = Math.PI / 2;
    
    // Offset position slightly
    rimMesh.position.y = -0.02;
    
    // Parent to group
    rimMesh.parent = this.portalGroup;
    
    // Store reference
    this.rim = rimMesh;
  }
  
  /**
   * Create portal lights
   */
  createLights() {
    // Create portal light
    const portalLight = new BABYLON.PointLight(
      "portalLight",
      new BABYLON.Vector3(0, 0.2, 0),
      this.scene
    );
    portalLight.diffuse = this.config.lightColor;
    portalLight.intensity = this.config.lightIntensity;
    portalLight.range = this.config.lightDistance;
    
    // Parent to group
    portalLight.parent = this.portalGroup;
    
    // Store reference
    this.portalLight = portalLight;
    
    // Create intense glow light
    const glowLight = new BABYLON.PointLight(
      "portalGlowLight",
      new BABYLON.Vector3(0, 0.05, 0),
      this.scene
    );
    glowLight.diffuse = this.config.glowColor;
    glowLight.intensity = 1;
    glowLight.range = 20;
    
    // Parent to group
    glowLight.parent = this.portalGroup;
    
    // Store reference
    this.glowLight = glowLight;
  }
  
  /**
   * Update object state
   */
  update() {
    // Increment time
    this.time += this.scene.getEngine().getDeltaTime() / 1000;
    
    // Update shader time uniform
    if (this.portalMaterial) {
      this.portalMaterial.setFloat("iTime", this.time);
    }
    
    // Animate portal glow scale
    if (this.portalGlow) {
      const pulseFactor = 1 + Math.sin(this.time * this.config.glowAnimationSpeed) * 0.05;
      this.portalGlow.scaling.x = pulseFactor;
      this.portalGlow.scaling.z = pulseFactor;
    }
    
    // Rim rotation is now handled in createRim method
    // to ensure correct rotation axis
    
    // Animate portal light intensity
    if (this.portalLight && this.config.animateLight) {
      this.portalLight.intensity = this.config.lightIntensity + 
        Math.sin(this.time * this.config.lightAnimationSpeed) * this.config.lightAnimationIntensity;
    }
  }
  
  /**
   * Get the BabylonJS object to add to the scene
   * @returns {BABYLON.TransformNode} The portal group
   */
  getObject() {
    return this.portalGroup;
  }
  
  /**
   * Handle window resize
   * @param {number} width - New window width
   * @param {number} height - New window height 
   */
  onResize(width, height) {
    if (this.portalMaterial) {
      this.portalMaterial.setVector3("iResolution", new BABYLON.Vector3(width, height, 1));
    }
  }
  
  /**
   * Clean up resources
   */
  dispose() {
    // Stop animations
    this.scene.unregisterBeforeRender(this.update);
    
    // Dispose of meshes and materials
    if (this.portal) {
      this.portal.dispose(true, true);
    }
    
    if (this.portalGlow) {
      this.portalGlow.dispose(true, true);
    }
    
    if (this.rim) {
      this.rim.dispose(true, true);
    }
    
    if (this.portalLight) {
      this.portalLight.dispose();
    }
    
    if (this.glowLight) {
      this.glowLight.dispose();
    }
    
    if (this.portalGroup) {
      this.portalGroup.dispose();
    }
  }
  
  /**
   * Update configuration
   * @param {Object} newOptions - New configuration options
   */
  updateConfig(newOptions) {
    // Update config
    this.config = {
      ...this.config,
      ...newOptions
    };
    
    // Update color if changed
    if (newOptions.rimColor !== undefined && this.rim) {
      this.rim.material.emissiveColor = newOptions.rimColor;
    }
    
    if (newOptions.lightColor !== undefined && this.portalLight) {
      this.portalLight.diffuse = newOptions.lightColor;
    }
    
    if (newOptions.glowColor !== undefined) {
      if (this.portalGlow) {
        this.portalGlow.material.diffuseColor = newOptions.glowColor;
        this.portalGlow.material.emissiveColor = newOptions.glowColor;
      }
      
      if (this.glowLight) {
        this.glowLight.diffuse = newOptions.glowColor;
      }
    }
    
    // Update position if changed
    if (newOptions.position !== undefined && this.portalGroup) {
      this.portalGroup.position = new BABYLON.Vector3(
        newOptions.position.x,
        newOptions.position.y,
        newOptions.position.z
      );
    }
  }
}

export default PortalObject;
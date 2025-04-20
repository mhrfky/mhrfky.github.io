// PortalShader.js - Adapted from Three.js to BabylonJS
import * as BABYLON from 'babylonjs';

const PortalShader = {
    // Generate shader code for BabylonJS
    getShader: function(scene) {
        // Create shader material
        BABYLON.Effect.ShadersStore["portalVertexShader"] = `
            precision highp float;

            // Attributes
            attribute vec3 position;
            attribute vec2 uv;

            // Uniforms
            uniform mat4 world;
            uniform mat4 viewProjection;

            // Varying
            varying vec2 vUv;
            
            void main() {
                vUv = uv;
                gl_Position = viewProjection * world * vec4(position, 1.0);
            }
        `;

        BABYLON.Effect.ShadersStore["portalFragmentShader"] = `
            precision highp float;

            // Uniforms
            uniform float iTime;
            uniform vec3 iResolution;

            // Varying
            varying vec2 vUv;
            
            #define PI 3.14159265359
            
            vec2 hash22(vec2 p) {
                vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
                p3 += dot(p3, p3.yzx+19.19);
                return fract((p3.xx+p3.yz)*p3.zy);
            }
            
            float hash11(float p) {
                return length(hash22(vec2(p)));
            }
            
            float hash21(vec2 co) {
                return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
            }
            
            mat2 rmatrix(float a) {
                float c = cos(a);
                float s = sin(a);
                return mat2(c, -s, s, c);
            }
            
            float S(float x) {
                return (3.0 * x * x - 2.0 * x * x * x);
            }
            
            float noise(vec2 pos) {
                float a = hash21(vec2(floor(pos.x), floor(pos.y)));
                float b = hash21(vec2(ceil(pos.x), floor(pos.y)));
                float c = hash21(vec2(floor(pos.x), ceil(pos.y)));
                float d = hash21(vec2(ceil(pos.x), ceil(pos.y)));
                float s1 = S(pos.x - floor(pos.x));
                float s2 = S(pos.y - floor(pos.y));
                float f = a + 
                        (b - a) * s1 +
                        (c - a) * s2 +
                        (a - b - c + d) * s1 * s2;
                return (f);
            }
            
            float onoise(in vec2 pos) {
                float n = 3.0;
                float delta = 3.1415 / 6.0;
                float sum = 0.0;
                float power = 0.5;
                for (float i = 0.0; i < 3.0; i++) {
                    sum += noise(rmatrix(delta * i) * pos) * power;
                    power *= 0.40;
                    pos *= 1.9;
                }
                return sum;
            }
            
            vec3 portalTexture(vec2 uv) {
                vec2 uv2 = uv;
                
                uv2 = vec2(length(uv), (atan(uv.y, uv.x) + PI) / 2.0 / PI);
                
                uv2.y = fract(uv2.y + uv2.x * 0.3 - iTime * 0.01);
                uv2.x = uv2.x * 1.0 + iTime * 0.3;
                
                vec3 colors[4];
                colors[0] = vec3(0.184, 0.529, 0.086);
                colors[1] = vec3(0.557, 0.890, 0.161);
                colors[2] = vec3(0.349, 0.835, 0.110);
                colors[3] = vec3(0.921, 0.980, 0.847);
                
                vec2 k = vec2(10.0);
                
                float br1 = onoise(uv2 * k);
                float br2 = onoise(vec2(uv2.x, uv2.y - 1.0) * k);
                
                float br = mix(br1, br2, uv2.y);
                
                br = min(0.99, pow(br * 1.5, 2.5));
                
                int bri = int(br / 0.25);
                
                vec3 col = colors[bri];
                
                return col;
            }
            
            void main() {
                // Convert UV coordinates to centered coordinates
                vec2 uv = (vUv * 2.0 - 1.0);
                
                // Get the portal texture color
                vec3 col = portalTexture(uv);
                
                // Output to screen
                gl_FragColor = vec4(col, 1.0);
            }
        `;

        // Create the shader material
        const shaderMaterial = new BABYLON.ShaderMaterial(
            "portalShader",
            scene,
            {
                vertex: "portal",
                fragment: "portal",
            },
            {
                attributes: ["position", "uv"],
                uniforms: ["world", "viewProjection", "iTime", "iResolution"]
            }
        );

        // Set initial values
        shaderMaterial.setVector3("iResolution", new BABYLON.Vector3(window.innerWidth, window.innerHeight, 1));
        shaderMaterial.setFloat("iTime", 0);
        
        // Enable alpha blending
        shaderMaterial.alphaMode = BABYLON.Engine.ALPHA_COMBINE;

        return shaderMaterial;
    }
};

export default PortalShader;
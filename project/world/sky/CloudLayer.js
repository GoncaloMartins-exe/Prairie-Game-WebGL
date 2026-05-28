import { CGFappearance, CGFshader, CGFtexture } from '../../lib/CGF.js';
import { MyCloudHalfSphere } from '../../primitives/MyCloudHalfSphere.js';

import {
    WORLD,
    TEXTURES,
    SHADERS
} from '../../core/SceneConstants.js';

export class CloudLayer {
    constructor(scene) {
        this.scene = scene;
        this.time = 0;

        // Same half-sphere idea as the sky, but rendered slightly closer
        // so the cloud texture appears in front of the sky dome.
        this.mesh = new MyCloudHalfSphere(scene, 160, 40, true);

        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.appearance.setDiffuse(0.0, 0.0, 0.0, 1.0);
        this.appearance.setSpecular(0.0, 0.0, 0.0, 1.0);
        this.appearance.setEmission(1.0, 1.0, 1.0, 1.0);
        this.appearance.setShininess(1.0);

        this.texture = new CGFtexture(scene, TEXTURES.CLOUDS);
        this.shader = new CGFshader(scene.gl, SHADERS.CLOUD_VERT, SHADERS.CLOUD_FRAG);

        this.appearance.setTexture(this.texture);
        this.appearance.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');

        // Mesh rotation and shader UV drift combine into a slow moving cloud layer.
        this.rotationSpeed = 0.012;
        this.alpha = 0.78;
    }

    update(dt) {
        this.time += dt ?? 0;
    }

    display() {
        const gl = this.scene.gl;

        const previousDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);
        const wasBlendEnabled = gl.isEnabled(gl.BLEND);

        this.scene.setActiveShader(this.shader);
        this.shader.setUniformsValues({
            uSampler: 0,
            uTime: this.time,
            uAlpha: this.alpha
        });

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        // Transparent sky/cloud layers should not write depth.
        gl.depthMask(false);

        this.scene.pushMatrix();

        this.scene.rotate(this.time * this.rotationSpeed, 0, 1, 0);

        // CLOUD_SCALE should be slightly smaller than SKY_SCALE.
        // Since the camera is inside the dome, smaller = visually in front.
        this.scene.scale(...WORLD.CLOUD_SCALE);

        this.appearance.apply();
        this.mesh.display();

        this.scene.popMatrix();

        this.scene.setActiveShader(this.scene.defaultShader);
        gl.depthMask(previousDepthMask);

        if (!wasBlendEnabled) {
            gl.disable(gl.BLEND);
        }
    }
}
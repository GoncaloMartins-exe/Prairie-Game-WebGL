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

        this.mesh = new MyCloudHalfSphere(scene, 160, 40, true);

        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.appearance.setDiffuse(0.0, 0.0, 0.0, 1.0);
        this.appearance.setSpecular(0.0, 0.0, 0.0, 1.0);
        this.appearance.setEmission(1.0, 1.0, 1.0, 1.0);
        this.appearance.setShininess(1.0);

        this.cloudTexture = new CGFtexture(
            scene,
            TEXTURES.CLOUDS
        );

        this.appearance.setTexture(this.cloudTexture);
        this.appearance.setTextureWrap('REPEAT', 'REPEAT');

        this.shader = new CGFshader(
            scene.gl,
            SHADERS.CLOUD_VERT,
            SHADERS.CLOUD_FRAG
        );

        this.shader.setUniformsValues({
            uSampler: 0,
            uTime: 0.0,
            uAlpha: 0.34
        });
    }

    update(dt) {
        this.time += dt;
    }

    display() {
        const gl = this.scene.gl;

        this.scene.setActiveShader(this.shader);
        this.shader.setUniformsValues({
            uTime: this.time
        });

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);

        this.scene.pushMatrix();

        this.scene.scale(...WORLD.CLOUD_SCALE);

        this.appearance.apply();
        this.mesh.display();

        this.scene.popMatrix();

        gl.depthMask(true);
        gl.disable(gl.BLEND);

        this.scene.setActiveShader(this.scene.defaultShader);
    }
}

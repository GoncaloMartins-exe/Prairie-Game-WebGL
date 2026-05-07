import { CGFappearance, CGFshader } from '../../lib/CGF.js';
import { MyHalfSphere } from '../../primitives/MyHalfSphere.js';

import {
    WORLD,
    SHADERS
} from '../../core/SceneConstants.js';

export class SkyDome {
    constructor(scene) {
        this.scene = scene;
        this.mesh = new MyHalfSphere(scene, 96, 40, true);

        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.appearance.setDiffuse(0.0, 0.0, 0.0, 1.0);
        this.appearance.setSpecular(0.0, 0.0, 0.0, 1.0);
        this.appearance.setEmission(1.0, 1.0, 1.0, 1.0);
        this.appearance.setShininess(1.0);

        this.shader = new CGFshader(
            scene.gl,
            SHADERS.SKY_VERT,
            SHADERS.SKY_FRAG
        );
    }

    update(dt) {}

    display() {
        this.scene.setActiveShader(this.shader);

        this.scene.pushMatrix();

        this.scene.scale(...WORLD.SKY_SCALE);

        this.appearance.apply();
        this.mesh.display();

        this.scene.popMatrix();

        this.scene.setActiveShader(this.scene.defaultShader);
    }
}

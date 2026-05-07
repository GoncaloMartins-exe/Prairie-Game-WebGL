import { CGFappearance } from '../../lib/CGF.js';
import { MyHalfSphere } from '../../primitives/MyHalfSphere.js';

export class SkyDome {
    constructor(scene) {
        this.scene = scene;
        this.mesh = new MyHalfSphere(scene, 64, 32, true);

        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.appearance.setDiffuse(0.0, 0.0, 0.0, 1.0);
        this.appearance.setSpecular(0.0, 0.0, 0.0, 1.0);
        this.appearance.setEmission(1.0, 1.0, 1.0, 1.0);
        this.appearance.setShininess(1.0);
        this.appearance.loadTexture('assets/textures/sky.jpg');
        this.appearance.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');
    }

    update(dt) {}

    display() {
        this.scene.pushMatrix();
        this.scene.scale(100, 60, 100);
        this.appearance.apply();
        this.mesh.display();
        this.scene.popMatrix();
    }
}
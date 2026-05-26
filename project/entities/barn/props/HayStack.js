import { CGFappearance } from '../../../lib/CGF.js';
import { MyCube } from '../../../primitives/MyCube.js';
import { TEXTURES } from '../../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class HayStack {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.hay = new CGFappearance(scene);
        this.hay.setAmbient(0.45, 0.34, 0.10, 1.0);
        this.hay.setDiffuse(0.88, 0.68, 0.22, 1.0);
        this.hay.setSpecular(0.05, 0.04, 0.02, 1.0);
        this.hay.setShininess(5.0);
        loadTextureIfAvailable(this.hay, TEXTURES?.BARN?.HAY ?? TEXTURES?.BARN?.STRAW);

        this.band = new CGFappearance(scene);
        this.band.setAmbient(0.12, 0.08, 0.04, 1.0);
        this.band.setDiffuse(0.32, 0.20, 0.08, 1.0);
        this.band.setSpecular(0.02, 0.01, 0.01, 1.0);
        this.band.setShininess(5.0);
        loadTextureIfAvailable(this.band, TEXTURES?.BARN?.ROPE);
    }

    display() {
        const s = this.scene;

        s.pushMatrix();
        s.translate(0, 0.45, 0);
        s.scale(1.4, 0.9, 0.9);
        this.hay.apply();
        this.cube.display();
        s.popMatrix();

        this.drawBand(-0.35);
        this.drawBand(0.35);
    }

    drawBand(x) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, 0.48, 0);
        s.scale(0.08, 0.95, 0.95);
        this.band.apply();
        this.cube.display();
        s.popMatrix();
    }
}

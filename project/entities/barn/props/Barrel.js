import { CGFappearance } from '../../../lib/CGF.js';
import { MyCube } from '../../../primitives/MyCube.js';
import { TEXTURES } from '../../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class Barrel {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.wood = new CGFappearance(scene);
        this.wood.setAmbient(0.18, 0.10, 0.05, 1.0);
        this.wood.setDiffuse(0.43, 0.24, 0.11, 1.0);
        this.wood.setSpecular(0.04, 0.03, 0.02, 1.0);
        this.wood.setShininess(8.0);
        loadTextureIfAvailable(this.wood, TEXTURES?.BARN?.BARREL ?? TEXTURES?.BARN?.PLANKS);

        this.metal = new CGFappearance(scene);
        this.metal.setAmbient(0.18, 0.18, 0.18, 1.0);
        this.metal.setDiffuse(0.42, 0.42, 0.40, 1.0);
        this.metal.setSpecular(0.35, 0.35, 0.35, 1.0);
        this.metal.setShininess(30.0);
        loadTextureIfAvailable(this.metal, TEXTURES?.BARN?.METAL);
    }

    display() {
        const s = this.scene;

        s.pushMatrix();
        s.translate(0, 0.65, 0);
        s.scale(0.75, 1.3, 0.75);
        this.wood.apply();
        this.cube.display();
        s.popMatrix();

        this.drawBand(0.25);
        this.drawBand(0.65);
        this.drawBand(1.05);
    }

    drawBand(y) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(0, y, 0);
        s.scale(0.82, 0.08, 0.82);
        this.metal.apply();
        this.cube.display();
        s.popMatrix();
    }
}

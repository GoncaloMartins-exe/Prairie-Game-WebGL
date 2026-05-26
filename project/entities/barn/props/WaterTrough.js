import { CGFappearance } from '../../../lib/CGF.js';
import { MyCube } from '../../../primitives/MyCube.js';
import { TEXTURES } from '../../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class WaterTrough {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.wood = new CGFappearance(scene);
        this.wood.setAmbient(0.15, 0.09, 0.05, 1.0);
        this.wood.setDiffuse(0.38, 0.22, 0.11, 1.0);
        this.wood.setSpecular(0.03, 0.02, 0.01, 1.0);
        this.wood.setShininess(7.0);
        loadTextureIfAvailable(this.wood, TEXTURES?.BARN?.WATER_TROUGH ?? TEXTURES?.BARN?.PLANKS);

        this.water = new CGFappearance(scene);
        this.water.setAmbient(0.05, 0.12, 0.18, 1.0);
        this.water.setDiffuse(0.10, 0.35, 0.55, 1.0);
        this.water.setSpecular(0.45, 0.55, 0.65, 1.0);
        this.water.setEmission(0.01, 0.03, 0.04, 1.0);
        this.water.setShininess(60.0);
        loadTextureIfAvailable(this.water, TEXTURES?.BARN?.WATER);
    }

    display() {
        this.drawWood(0, 0.25, 0, 2.4, 0.18, 0.7);
        this.drawWood(0, 0.65, -0.42, 2.4, 0.7, 0.16);
        this.drawWood(0, 0.65, 0.42, 2.4, 0.7, 0.16);
        this.drawWood(-1.15, 0.65, 0, 0.16, 0.7, 0.7);
        this.drawWood(1.15, 0.65, 0, 0.16, 0.7, 0.7);

        const s = this.scene;
        s.pushMatrix();
        s.translate(0, 0.78, 0);
        s.scale(2.05, 0.03, 0.48);
        this.water.apply();
        this.cube.display();
        s.popMatrix();
    }

    drawWood(x, y, z, sx, sy, sz) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(sx, sy, sz);
        this.wood.apply();
        this.cube.display();
        s.popMatrix();
    }
}

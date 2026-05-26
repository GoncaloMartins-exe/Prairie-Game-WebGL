import { CGFappearance } from '../../../lib/CGF.js';
import { MyCube } from '../../../primitives/MyCube.js';
import { TEXTURES } from '../../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class Crate {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.wood = new CGFappearance(scene);
        this.wood.setAmbient(0.20, 0.12, 0.06, 1.0);
        this.wood.setDiffuse(0.50, 0.32, 0.15, 1.0);
        this.wood.setSpecular(0.04, 0.03, 0.02, 1.0);
        this.wood.setShininess(8.0);
        loadTextureIfAvailable(this.wood, TEXTURES?.BARN?.CRATE ?? TEXTURES?.BARN?.PLANKS);

        this.darkWood = new CGFappearance(scene);
        this.darkWood.setAmbient(0.08, 0.04, 0.02, 1.0);
        this.darkWood.setDiffuse(0.25, 0.12, 0.05, 1.0);
        this.darkWood.setSpecular(0.02, 0.01, 0.01, 1.0);
        this.darkWood.setShininess(6.0);
        loadTextureIfAvailable(this.darkWood, TEXTURES?.BARN?.TRIM ?? TEXTURES?.BARN?.PLANKS);
    }

    display(size = 1.0) {
        const s = this.scene;

        s.pushMatrix();
        s.translate(0, size / 2, 0);
        s.scale(size, size, size);
        this.wood.apply();
        this.cube.display();
        s.popMatrix();

        this.drawStrap(0, size + 0.02, 0, size * 1.05, size * 0.08, size * 0.08);
        this.drawStrap(0, size / 2, size / 2 + 0.03, size * 1.05, size * 0.08, size * 0.08);
        this.drawStrap(size / 2 + 0.03, size / 2, 0, size * 0.08, size * 0.08, size * 1.05);
        this.drawStrap(-size / 2 - 0.03, size / 2, 0, size * 0.08, size * 0.08, size * 1.05);
    }

    drawStrap(x, y, z, sx, sy, sz) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(sx, sy, sz);
        this.darkWood.apply();
        this.cube.display();
        s.popMatrix();
    }
}

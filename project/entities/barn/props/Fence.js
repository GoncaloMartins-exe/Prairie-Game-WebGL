import { CGFappearance } from '../../../lib/CGF.js';
import { MyCube } from '../../../primitives/MyCube.js';
import { TEXTURES } from '../../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class Fence {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.18, 0.11, 0.06, 1.0);
        this.material.setDiffuse(0.44, 0.28, 0.14, 1.0);
        this.material.setSpecular(0.03, 0.02, 0.01, 1.0);
        this.material.setShininess(7.0);
        loadTextureIfAvailable(this.material, TEXTURES?.BARN?.FENCE ?? TEXTURES?.BARN?.PLANKS);
    }

    display(sectionCount = 5) {
        for (let i = 0; i < sectionCount; i++) {
            this.drawPost(i * 1.3, 0, 0);
        }

        this.drawRail((sectionCount - 1) * 0.65, 0.75, 0, sectionCount * 1.3);
        this.drawRail((sectionCount - 1) * 0.65, 1.15, 0, sectionCount * 1.3);
    }

    drawPost(x, y, z) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, 0.55, z);
        s.scale(0.18, 1.1, 0.18);
        this.material.apply();
        this.cube.display();
        s.popMatrix();
    }

    drawRail(x, y, z, length) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(length, 0.16, 0.12);
        this.material.apply();
        this.cube.display();
        s.popMatrix();
    }
}

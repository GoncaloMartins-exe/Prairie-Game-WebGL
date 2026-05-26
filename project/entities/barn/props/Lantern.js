import { CGFappearance } from '../../../lib/CGF.js';
import { MyCube } from '../../../primitives/MyCube.js';
import { TEXTURES } from '../../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class Lantern {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.metal = new CGFappearance(scene);
        this.metal.setAmbient(0.08, 0.08, 0.08, 1.0);
        this.metal.setDiffuse(0.18, 0.18, 0.17, 1.0);
        this.metal.setSpecular(0.30, 0.30, 0.28, 1.0);
        this.metal.setShininess(30.0);
        loadTextureIfAvailable(this.metal, TEXTURES?.BARN?.METAL);

        this.glow = new CGFappearance(scene);
        this.glow.setAmbient(0.9, 0.55, 0.18, 1.0);
        this.glow.setDiffuse(1.0, 0.65, 0.25, 1.0);
        this.glow.setSpecular(0.4, 0.25, 0.1, 1.0);
        this.glow.setEmission(0.6, 0.35, 0.08, 1.0);
        this.glow.setShininess(20.0);
        loadTextureIfAvailable(this.glow, TEXTURES?.BARN?.LANTERN_GLASS ?? TEXTURES?.BARN?.GLASS);
    }

    display() {
        const s = this.scene;

        s.pushMatrix();
        s.scale(0.28, 0.42, 0.18);
        this.glow.apply();
        this.cube.display();
        s.popMatrix();

        this.drawMetal(0, 0.28, 0, 0.34, 0.08, 0.22);
        this.drawMetal(0, -0.28, 0, 0.34, 0.08, 0.22);
        this.drawMetal(0, 0.48, 0, 0.12, 0.25, 0.08);
        this.drawMetal(-0.18, 0, 0, 0.05, 0.48, 0.05);
        this.drawMetal(0.18, 0, 0, 0.05, 0.48, 0.05);
    }

    drawMetal(x, y, z, sx, sy, sz) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(sx, sy, sz);
        this.metal.apply();
        this.cube.display();
        s.popMatrix();
    }
}

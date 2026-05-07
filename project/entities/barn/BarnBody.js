import { CGFappearance } from '../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { BARN, TEXTURES } from '../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class BarnBody {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.32, 0.14, 0.08, 1.0);
        this.material.setDiffuse(0.55, 0.23, 0.12, 1.0);
        this.material.setSpecular(0.08, 0.05, 0.03, 1.0);
        this.material.setShininess(8.0);
        loadTextureIfAvailable(this.material, TEXTURES?.BARN?.WALL);

        this.facadeMaterial = new CGFappearance(scene);
        this.facadeMaterial.setAmbient(0.36, 0.16, 0.09, 1.0);
        this.facadeMaterial.setDiffuse(0.62, 0.27, 0.14, 1.0);
        this.facadeMaterial.setSpecular(0.08, 0.05, 0.03, 1.0);
        this.facadeMaterial.setShininess(8.0);
        loadTextureIfAvailable(this.facadeMaterial, TEXTURES?.BARN?.WALL);
    }

    display() {
        const s = this.scene;
        const w = BARN.WIDTH;
        const h = BARN.WALL_HEIGHT;
        const d = BARN.DEPTH;

        s.pushMatrix();
        s.translate(0, h / 2, 0);
        s.scale(w, h, d);
        this.material.apply();
        this.cube.display();
        s.popMatrix();

        // Front facade is kept as a separate overlay so doors and windows can stay flat-mounted.
        if (BARN.FRONT_FACADE_ENABLED !== false) {
            const facadeDepth = BARN.FRONT_FACADE_DEPTH ?? 0.35;
            const facadeWidthExtra = BARN.FRONT_FACADE_WIDTH_EXTRA ?? 0.8;
            const facadeHeightExtra = BARN.FRONT_FACADE_HEIGHT_EXTRA ?? 0.25;

            s.pushMatrix();
            s.translate(0, (h + facadeHeightExtra) / 2, d / 2 + facadeDepth / 2 - 0.01);
            s.scale(w + facadeWidthExtra, h + facadeHeightExtra, facadeDepth);
            this.facadeMaterial.apply();
            this.cube.display();
            s.popMatrix();
        }
    }
}

import { CGFappearance } from '../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { BARN, TEXTURES } from '../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class BarnSign {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.boardMaterial = new CGFappearance(scene);
        this.boardMaterial.setAmbient(0.20, 0.12, 0.06, 1.0);
        this.boardMaterial.setDiffuse(0.48, 0.30, 0.14, 1.0);
        this.boardMaterial.setSpecular(0.04, 0.03, 0.02, 1.0);
        this.boardMaterial.setShininess(8.0);
        loadTextureIfAvailable(this.boardMaterial, TEXTURES?.BARN?.SIGN ?? TEXTURES?.BARN?.PLANKS);

        this.trimMaterial = new CGFappearance(scene);
        this.trimMaterial.setAmbient(0.08, 0.04, 0.02, 1.0);
        this.trimMaterial.setDiffuse(0.25, 0.12, 0.05, 1.0);
        this.trimMaterial.setSpecular(0.02, 0.01, 0.01, 1.0);
        this.trimMaterial.setShininess(6.0);
        loadTextureIfAvailable(this.trimMaterial, TEXTURES?.BARN?.TRIM ?? TEXTURES?.BARN?.PLANKS);

        this.ropeMaterial = new CGFappearance(scene);
        this.ropeMaterial.setAmbient(0.26, 0.19, 0.10, 1.0);
        this.ropeMaterial.setDiffuse(0.55, 0.41, 0.22, 1.0);
        this.ropeMaterial.setSpecular(0.02, 0.015, 0.01, 1.0);
        this.ropeMaterial.setShininess(4.0);
        loadTextureIfAvailable(this.ropeMaterial, TEXTURES?.BARN?.ROPE);
    }

    display() {
        const signWidth = BARN.SIGN_WIDTH ?? 3.7;
        const signHeight = BARN.SIGN_HEIGHT ?? 0.85;
        const y = BARN.SIGN_Y ?? (BARN.WALL_HEIGHT - 0.85);
        const z = BARN.DEPTH / 2 + (BARN.FRONT_FACADE_DEPTH ?? 0) + 0.09;
        this.displayAt(0, y, z, signWidth, signHeight, 'front', true);
    }

    displayAt(x, y, z, width, height, orientation = 'front', hangingRopes = false) {
        const s = this.scene;

        s.pushMatrix();
        s.translate(x, y, z);
        if (orientation === 'left') s.rotate(Math.PI / 2, 0, 1, 0);
        if (orientation === 'right') s.rotate(-Math.PI / 2, 0, 1, 0);
        if (orientation === 'back') s.rotate(Math.PI, 0, 1, 0);

        s.pushMatrix();
        s.scale(width, height, 0.08);
        this.boardMaterial.apply();
        this.cube.display();
        s.popMatrix();

        // Simplified text strokes avoid adding font rendering just for a distant sign.
        this.drawLine(0, 0.14, 0.07, width * 0.72, 0.06, this.trimMaterial);
        this.drawLine(0, -0.12, 0.07, width * 0.52, 0.05, this.trimMaterial);

        this.drawLine(0, height / 2, 0.08, width + 0.15, 0.06, this.trimMaterial);
        this.drawLine(0, -height / 2, 0.08, width + 0.15, 0.06, this.trimMaterial);
        this.drawVerticalLine(-width / 2, 0, 0.08, 0.06, height + 0.15, this.trimMaterial);
        this.drawVerticalLine(width / 2, 0, 0.08, 0.06, height + 0.15, this.trimMaterial);

        if (hangingRopes) {
            this.drawVerticalLine(-width * 0.38, height / 2 + 0.28, 0.02, 0.04, 0.55, this.ropeMaterial);
            this.drawVerticalLine(width * 0.38, height / 2 + 0.28, 0.02, 0.04, 0.55, this.ropeMaterial);
        }

        s.popMatrix();
    }

    drawLine(x, y, z, sx, sy, material) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(sx, sy, 0.04);
        material.apply();
        this.cube.display();
        s.popMatrix();
    }

    drawVerticalLine(x, y, z, sx, sy, material) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(sx, sy, 0.04);
        material.apply();
        this.cube.display();
        s.popMatrix();
    }
}

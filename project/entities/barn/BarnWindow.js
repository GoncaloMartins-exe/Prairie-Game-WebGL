import { CGFappearance } from '../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { BARN, TEXTURES } from '../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class BarnWindow {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.glassMaterial = new CGFappearance(scene);
        this.glassMaterial.setAmbient(0.08, 0.14, 0.18, 1.0);
        this.glassMaterial.setDiffuse(0.18, 0.32, 0.40, 1.0);
        this.glassMaterial.setSpecular(0.45, 0.55, 0.60, 1.0);
        this.glassMaterial.setEmission(0.02, 0.04, 0.05, 1.0);
        this.glassMaterial.setShininess(40.0);
        loadTextureIfAvailable(this.glassMaterial, TEXTURES?.BARN?.GLASS);

        this.frameMaterial = new CGFappearance(scene);
        this.frameMaterial.setAmbient(0.10, 0.05, 0.025, 1.0);
        this.frameMaterial.setDiffuse(0.32, 0.15, 0.07, 1.0);
        this.frameMaterial.setSpecular(0.03, 0.02, 0.01, 1.0);
        this.frameMaterial.setShininess(8.0);
        loadTextureIfAvailable(this.frameMaterial, TEXTURES?.BARN?.TRIM ?? TEXTURES?.BARN?.PLANKS);
    }

    display(x, y, z, orientation = 'front', width = BARN.WINDOW_WIDTH, height = BARN.WINDOW_HEIGHT) {
        const s = this.scene;

        s.pushMatrix();
        s.translate(x, y, z);

        // The frame is built in local +Z, then rotated so that offset always points outward.
        if (orientation === 'left') s.rotate(-Math.PI / 2, 0, 1, 0);
        if (orientation === 'right') s.rotate(Math.PI / 2, 0, 1, 0);
        if (orientation === 'back') s.rotate(Math.PI, 0, 1, 0);

        // Small surface offset avoids z-fighting between frame, glass, and wall.
        s.translate(0, 0, BARN.WINDOW_SURFACE_OFFSET ?? 0.045);

        const w = width ?? 1.5;
        const h = height ?? 1.5;
        const t = BARN.WINDOW_FRAME_THICKNESS ?? 0.10;

        s.pushMatrix();
        s.translate(0, 0, 0.015);
        s.scale(w, h, 0.035);
        this.glassMaterial.apply();
        this.cube.display();
        s.popMatrix();

        this.drawFramePiece(0, h / 2, w + t * 2, t, 0.09);
        this.drawFramePiece(0, -h / 2, w + t * 2, t, 0.09);
        this.drawFramePiece(-w / 2, 0, t, h + t * 2, 0.09);
        this.drawFramePiece(w / 2, 0, t, h + t * 2, 0.09);

        this.drawFramePiece(0, 0, t, h, 0.10);
        this.drawFramePiece(0, 0, w, t, 0.10);

        this.drawFramePiece(0, -h / 2 - 0.18, w + 0.45, t * 0.9, 0.14);

        s.popMatrix();
    }

    drawFramePiece(x, y, sx, sy, sz) {
        const s = this.scene;

        s.pushMatrix();
        s.translate(x, y, 0.075);
        s.scale(sx, sy, sz);
        this.frameMaterial.apply();
        this.cube.display();
        s.popMatrix();
    }
}

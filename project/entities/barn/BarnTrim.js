import { CGFappearance } from '../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { BARN, TEXTURES } from '../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class BarnTrim {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.08, 0.04, 0.02, 1.0);
        this.material.setDiffuse(0.25, 0.12, 0.055, 1.0);
        this.material.setSpecular(0.02, 0.015, 0.01, 1.0);
        this.material.setShininess(6.0);
        loadTextureIfAvailable(this.material, TEXTURES?.BARN?.TRIM ?? TEXTURES?.BARN?.PLANKS);
    }

    display() {
        const w = BARN.WIDTH;
        const d = BARN.DEPTH;
        const h = BARN.WALL_HEIGHT;
        const roofH = BARN.ROOF_HEIGHT;

        const t = BARN.TRIM_THICKNESS ?? 0.15;
        const corner = BARN.CORNER_BEAM_WIDTH ?? t;

        const frontZ = d / 2 + (BARN.FRONT_FACADE_DEPTH ?? 0) + 0.08;
        const backZ = -d / 2 - 0.08;

        // Only structural trim is drawn here; decorative props live in BarnProps.

        this.drawBeam(-w / 2, h / 2, frontZ, corner, h, corner);
        this.drawBeam( w / 2, h / 2, frontZ, corner, h, corner);

        this.drawBeam(-w / 2, h / 2, backZ, corner, h, corner);
        this.drawBeam( w / 2, h / 2, backZ, corner, h, corner);

        this.drawBeam(-w / 2 - 0.06, h - 0.1, 0, t, t, d);
        this.drawBeam( w / 2 + 0.06, h - 0.1, 0, t, t, d);

        this.drawBeam(0, h + roofH + 0.05, 0, t * 1.5, t * 1.5, d + 0.8);

        const gableY = h + roofH * 0.48;
        const diagLen = Math.sqrt((w * 0.48) ** 2 + (roofH * 0.8) ** 2);
        const angle = Math.atan2(roofH * 0.8, w * 0.48);

        this.drawRotatedBeam(
            -w * 0.23,
            gableY,
            frontZ + 0.03,
            diagLen,
            t * 0.8,
            t,
            angle
        );

        this.drawRotatedBeam(
            w * 0.23,
            gableY,
            frontZ + 0.03,
            diagLen,
            t * 0.8,
            t,
            -angle
        );
    }

    drawBeam(x, y, z, sx, sy, sz) {
        const s = this.scene;

        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(sx, sy, sz);
        this.material.apply();
        this.cube.display();
        s.popMatrix();
    }

    drawRotatedBeam(x, y, z, sx, sy, sz, angleZ) {
        const s = this.scene;

        s.pushMatrix();
        s.translate(x, y, z);
        s.rotate(angleZ, 0, 0, 1);
        s.scale(sx, sy, sz);
        this.material.apply();
        this.cube.display();
        s.popMatrix();
    }
}

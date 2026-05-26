import { CGFappearance } from '../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { BARN, TEXTURES } from '../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class BarnStable {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.wood = new CGFappearance(scene);
        this.wood.setAmbient(0.13, 0.075, 0.035, 1.0);
        this.wood.setDiffuse(0.36, 0.21, 0.10, 1.0);
        this.wood.setSpecular(0.035, 0.025, 0.015, 1.0);
        this.wood.setShininess(7.0);
        loadTextureIfAvailable(this.wood, TEXTURES?.BARN?.FENCE ?? TEXTURES?.BARN?.PLANKS);

        this.roof = new CGFappearance(scene);
        this.roof.setAmbient(0.11, 0.065, 0.04, 1.0);
        this.roof.setDiffuse(0.24, 0.13, 0.07, 1.0);
        this.roof.setSpecular(0.05, 0.035, 0.025, 1.0);
        this.roof.setShininess(12.0);
        loadTextureIfAvailable(this.roof, TEXTURES?.BARN?.ROOF);

        this.straw = new CGFappearance(scene);
        this.straw.setAmbient(0.38, 0.27, 0.09, 1.0);
        this.straw.setDiffuse(0.78, 0.58, 0.18, 1.0);
        this.straw.setSpecular(0.04, 0.03, 0.015, 1.0);
        this.straw.setShininess(5.0);
        loadTextureIfAvailable(this.straw, TEXTURES?.BARN?.STRAW);
    }

    display() {
        if (BARN.STABLE_ENABLED === false) return;

        const side = (BARN.STABLE_SIDE ?? 'RIGHT') === 'LEFT' ? -1 : 1;
        const x0 = side * (BARN.WIDTH / 2 + BARN.STABLE_WIDTH / 2);
        const z0 = BARN.STABLE_BACK_OFFSET ?? 0;
        const stableW = BARN.STABLE_WIDTH ?? 7.5;
        const stableD = BARN.STABLE_DEPTH ?? BARN.DEPTH;
        const roofHighY = BARN.STABLE_ROOF_HIGH_Y ?? 4.15;
        const roofLowY = BARN.STABLE_ROOF_LOW_Y ?? 2.65;
        const postH = BARN.STABLE_POST_HEIGHT ?? 3.0;
        const postT = BARN.STABLE_POST_THICKNESS ?? 0.22;
        const overhang = BARN.STABLE_ROOF_OVERHANG ?? 0.5;

        this.drawBox(
            x0,
            BARN.STABLE_STRAW_FLOOR_Y ?? 0.025,
            z0,
            stableW,
            BARN.STABLE_STRAW_FLOOR_THICKNESS ?? 0.04,
            stableD,
            this.straw
        );

        const roofAngle = Math.atan2(roofHighY - roofLowY, stableW);
        const roofCenterY = (roofHighY + roofLowY) / 2;
        const roofCenterX = side * (BARN.WIDTH / 2 + stableW / 2);
        this.drawRotatedBox(
            roofCenterX,
            roofCenterY,
            z0,
            stableW + overhang * 2,
            BARN.STABLE_ROOF_THICKNESS ?? 0.16,
            stableD + overhang * 2,
            side > 0 ? -roofAngle : roofAngle,
            this.roof
        );

        const postCount = BARN.STABLE_POST_COUNT ?? 4;
        const outerX = side * (BARN.WIDTH / 2 + stableW - postT / 2);
        for (let i = 0; i < postCount; i++) {
            const ratio = postCount === 1 ? 0.5 : i / (postCount - 1);
            const z = z0 - stableD / 2 + ratio * stableD;
            this.drawBox(outerX, postH / 2, z, postT, postH, postT, this.wood);
        }

        const innerX = side * (BARN.WIDTH / 2 + postT / 2);
        this.drawBox(innerX, postH / 2, z0 - stableD / 2 + postT / 2, postT, postH, postT, this.wood);
        this.drawBox(innerX, postH / 2, z0 + stableD / 2 - postT / 2, postT, postH, postT, this.wood);

        const railLevels = BARN.STABLE_FENCE_RAIL_LEVELS ?? [0.65, 1.15];
        const railT = BARN.STABLE_FENCE_RAIL_THICKNESS ?? 0.14;
        for (const y of railLevels) {
            this.drawBox(outerX, y, z0, railT, railT, stableD, this.wood);
            this.drawBox(x0, y, z0 + stableD / 2, stableW, railT, railT, this.wood);
        }

        // Diagonal braces for a more constructed/architectural look.
        const braceLen = Math.sqrt(stableD * stableD + 1.6 * 1.6);
        this.drawSideBrace(outerX + side * 0.03, 1.45, z0, railT, braceLen, side, 0.32);
        this.drawSideBrace(outerX + side * 0.04, 1.45, z0, railT, braceLen, side, -0.32);
    }

    drawBox(x, y, z, sx, sy, sz, material) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(sx, sy, sz);
        material.apply();
        this.cube.display();
        s.popMatrix();
    }

    drawRotatedBox(x, y, z, sx, sy, sz, angleZ, material) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, y, z);
        s.rotate(angleZ, 0, 0, 1);
        s.scale(sx, sy, sz);
        material.apply();
        this.cube.display();
        s.popMatrix();
    }

    drawSideBrace(x, y, z, thickness, length, side, angleY) {
        const s = this.scene;
        s.pushMatrix();
        s.translate(x, y, z);
        s.rotate(Math.PI / 2, 0, 1, 0);
        s.rotate(angleY, 0, 0, 1);
        s.scale(length, thickness, thickness);
        this.wood.apply();
        this.cube.display();
        s.popMatrix();
    }
}

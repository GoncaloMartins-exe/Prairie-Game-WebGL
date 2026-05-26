import { DELIVERY_ZONE, TEXTURES } from '../../../core/SceneConstants.js';
import { createMaterial, resolveTexture } from '../../../rendering/MaterialFactory.js';

export class DeliveryZoneDecorations {
    constructor(scene, cube, radius) {
        this.scene = scene;
        this.cube = cube;
        this.radius = radius;

        this.stoneMaterial = createMaterial(scene, {
            ambient: [0.18, 0.17, 0.15, 1.0],
            diffuse: [0.42, 0.40, 0.36, 1.0],
            specular: [0.08, 0.08, 0.07, 1.0],
            shininess: 10.0,
            texture: resolveTexture(TEXTURES?.BARN?.GRAVEL)
        });

        this.woodMaterial = createMaterial(scene, {
            ambient: [0.13, 0.075, 0.035, 1.0],
            diffuse: [0.36, 0.21, 0.10, 1.0],
            specular: [0.035, 0.025, 0.015, 1.0],
            shininess: 7.0,
            texture: resolveTexture(TEXTURES?.BARN?.FENCE, TEXTURES?.BARN?.PLANKS)
        });
    }

    display() {
        this.displayStoneRing();
        this.displayPostRing();
    }

    displayStoneRing() {
        if (DELIVERY_ZONE.STONE_RING_ENABLED === false) return;

        const count = DELIVERY_ZONE.STONE_COUNT ?? 40;
        const ringRadius = DELIVERY_ZONE.STONE_RING_RADIUS ?? this.radius;

        for (let i = 0; i < count; i++) {
            const theta = (2 * Math.PI * i) / count;
            const jitter = Math.sin(i * 12.9898) * 0.18;

            const x = Math.cos(theta) * (ringRadius + jitter);
            const z = Math.sin(theta) * (ringRadius + jitter);

            const minR = DELIVERY_ZONE.STONE_RADIUS_MIN ?? 0.16;
            const maxR = DELIVERY_ZONE.STONE_RADIUS_MAX ?? 0.32;
            const minH = DELIVERY_ZONE.STONE_HEIGHT_MIN ?? 0.08;
            const maxH = DELIVERY_ZONE.STONE_HEIGHT_MAX ?? 0.22;
            const f = (Math.sin(i * 78.233) + 1) / 2;

            const sx = minR + (maxR - minR) * f;
            const sy = minH + (maxH - minH) * (1 - f * 0.5);
            const sz = minR + (maxR - minR) * (1 - f);

            this.drawBox(x, sy / 2, z, sx, sy, sz, theta, this.stoneMaterial);
        }
    }

    displayPostRing() {
        if (DELIVERY_ZONE.POST_RING_ENABLED === false) return;

        const count = DELIVERY_ZONE.POST_COUNT ?? 16;
        const r = DELIVERY_ZONE.POST_RING_RADIUS ?? (this.radius + 0.3);
        const postW = DELIVERY_ZONE.POST_WIDTH ?? 0.18;
        const postH = DELIVERY_ZONE.POST_HEIGHT ?? 0.75;

        for (let i = 0; i < count; i++) {
            const theta = (2 * Math.PI * i) / count;
            const x = Math.cos(theta) * r;
            const z = Math.sin(theta) * r;

            this.drawBox(x, postH / 2, z, postW, postH, postW, theta, this.woodMaterial);
        }
    }

    drawBox(x, y, z, sx, sy, sz, rotY, material) {
        this.scene.pushMatrix();
        this.scene.translate(x, y, z);
        this.scene.rotate(rotY ?? 0, 0, 1, 0);
        this.scene.scale(sx, sy, sz);
        material.apply();
        this.cube.display();
        this.scene.popMatrix();
    }
}

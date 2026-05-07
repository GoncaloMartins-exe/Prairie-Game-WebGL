import { DELIVERY_ZONE, TEXTURES } from '../../../core/SceneConstants.js';
import { createMaterial, resolveTexture } from '../../../rendering/MaterialFactory.js';
import { RingMesh } from './meshes/RingMesh.js';
import { DiskMesh } from './meshes/DiskMesh.js';

export class DeliveryZoneRing {
    constructor(scene, radius) {
        this.scene = scene;
        this.radius = radius;

        const lineWidth = DELIVERY_ZONE.LINE_WIDTH ?? 0.12;
        const innerRatio = Math.max(0.05, 1.0 - lineWidth / radius);

        this.ringMesh = new RingMesh(scene, 128, innerRatio);
        this.diskMesh = new DiskMesh(scene, 128);

        this.dirtMaterial = createMaterial(scene, {
            ambient: [0.26, 0.17, 0.09, 1.0],
            diffuse: [0.55, 0.35, 0.18, 1.0],
            specular: [0.03, 0.025, 0.02, 1.0],
            shininess: 5.0,
            texture: resolveTexture(TEXTURES?.BARN?.DIRT)
        });

        this.normalMaterial = createMaterial(scene, {
            ambient: [0.70, 0.45, 0.08, 1.0],
            diffuse: DELIVERY_ZONE.NORMAL_COLOR ?? [1.0, 0.68, 0.16, 1.0],
            specular: [0.15, 0.12, 0.04, 1.0],
            emission: DELIVERY_ZONE.NORMAL_EMISSION ?? [0.35, 0.18, 0.02, 1.0],
            shininess: 20.0
        });

        this.activeMaterial = createMaterial(scene, {
            ambient: [0.10, 0.65, 0.12, 1.0],
            diffuse: DELIVERY_ZONE.ACTIVE_COLOR ?? [0.25, 1.0, 0.28, 1.0],
            specular: [0.25, 0.35, 0.20, 1.0],
            emission: DELIVERY_ZONE.ACTIVE_EMISSION ?? [0.15, 0.65, 0.15, 1.0],
            shininess: 30.0
        });
    }

    display(positionY, isGreenFeedback, deliveryFlash, elapsed) {
        this.displayDirtPatch(positionY);
        this.displayRing(isGreenFeedback, deliveryFlash, elapsed);
    }

    displayDirtPatch(positionY) {
        if (DELIVERY_ZONE.DIRT_PATCH_ENABLED === false) return;

        const r = DELIVERY_ZONE.DIRT_PATCH_RADIUS ?? (this.radius + 0.6);
        const y = (DELIVERY_ZONE.DIRT_PATCH_Y ?? 0.018) - positionY;

        this.scene.pushMatrix();
        this.scene.translate(0, y, 0);
        this.scene.scale(r, 1, r);
        this.dirtMaterial.apply();
        this.diskMesh.display();
        this.scene.popMatrix();
    }

    displayRing(isGreenFeedback, deliveryFlash, elapsed) {
        const ringPulse = isGreenFeedback && DELIVERY_ZONE.PULSE_ENABLED !== false
            ? 1.0 + Math.sin(elapsed * (DELIVERY_ZONE.PULSE_SPEED ?? 3.0)) * (DELIVERY_ZONE.PULSE_AMPLITUDE ?? 0.08)
            : 1.0;

        const activeScale = isGreenFeedback ? (DELIVERY_ZONE.ACTIVE_SCALE ?? 1.035) : 1.0;
        const burstScale = 1.0 + deliveryFlash * 0.32;

        this.scene.pushMatrix();
        this.scene.scale(
            this.radius * ringPulse * activeScale * burstScale,
            1,
            this.radius * ringPulse * activeScale * burstScale
        );

        if (isGreenFeedback) {
            this.activeMaterial.apply();
        } else {
            this.normalMaterial.apply();
        }

        this.ringMesh.display();
        this.scene.popMatrix();
    }
}

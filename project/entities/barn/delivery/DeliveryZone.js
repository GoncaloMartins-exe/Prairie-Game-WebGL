import { MyCube } from '../../../primitives/MyCube.js';
import { DELIVERY_ZONE } from '../../../core/SceneConstants.js';
import { anchoredPositionOnTerrain, scalePositionXZ } from '../../../core/WorldLayout.js';
import { DeliveryZoneRing } from './DeliveryZoneRing.js';
import { DeliveryZoneDecorations } from './DeliveryZoneDecorations.js';
import { DeliveryZoneAura } from './DeliveryZoneAura.js';

/**
 * Visual and geometric representation of the hay delivery area.
 *
 * This class intentionally does not modify HP or wagon cargo. Gameplay rules are
 * handled by GameplaySystem; the zone only reports intersection state and renders
 * feedback for active/delivered states.
 */
export class DeliveryZone {
    constructor(scene, position = DELIVERY_ZONE.POSITION, radius = DELIVERY_ZONE.RADIUS) {
        this.scene = scene;
        this.basePosition = position;
        this.position = scalePositionXZ(position);
        this.radius = radius;
        this.active = false;
        this.visible = true;
        this.elapsed = 0;

        this.deliveryFlashTime = 0;
        this.deliveryFlashDuration = DELIVERY_ZONE.DELIVERY_FLASH_DURATION ?? 1.25;

        const cube = new MyCube(scene);
        this.ring = new DeliveryZoneRing(scene, radius);
        this.decorations = new DeliveryZoneDecorations(scene, cube, radius);
        this.aura = new DeliveryZoneAura(scene, radius);
    }

    /** Advances visual timers. Occupancy is set externally by gameplay logic. */
    update(dt) {
        const delta = dt ?? 0;
        this.elapsed += delta;
        this.deliveryFlashTime = Math.max(0, this.deliveryFlashTime - delta);
    }

    setActive(active) {
        this.active = Boolean(active);
    }

    /** Aligns the zone anchor with the current terrain and map scale. */
    alignToTerrain() {
        this.position = anchoredPositionOnTerrain(this.scene, this.basePosition);
    }

    /** Starts a short visual flash after successful cargo delivery. */
    triggerDeliveryFeedback() {
        this.deliveryFlashTime = this.deliveryFlashDuration;
    }

    isCollidable() {
        return true;
    }

    getPosition() {
        return this.position;
    }

    getCollisionRadius() {
        return this.radius;
    }

    contains(position, extraRadius = 0) {
        if (!position) return false;

        const dx = position[0] - this.position[0];
        const dz = position[2] - this.position[2];
        return Math.sqrt(dx * dx + dz * dz) <= this.radius + extraRadius;
    }

    intersects(entity) {
        if (!entity || typeof entity.getPosition !== 'function') return false;

        const extraRadius = typeof entity.getCollisionRadius === 'function'
            ? entity.getCollisionRadius()
            : 0;

        return this.contains(entity.getPosition(), extraRadius);
    }

    getDeliveryFlash() {
        if (this.deliveryFlashDuration <= 0) return 0;
        return this.deliveryFlashTime / this.deliveryFlashDuration;
    }

    display() {
        if (!this.visible) return;

        const deliveryFlash = this.getDeliveryFlash();
        const isGreenFeedback = this.active || deliveryFlash > 0;

        this.scene.pushMatrix();
        this.scene.translate(...this.position);

        this.ring.display(this.position[1], isGreenFeedback, deliveryFlash, this.elapsed);
        this.decorations.display();
        this.aura.display({ elapsed: this.elapsed, active: this.active, deliveryFlash });

        this.scene.popMatrix();
    }
}

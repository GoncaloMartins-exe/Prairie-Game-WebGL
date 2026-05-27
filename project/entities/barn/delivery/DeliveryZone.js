import { MyCube } from '../../../primitives/MyCube.js';
import { DELIVERY_ZONE } from '../../../core/SceneConstants.js';
import { DeliveryZoneRing } from './DeliveryZoneRing.js';
import { DeliveryZoneDecorations } from './DeliveryZoneDecorations.js';
import { DeliveryZoneAura } from './DeliveryZoneAura.js';

export class DeliveryZone {
    constructor(scene, position = DELIVERY_ZONE.POSITION, radius = DELIVERY_ZONE.RADIUS) {
        this.scene = scene;
        this.position = position;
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

    update(dt, wagon = null) {
        const delta = dt ?? 0;
        this.elapsed += delta;
        this.deliveryFlashTime = Math.max(0, this.deliveryFlashTime - delta);

        if (wagon && this.intersects(wagon)) {
            if (wagon.hayBalesCount > 0) {
                const balesToDeliver = wagon.hayBalesCount;

                if (this.scene.gameState.registerDeliveredBales) {
                    this.scene.gameState.registerDeliveredBales(balesToDeliver);
                } else {
                    this.scene.gameState.deliveredBales += balesToDeliver;
                }

                if (this.scene.gameState.restoreHealth) {
                    const hpPerBale = 25; 
                    this.scene.gameState.restoreHealth(hpPerBale * balesToDeliver);
                }

                wagon.hayBalesCount = 0;

                this.triggerDeliveryFeedback();
            }
        }
    }

    setActive(active) {
        this.active = Boolean(active);
    }

    triggerDeliveryFeedback() {
        // Delivery feedback is transient; setActive() remains the source of zone occupancy.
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

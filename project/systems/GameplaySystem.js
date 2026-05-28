import { HAY_BALE, GAMEPLAY } from '../core/SceneConstants.js';

/**
 * Coordinates game rules that are independent from rendering: HP decay, hay bale
 * pickup/drop, delivery rewards, collectable respawning, and visibility feedback.
 */
export class GameplaySystem {
    constructor(gameState, config = {}) {
        this.gameState = gameState;
        this.hpLossPerSecond = config.hpLossPerSecond ?? GAMEPLAY.HP_LOSS_PER_SECOND ?? 1;
        this.pickupRadius = config.pickupRadius ?? HAY_BALE.PICKUP_RADIUS ?? 3.2;
        this.visibleRadius = config.visibleRadius ?? HAY_BALE.VISIBLE_RADIUS ?? 35;
        this.revealOnlyNearWagon = config.revealOnlyNearWagon ?? HAY_BALE.REVEAL_ONLY_NEAR_WAGON ?? false;
        this.respawnDelay = config.respawnDelay ?? HAY_BALE.RESPAWN_DELAY ?? 0.6;
        this.pendingRespawns = [];
    }

    /** Clears delayed respawn requests, usually when the game resets. */
    clearPendingRespawns() {
        this.pendingRespawns = [];
    }

    /** Runs one gameplay step using the scene-owned entities passed by reference. */
    update(context = {}) {
        const {
            wagon,
            deliveryZone,
            hayBales = [],
            rocks = [],
            arrowMarkers = [],
            dt = 0,
            input = {},
            terrainHeightAt = () => 0,
            collisionSystem = null,
            spawnSystem = null
        } = context;

        this.updateHayBaleVisibilityAndMarkers(wagon, hayBales, arrowMarkers, dt);

        if (!this.gameState?.isRunning?.()) {
            deliveryZone?.setActive(false);
            return;
        }

        this.updatePendingHayRespawns(dt, hayBales, arrowMarkers, rocks, spawnSystem);
        if (dt > 0) this.gameState.tick(dt, this.hpLossPerSecond);
        if (!wagon) return;

        if (input.pickupPressed) {
            this.pickupNearestBale(wagon, hayBales);
        }

        if (input.dropPressed) {
            this.handleDropOrDelivery(wagon, deliveryZone, hayBales, arrowMarkers, terrainHeightAt, collisionSystem);
        }

        this.updateDelivery(wagon, deliveryZone);
    }

    /**
     * Updates bale visibility and arrow animation.
     *
     * Nearby-only visibility can be enabled from constants. With it disabled,
     * active world bales stay visible across the whole terrain while their arrow
     * markers still provide long-distance guidance.
     */
    updateHayBaleVisibilityAndMarkers(wagon, hayBales, arrowMarkers, dt) {
        for (const bale of hayBales) {
            if (bale.pickedUp) continue;

            if (!this.revealOnlyNearWagon || !wagon) {
                bale.setRenderVisible(true);
                continue;
            }

            const distance = this.distanceXZ(wagon.position, bale.position);
            bale.setRenderVisible(distance <= this.visibleRadius);
        }

        for (const marker of arrowMarkers) {
            marker.update(dt);
        }
    }

    /** Processes delayed replacement bales after pickups. */
    updatePendingHayRespawns(dt, hayBales, arrowMarkers, rocks, spawnSystem) {
        if (!spawnSystem || this.pendingRespawns.length === 0) return;

        for (let i = this.pendingRespawns.length - 1; i >= 0; i--) {
            this.pendingRespawns[i] -= dt;
            if (this.pendingRespawns[i] > 0) continue;

            spawnSystem.spawnSingleHayBale?.(hayBales, arrowMarkers, rocks);
            this.pendingRespawns.splice(i, 1);
        }
    }

    /** Collects the nearest valid bale, preferring the one detected by CollisionSystem. */
    pickupNearestBale(wagon, hayBales) {
        const bale = wagon.nearbyBale ?? this.findNearestBale(wagon, hayBales, this.pickupRadius);
        if (!bale) return false;

        const picked = wagon.pickupBale(bale);
        if (picked) this.pendingRespawns.push(this.respawnDelay);
        return picked;
    }

    /** Fallback proximity search used if the collision system has no nearby bale cached. */
    findNearestBale(wagon, hayBales, radius = this.pickupRadius) {
        if (!wagon) return null;

        let nearest = null;
        let nearestDistance = Infinity;

        for (const bale of hayBales) {
            if (bale.pickedUp) continue;

            const distance = this.distanceXZ(wagon.position, bale.position);
            if (distance <= radius && distance < nearestDistance) {
                nearest = bale;
                nearestDistance = distance;
            }
        }

        return nearest;
    }

    /**
     * Resolves the single drop key.
     *
     * Inside the delivery zone the key delivers the carried cargo. Outside the
     * zone it drops one bale behind the wagon. Keeping both actions on the same
     * key prevents accidental automatic delivery while preserving the required
     * explicit drop control.
     */
    handleDropOrDelivery(wagon, deliveryZone, hayBales, arrowMarkers, terrainHeightAt, collisionSystem) {
        if (!wagon || wagon.hayBalesCount <= 0) return false;

        if (deliveryZone?.intersects?.(wagon)) {
            return this.deliverCarriedBales(wagon, deliveryZone, hayBales, arrowMarkers);
        }

        return this.dropLastBale(wagon, terrainHeightAt, collisionSystem);
    }

    /** Drops the last carried bale behind the wagon. */
    dropLastBale(wagon, terrainHeightAt, collisionSystem) {
        if (!wagon || wagon.hayBalesCount <= 0) return false;

        const bale = wagon.dropLastBale();
        if (!bale?.dropAt) return false;

        const backDistance = 4.0;
        const sideOffset = wagon.hayBalesCount === 0 ? -1.1 : 1.1;
        const sinD = Math.sin(wagon.direction);
        const cosD = Math.cos(wagon.direction);

        const x = wagon.position[0] - sinD * backDistance + cosD * sideOffset;
        const z = wagon.position[2] - cosD * backDistance - sinD * sideOffset;
        const y = terrainHeightAt(x, z);

        bale.dropAt([x, y, z], wagon.direction + Math.PI * 0.5);
        bale.setRenderVisible(!this.revealOnlyNearWagon);
        collisionSystem?.register?.(bale);
        return true;
    }

    /** Updates delivery-zone feedback without modifying cargo or HP. */
    updateDelivery(wagon, deliveryZone) {
        if (!deliveryZone) return;

        const wagonInsideDeliveryZone = deliveryZone.intersects?.(wagon) ?? false;
        const hasCargo = (wagon?.hayBalesCount ?? 0) > 0;

        // Active means "ready to deliver", not "already delivered".
        deliveryZone.setActive(wagonInsideDeliveryZone && hasCargo);
    }

    /** Converts carried bales into HP when the player explicitly drops in-zone. */
    deliverCarriedBales(wagon, deliveryZone, hayBales, arrowMarkers) {
        if (!wagon || (wagon.hayBalesCount ?? 0) <= 0) return false;
        if (!(deliveryZone?.intersects?.(wagon) ?? false)) return false;

        const delivery = wagon.deliverBales?.() ?? { count: 0, restored: 0, bales: [] };
        if (delivery.count <= 0) return false;

        this._removeDeliveredBalesFromWorldLists(delivery.bales ?? [], hayBales, arrowMarkers);
        this.gameState.registerDeliveredBales?.(delivery.count);
        this.gameState.restoreHealth?.(delivery.restored);
        deliveryZone.triggerDeliveryFeedback?.();
        deliveryZone.setActive(false);
        return true;
    }

    /** Removes delivered, already-replaced bale objects and their markers. */
    _removeDeliveredBalesFromWorldLists(deliveredBales, hayBales, arrowMarkers) {
        if (!deliveredBales.length) return;
        const delivered = new Set(deliveredBales);

        for (let i = hayBales.length - 1; i >= 0; i--) {
            if (delivered.has(hayBales[i])) hayBales.splice(i, 1);
        }

        for (let i = arrowMarkers.length - 1; i >= 0; i--) {
            if (delivered.has(arrowMarkers[i]?.target)) arrowMarkers.splice(i, 1);
        }
    }

    /** Horizontal distance helper; gameplay intentionally ignores vertical terrain differences. */
    distanceXZ(a, b) {
        const dx = a[0] - b[0];
        const dz = a[2] - b[2];
        return Math.sqrt(dx * dx + dz * dz);
    }
}

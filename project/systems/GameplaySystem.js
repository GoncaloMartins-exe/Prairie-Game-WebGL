export class GameplaySystem {
    constructor(gameState, config = {}) {
        this.gameState = gameState;
        this.hpLossPerSecond = config.hpLossPerSecond ?? 1;
        this.maxCarriedBales = config.maxCarriedBales ?? 2;
    }

    update(wagon, deliveryZone, dt, input) {
        if (this.gameState.gameOver) return;

        this.gameState.tick(dt, this.hpLossPerSecond);
        if (!wagon) return;

        if (
            input.pickupPressed &&
            wagon.nearbyBale &&
            wagon.carriedBales.length < this.maxCarriedBales
        ) {
            wagon.pickupBale(wagon.nearbyBale);
        }

        if (input.dropPressed && wagon.carriedBales.length > 0) {
            wagon.dropLastBale();
        }

        const wagonInsideDeliveryZone = deliveryZone && deliveryZone.contains(
            wagon.getPosition(),
            typeof wagon.getCollisionRadius === 'function' ? wagon.getCollisionRadius() : 0
        );

        deliveryZone?.setActive(wagonInsideDeliveryZone);

        if (wagonInsideDeliveryZone && wagon.carriedBales.length > 0) {
            const { restored, deliveredCount } = this.emptyWagonCargo(wagon);

            this.gameState.registerDeliveredBales(deliveredCount);
            this.gameState.restoreHealth(restored);
            deliveryZone.triggerDeliveryFeedback?.();
        }
    }

    emptyWagonCargo(wagon) {
        let restored = 0;
        let deliveredCount = 0;

        while (wagon.carriedBales.length > 0) {
            const bale = wagon.carriedBales.pop();
            restored += bale.hpValue ?? 50;
            deliveredCount += 1;
        }

        return { restored, deliveredCount };
    }
}

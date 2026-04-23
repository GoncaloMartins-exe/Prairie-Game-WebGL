export class GameplaySystem {
  constructor(gameState, config = {}) {
    this.gameState = gameState;
    this.hpLossPerSecond = config.hpLossPerSecond ?? 1;
    this.maxCarriedBales = config.maxCarriedBales ?? 2;
  }

  update(wagon, deliveryZone, dt, input) {
    if (this.gameState.gameOver) return;

    this.gameState.tick(dt, this.hpLossPerSecond);

    if (input.pickupPressed && wagon.nearbyBale && wagon.carriedBales.length < this.maxCarriedBales) {
      wagon.pickupBale(wagon.nearbyBale);
    }

    if (input.dropPressed && wagon.carriedBales.length > 0) {
      wagon.dropLastBale();
    }

    if (deliveryZone && deliveryZone.contains(wagon.getPosition()) && wagon.carriedBales.length > 0) {
      let restored = 0;
      while (wagon.carriedBales.length > 0) {
        const bale = wagon.carriedBales.pop();
        restored += bale.hpValue ?? 50;
        this.gameState.deliveredBales += 1;
      }
      this.gameState.restoreHealth(restored);
    }
  }
}

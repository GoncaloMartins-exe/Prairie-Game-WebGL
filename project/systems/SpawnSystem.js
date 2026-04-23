export class SpawnSystem {
  constructor(worldState) {
    this.worldState = worldState;
    this.spawnTimer = 0;
    this.spawnInterval = 8;
  }

  update(dt) {
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      // TODO: add hay bale spawn logic.
    }
  }
}

export class GameState {
  constructor() {
    this.initialHealth = 100;
    this.health = this.initialHealth;
    this.instantDamage = 0;
    this.instantHeal = 0;
    this.deliveredBales = 0;
    this.score = 0;
    this.gameOver = false;
  }

  tick(dt, hpLossPerSecond = 1) {
    if (this.gameOver) return;
    this.health -= hpLossPerSecond * dt;
    this.score += dt;
    this.instantHeal = 0;
    if (this.health <= 0) {
      this.health = 0;
      this.gameOver = true;
    }
  }

  applyDamage(amount) {
    this.health = Math.max(0, this.health - amount);
    this.instantDamage = amount;
    if (this.health === 0) this.gameOver = true;
  }

  restoreHealth(amount) {
    this.health += amount;
    this.instantHeal = amount;
  }

  reset() {
    this.health = this.initialHealth;
    this.instantDamage = 0;
    this.instantHeal = 0;
    this.deliveredBales = 0;
    this.score = 0;
    this.gameOver = false;
  }
}

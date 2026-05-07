export class GameState {
    constructor(config = {}) {
        this.initialHealth = config.initialHealth ?? 100;

        this.health = this.initialHealth;
        this.instantDamage = 0;
        this.instantHeal = 0;
        this.deliveredBales = 0;
        this.score = 0;
        this.gameOver = false;

        this.damageDisplayTimer = 0;
        this.healDisplayTimer = 0;

        this.damageDisplayDuration = config.damageDisplayDuration ?? 0.8;
        this.healDisplayDuration = config.healDisplayDuration ?? 1.2;
    }

    tick(dt, hpLossPerSecond = 1) {
        if (this.gameOver) return;

        this.health -= hpLossPerSecond * dt;
        this.score += dt;
        this.updateInstantValues(dt);

        if (this.health <= 0) {
            this.health = 0;
            this.gameOver = true;
        }
    }

    updateInstantValues(dt) {
        // Momentary UI values stay latched long enough to be visible between frames.
        this.damageDisplayTimer = Math.max(0, this.damageDisplayTimer - dt);
        this.healDisplayTimer = Math.max(0, this.healDisplayTimer - dt);

        if (this.damageDisplayTimer === 0) this.instantDamage = 0;
        if (this.healDisplayTimer === 0) this.instantHeal = 0;
    }

    applyDamage(amount) {
        const damage = Math.max(0, amount);

        this.health = Math.max(0, this.health - damage);
        this.instantDamage = damage;
        this.damageDisplayTimer = this.damageDisplayDuration;

        if (this.health === 0) this.gameOver = true;
    }

    restoreHealth(amount) {
        const heal = Math.max(0, amount);

        this.health += heal;
        this.instantHeal = heal;
        this.healDisplayTimer = this.healDisplayDuration;
    }

    registerDeliveredBales(count = 1) {
        this.deliveredBales += count;
    }

    reset() {
        this.health = this.initialHealth;
        this.instantDamage = 0;
        this.instantHeal = 0;
        this.deliveredBales = 0;
        this.score = 0;
        this.gameOver = false;
        this.damageDisplayTimer = 0;
        this.healDisplayTimer = 0;
    }
}

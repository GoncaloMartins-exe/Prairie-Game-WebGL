/**
 * Stores mutable gameplay counters consumed by the UI and gameplay systems.
 */
export class GameState {
    constructor(config = {}) {
        this.initialHealth = config.initialHealth ?? 100;

        this.health = this.initialHealth;
        this.instantDamage = 0;
        this.instantHeal = 0;
        this.deliveredBales = 0;
        this.score = 0;
        // status drives OverlaySystem and gates active gameplay logic.
        // Possible values: 'start', 'running', and 'gameover'.
        this.status = 'start';
        this.gameOver = false;

        this.damageDisplayTimer = 0;
        this.healDisplayTimer = 0;

        this.damageDisplayDuration = config.damageDisplayDuration ?? 0.8;
        this.healDisplayDuration = config.healDisplayDuration ?? 1.2;
    }

    /** Returns true while the survival timer and HP drain are active. */
    isRunning() {
        return this.status === 'running' && !this.gameOver;
    }

    /** Starts the game from the waiting screen without resetting counters. */
    start() {
        if (this.gameOver) this.reset({ running: true });
        else this.status = 'running';
    }

    /** Applies passive HP decay and advances survival score. */
    tick(dt, hpLossPerSecond = 1) {
        if (!this.isRunning()) return;

        this.health -= hpLossPerSecond * dt;
        this.score += dt;
        this.updateInstantValues(dt);

        if (this.health <= 0) {
            this.health = 0;
            this.gameOver = true;
            this.status = 'gameover';
        }
    }

    /** Expires short-lived damage/heal values shown in the interface. */
    updateInstantValues(dt) {
        // Momentary UI values stay latched long enough to be visible between frames.
        this.damageDisplayTimer = Math.max(0, this.damageDisplayTimer - dt);
        this.healDisplayTimer = Math.max(0, this.healDisplayTimer - dt);

        if (this.damageDisplayTimer === 0) this.instantDamage = 0;
        if (this.healDisplayTimer === 0) this.instantHeal = 0;
    }

    /** Applies immediate HP loss and latches the damage value for display. */
    applyDamage(amount) {
        if (!this.isRunning()) return;

        const damage = Math.max(0, amount);

        this.health = Math.max(0, this.health - damage);
        this.instantDamage = damage;
        this.damageDisplayTimer = this.damageDisplayDuration;

        if (this.health === 0) {
            this.gameOver = true;
            this.status = 'gameover';
        }
    }

    /**
     * Adds HP and latches the restored value for display.
     *
     * Health is intentionally not capped so successful deliveries can build a
     * buffer against future passive drain and rock damage.
     */
    restoreHealth(amount) {
        if (this.status === 'start') return;

        const heal = Math.max(0, amount);

        this.health += heal;
        this.instantHeal = heal;
        this.healDisplayTimer = this.healDisplayDuration;
    }

    /** Increments the delivered-bale counter shown in the interface. */
    registerDeliveredBales(count = 1) {
        this.deliveredBales += count;
    }

    /** Restores all gameplay counters to their initial state. */
    reset(options = {}) {
        const running = options.running === true;

        this.health = this.initialHealth;
        this.instantDamage = 0;
        this.instantHeal = 0;
        this.deliveredBales = 0;
        this.score = 0;
        this.status = running ? 'running' : 'start';
        this.gameOver = false;
        this.damageDisplayTimer = 0;
        this.healDisplayTimer = 0;
    }
}

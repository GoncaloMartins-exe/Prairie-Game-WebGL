export class CollisionSystem {
    constructor(config = {}) {
        this.damageCooldown = config.damageCooldown ?? 0.5;
        this.cooldownTimer = 0;
        this.damageMin = config.damageMin ?? 5;
        this.damageMax = config.damageMax ?? 15;
    }

    update(wagon, collidables, gameState, dt) {
        if (!wagon || !collidables || !gameState) return;

        this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);

        for (const object of collidables) {
            if (!object?.isCollidable?.()) continue;

            if (this.areColliding(wagon, object) && this.cooldownTimer === 0) {
                // Radius checks keep collision handling cheap and stable for irregular object geometry.
                const damage = this.randomInt(this.damageMin, this.damageMax);
                gameState.applyDamage(damage);

                wagon.onCollision?.(object);
                object.onCollision?.(wagon);
                this.cooldownTimer = this.damageCooldown;
                break;
            }
        }
    }

    areColliding(a, b) {
        const pa = a.getPosition();
        const pb = b.getPosition();
        const dx = pa[0] - pb[0];
        const dy = pa[1] - pb[1];
        const dz = pa[2] - pb[2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        return distance < a.getCollisionRadius() + b.getCollisionRadius();
    }

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
}

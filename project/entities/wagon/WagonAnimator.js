import { WAGON, WAGON_MOVEMENT } from '../../core/SceneConstants.js';

export class WagonAnimator {
    constructor(wagon) {
        this.wagon = wagon;
        this.speed = WAGON.INITIAL_SPEED;
    }

    update(dt) {
        if (!this.wagon || !Number.isFinite(dt) || dt <= 0) return;

        const speed = Number.isFinite(this.wagon.speed)
            ? this.wagon.speed
            : 0;

        const steering = Number.isFinite(this.wagon.steeringAngle)
            ? this.wagon.steeringAngle
            : 0;

        this.wagon.wheelRotation += speed * dt * WAGON_MOVEMENT.WHEEL_SPIN_FACTOR;
        this.wagon.frontWheelSteering = steering;
    }
}
import { WAGON, WAGON_MOVEMENT } from '../core/SceneConstants.js';

export class MovementSystem {
  constructor(config = {}) {
    this.acceleration = config.acceleration ?? WAGON.ACCELERATION;
    this.brakeFactor = config.brakeFactor ?? WAGON.BRAKE_FACTOR;
    this.maxSpeed = config.maxSpeed ?? WAGON.MAX_SPEED;
    this.turnRate = config.turnRate ?? WAGON.TURN_RATE;
    this.friction = config.friction ?? WAGON.FRICTION;
  }

  update(wagon, input, dt) {
    if (!wagon || dt <= 0) return;

    if (input.forward) wagon.speed += this.acceleration * dt;
    if (input.brake) wagon.speed -= this.brakeFactor * dt;

    if (!input.forward && !input.brake) {
      wagon.speed = Math.max(0, wagon.speed - this.friction * dt);
    }

    wagon.speed = Math.max(0, Math.min(this.maxSpeed, wagon.speed));

    if (input.left) wagon.steeringAngle += this.turnRate * dt;
    if (input.right) wagon.steeringAngle -= this.turnRate * dt;

    // retorno suave ao centro
    if (!input.left && !input.right && wagon.speed > 0.4) {
        wagon.steeringAngle *= 0.92;
    }

    wagon.steeringAngle = Math.max(
      -WAGON.MAX_STEERING_ANGLE,
      Math.min(WAGON.MAX_STEERING_ANGLE, wagon.steeringAngle)
    );

    const angularVelocity =
      (wagon.speed / WAGON_MOVEMENT.WHEEL_BASE) *
      Math.tan(wagon.steeringAngle);

    wagon.direction += angularVelocity * dt;

    const dx = Math.sin(wagon.direction) * wagon.speed * dt;
    const dz = Math.cos(wagon.direction) * wagon.speed * dt;

    wagon.position[0] += dx;
    wagon.position[2] += dz;
  }
}
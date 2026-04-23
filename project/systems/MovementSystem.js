export class MovementSystem {
  constructor(config = {}) {
    this.acceleration = config.acceleration ?? 1.4;
    this.brakeFactor = config.brakeFactor ?? 2.2;
    this.maxSpeed = config.maxSpeed ?? 6;
    this.turnRate = config.turnRate ?? 1.6;
    this.friction = config.friction ?? 0.8;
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
    if (!input.left && !input.right) wagon.steeringAngle *= 0.9;

    wagon.steeringAngle = Math.max(-0.6, Math.min(0.6, wagon.steeringAngle));

    wagon.direction += wagon.steeringAngle * wagon.speed * 0.2 * dt;

    const dx = Math.sin(wagon.direction) * wagon.speed * dt;
    const dz = Math.cos(wagon.direction) * wagon.speed * dt;

    wagon.position[0] += dx;
    wagon.position[2] += dz;
    wagon.wheelRotation += wagon.speed * dt;
  }
}

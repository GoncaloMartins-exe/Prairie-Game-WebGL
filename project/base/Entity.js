export class Entity {
  constructor(scene) {
    this.scene = scene;
    this.visible = true;
    this.active = true;
    this.name = this.constructor.name;
  }

  update(dt) {
    this.animate(dt);
  }

  animate(dt) {
    // Optional override for time-based visual behavior
  }

  display() {
    // Must be overridden by subclasses that render
  }

  reset() {
    // Optional override
  }

  isCollidable() {
    return false;
  }

  getPosition() {
    return [0, 0, 0];
  }

  getCollisionRadius() {
    return 0;
  }

  onCollision(other) {
    // Optional override
  }

  interact(actor) {
    // Optional override
  }
}

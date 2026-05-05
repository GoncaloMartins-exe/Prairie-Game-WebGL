export class DeliveryZone {
  constructor(scene, position, radius) {
    this.scene = scene;
    this.position = position;
    this.radius = radius;
    this.visible = true;
  }

  contains(point) {
    const dx = point[0] - this.position[0];
    const dz = point[2] - this.position[2];
    return Math.sqrt(dx * dx + dz * dz) <= this.radius;
  }
  
  update(dt) {}
  display() {}
}
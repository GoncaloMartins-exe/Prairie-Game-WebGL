import { Entity } from "./Entity.js";

export class DynamicEntity extends Entity {
  constructor(scene) {
    super(scene);

    this.position = [0, 0, 0];
    this.rotation = [0, 0, 0];
    this.scale = [1, 1, 1];
  }

  setPosition(x, y, z) {
    this.position[0] = x;
    this.position[1] = y;
    this.position[2] = z;
  }

  setRotation(x, y, z) {
    this.rotation[0] = x;
    this.rotation[1] = y;
    this.rotation[2] = z;
  }

  setScale(x, y, z) {
    this.scale[0] = x;
    this.scale[1] = y;
    this.scale[2] = z;
  }

  translate(dx, dy, dz) {
    this.position[0] += dx;
    this.position[1] += dy;
    this.position[2] += dz;
  }

  rotate(dx, dy, dz) {
    this.rotation[0] += dx;
    this.rotation[1] += dy;
    this.rotation[2] += dz;
  }

  getPosition() {
    return this.position;
  }
}

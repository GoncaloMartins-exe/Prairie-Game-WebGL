import { CGFobject } from '../lib/CGF.js';

export class MyCylinder extends CGFobject {
  constructor(scene, slices = 20, stacks = 1) {
    super(scene);
    this.slices = slices;
    this.stacks = stacks;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    for (let stack = 0; stack <= this.stacks; stack++) {
      const z = stack / this.stacks;
      for (let slice = 0; slice <= this.slices; slice++) {
        const angle = (2 * Math.PI * slice) / this.slices;
        const x = Math.cos(angle);
        const y = Math.sin(angle);

        this.vertices.push(x, y, z);
        this.normals.push(x, y, 0);
        this.texCoords.push(slice / this.slices, 1 - stack / this.stacks);
      }
    }

    for (let stack = 0; stack < this.stacks; stack++) {
      for (let slice = 0; slice < this.slices; slice++) {
        const current = stack * (this.slices + 1) + slice;
        const next = current + this.slices + 1;
        this.indices.push(current, current + 1, next);
        this.indices.push(current + 1, next + 1, next);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}

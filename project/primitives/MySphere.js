import { CGFobject } from '../lib/CGF.js';

export class MySphere extends CGFobject {
  constructor(scene, slices = 20, stacks = 20) {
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
      const phi = (Math.PI * stack) / this.stacks;
      for (let slice = 0; slice <= this.slices; slice++) {
        const theta = (2 * Math.PI * slice) / this.slices;
        const x = Math.sin(phi) * Math.cos(theta);
        const y = Math.cos(phi);
        const z = Math.sin(phi) * Math.sin(theta);

        this.vertices.push(x, y, z);
        this.normals.push(x, y, z);
        this.texCoords.push(slice / this.slices, stack / this.stacks);
      }
    }

    for (let stack = 0; stack < this.stacks; stack++) {
      for (let slice = 0; slice < this.slices; slice++) {
        const current = stack * (this.slices + 1) + slice;
        const next = current + this.slices + 1;
        this.indices.push(current, next, current + 1);
        this.indices.push(current + 1, next, next + 1);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}

import { CGFobject } from '../lib/CGF.js';

export class MyHalfSphere extends CGFobject {
  constructor(scene, slices = 20, stacks = 10, invertNormals = false, phiStart = 0, phiRange = Math.PI * 2, flipS = false) {
    super(scene);
    this.slices = slices;
    this.stacks = stacks;
    this.invertNormals = invertNormals;
    this.phiStart = phiStart;
    this.phiRange = phiRange;
    this.flipS = flipS;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    for (let stack = 0; stack <= this.stacks; stack++) {
      const phi = (Math.PI / 2 * stack) / this.stacks;
      for (let slice = 0; slice <= this.slices; slice++) {
        const theta = this.phiStart + (this.phiRange * slice) / this.slices;
        const x = Math.sin(phi) * Math.cos(theta);
        const y = Math.cos(phi);
        const z = Math.sin(phi) * Math.sin(theta);

        const nx = this.invertNormals ? -x : x;
        const ny = this.invertNormals ? -y : y;
        const nz = this.invertNormals ? -z : z;

        this.vertices.push(x, y, z);
        this.normals.push(nx, ny, nz);

        const s = this.flipS ? 1 - (slice / this.slices) : (slice / this.slices);
        this.texCoords.push(s, stack / this.stacks);
      }
    }

    for (let stack = 0; stack < this.stacks; stack++) {
      for (let slice = 0; slice < this.slices; slice++) {
        const current = stack * (this.slices + 1) + slice;
        const next = current + this.slices + 1;

        if (this.invertNormals) {
          this.indices.push(current, current + 1, next);
          this.indices.push(current + 1, next + 1, next);
        } else {
          this.indices.push(current, next, current + 1);
          this.indices.push(current + 1, next, next + 1);
        }
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
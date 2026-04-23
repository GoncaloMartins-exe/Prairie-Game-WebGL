import { CGFobject } from '../lib/CGF.js';

export class MyPrism extends CGFobject {
  constructor(scene, slices = 6, stacks = 1) {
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

    for (let stack = 0; stack < this.stacks; stack++) {
      const z0 = stack / this.stacks;
      const z1 = (stack + 1) / this.stacks;

      for (let slice = 0; slice < this.slices; slice++) {
        const a0 = (2 * Math.PI * slice) / this.slices;
        const a1 = (2 * Math.PI * (slice + 1)) / this.slices;

        const x0 = Math.cos(a0), y0 = Math.sin(a0);
        const x1 = Math.cos(a1), y1 = Math.sin(a1);

        const base = this.vertices.length / 3;
        this.vertices.push(
          x0, y0, z0,
          x1, y1, z0,
          x0, y0, z1,
          x1, y1, z1
        );

        const nx = Math.cos((a0 + a1) / 2);
        const ny = Math.sin((a0 + a1) / 2);
        for (let i = 0; i < 4; i++) {
          this.normals.push(nx, ny, 0);
        }

        this.texCoords.push(0, 1, 1, 1, 0, 0, 1, 0);
        this.indices.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}

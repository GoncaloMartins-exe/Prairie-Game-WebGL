import { CGFobject } from '../lib/CGF.js';

export class MyCloudHalfSphere extends CGFobject {
    constructor(scene, slices = 160, stacks = 40, invertNormals = true) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.invertNormals = invertNormals;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        // Note: no duplicated closing slice.
        for (let stack = 0; stack <= this.stacks; stack++) {
            const phi = (Math.PI / 2 * stack) / this.stacks;

            for (let slice = 0; slice < this.slices; slice++) {
                const theta = (2 * Math.PI * slice) / this.slices;

                const x = Math.sin(phi) * Math.cos(theta);
                const y = Math.cos(phi);
                const z = Math.sin(phi) * Math.sin(theta);

                const nx = this.invertNormals ? -x : x;
                const ny = this.invertNormals ? -y : y;
                const nz = this.invertNormals ? -z : z;

                this.vertices.push(x, y, z);
                this.normals.push(nx, ny, nz);

                // Not really used by the cloud shader, but keep valid tex coords.
                this.texCoords.push(slice / this.slices, stack / this.stacks);
            }
        }

        for (let stack = 0; stack < this.stacks; stack++) {
            for (let slice = 0; slice < this.slices; slice++) {
                const nextSlice = (slice + 1) % this.slices;

                const current = stack * this.slices + slice;
                const right = stack * this.slices + nextSlice;

                const next = (stack + 1) * this.slices + slice;
                const nextRight = (stack + 1) * this.slices + nextSlice;

                if (this.invertNormals) {
                    this.indices.push(current, right, next);
                    this.indices.push(right, nextRight, next);
                } else {
                    this.indices.push(current, next, right);
                    this.indices.push(right, next, nextRight);
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

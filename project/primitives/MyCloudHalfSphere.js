import { CGFobject } from '../lib/CGF.js';

export class MyCloudHalfSphere extends CGFobject {
    constructor(scene, slices = 160, stacks = 40, inward = true) {
        super(scene);

        this.slices = slices;
        this.stacks = stacks;
        this.inward = inward;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        /*
         * The seam column is duplicated by iterating i <= slices.
         * This prevents triangles from interpolating UVs from u≈1 back to u=0,
         * which is what creates the visible vertical seam on sky/cloud domes.
         */
        for (let stack = 0; stack <= this.stacks; stack++) {
            const v = stack / this.stacks;

            // phi = 0 at top, PI/2 at horizon.
            const phi = v * Math.PI / 2.0;

            const y = Math.cos(phi);
            const radius = Math.sin(phi);

            for (let i = 0; i <= this.slices; i++) {
                const u = i / this.slices;
                const theta = u * Math.PI * 2.0;

                const x = radius * Math.sin(theta);
                const z = radius * Math.cos(theta);

                this.vertices.push(x, y, z);

                if (this.inward) {
                    this.normals.push(-x, -y, -z);
                } else {
                    this.normals.push(x, y, z);
                }

                // u wraps horizontally; v goes from top to horizon.
                this.texCoords.push(u, v);
            }
        }

        const rowSize = this.slices + 1;

        for (let stack = 0; stack < this.stacks; stack++) {
            for (let i = 0; i < this.slices; i++) {
                const a = stack * rowSize + i;
                const b = a + 1;
                const c = (stack + 1) * rowSize + i;
                const d = c + 1;

                if (this.inward) {
                    this.indices.push(a, b, c);
                    this.indices.push(b, d, c);
                } else {
                    this.indices.push(a, c, b);
                    this.indices.push(b, c, d);
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
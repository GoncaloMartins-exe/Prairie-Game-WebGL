import { CGFobject } from '../lib/CGF.js';

export class MyPrism extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];

        const alpha = 2 * Math.PI / this.slices;
        let index = 0;

        for (let i = 0; i < this.slices; i++) {
            const ang1 = i * alpha;
            const ang2 = (i + 1) * alpha;

            const x1 = Math.cos(ang1);
            const y1 = Math.sin(ang1);
            const x2 = Math.cos(ang2);
            const y2 = Math.sin(ang2);

            const mid = ang1 + alpha / 2;
            const nx = Math.cos(mid);
            const ny = Math.sin(mid);

            for (let j = 0; j < this.stacks; j++) {
                const z1 = j / this.stacks;
                const z2 = (j + 1) / this.stacks;

                this.vertices.push(
                    x1, y1, z1,   // 0
                    x1, y1, z2,   // 1
                    x2, y2, z1,   // 2
                    x2, y2, z2    // 3
                );

                this.normals.push(
                    nx, ny, 0,
                    nx, ny, 0,
                    nx, ny, 0,
                    nx, ny, 0
                );

                // Correct outward-facing winding
                this.indices.push(
                    index, index + 2, index + 1,
                    index + 1, index + 2, index + 3
                );

                index += 4;
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
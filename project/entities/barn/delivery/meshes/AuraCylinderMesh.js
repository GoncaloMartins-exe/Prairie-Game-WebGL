import { CGFobject } from '../../../../lib/CGF.js';

export class AuraCylinderMesh extends CGFobject {
    constructor(scene, slices = 160) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        for (let i = 0; i <= this.slices; i++) {
            const theta = (2 * Math.PI * i) / this.slices;
            const c = Math.cos(theta);
            const s = Math.sin(theta);
            const u = i / this.slices;

            this.vertices.push(c, 0, s);
            this.normals.push(c, 0, s);
            this.texCoords.push(u, 1);

            this.vertices.push(c, 1, s);
            this.normals.push(c, 0, s);
            this.texCoords.push(u, 0);
        }

        for (let i = 0; i < this.slices; i++) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;

            // Double-sided shell keeps the transparent aura visible from either side.
            this.indices.push(a, c, b);
            this.indices.push(b, c, d);
            this.indices.push(a, b, c);
            this.indices.push(b, d, c);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

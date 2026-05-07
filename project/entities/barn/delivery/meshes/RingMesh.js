import { CGFobject } from '../../../../lib/CGF.js';

export class RingMesh extends CGFobject {
    constructor(scene, slices = 96, innerRatio = 0.92) {
        super(scene);
        this.slices = slices;
        this.innerRatio = innerRatio;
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

            this.vertices.push(c, 0, s);
            this.normals.push(0, 1, 0);
            this.texCoords.push(i / this.slices, 0);

            this.vertices.push(c * this.innerRatio, 0, s * this.innerRatio);
            this.normals.push(0, 1, 0);
            this.texCoords.push(i / this.slices, 1);
        }

        for (let i = 0; i < this.slices; i++) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;

            this.indices.push(a, c, b);
            this.indices.push(b, c, d);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

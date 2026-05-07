import { CGFobject } from '../../../../lib/CGF.js';

export class DiskMesh extends CGFobject {
    constructor(scene, slices = 96) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [0, 0, 0];
        this.normals = [0, 1, 0];
        this.texCoords = [0.5, 0.5];
        this.indices = [];

        for (let i = 0; i <= this.slices; i++) {
            const theta = (2 * Math.PI * i) / this.slices;
            const c = Math.cos(theta);
            const s = Math.sin(theta);

            this.vertices.push(c, 0, s);
            this.normals.push(0, 1, 0);
            this.texCoords.push(0.5 + c * 0.5, 0.5 + s * 0.5);
        }

        for (let i = 1; i <= this.slices; i++) {
            this.indices.push(0, i, i + 1);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

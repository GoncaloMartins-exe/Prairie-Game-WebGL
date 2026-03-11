import { CGFobject } from '../lib/CGF.js';

export class MyQuad extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        // Quadrado unitário centrado na origem, no plano XY
        // z = 0
        this.vertices = [
            -0.5, -0.5, 0,   // 0
             0.5, -0.5, 0,   // 1
            -0.5,  0.5, 0,   // 2
             0.5,  0.5, 0    // 3
        ];

        this.indices = [
            0, 1, 2,
            1, 3, 2
        ];

        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
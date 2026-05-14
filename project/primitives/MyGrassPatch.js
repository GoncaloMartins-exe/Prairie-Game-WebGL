import { CGFobject } from '../lib/CGF.js';

export class MyGrassPatch extends CGFobject {

    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {

        this.vertices = [
            // Side 1
            -0.4, 0, 0.35,
             0.4, 0, 0.35,
            -0.4, 1, 0.35,
             0.4, 1, 0.35,

            // Side 2
            // Side 3
        ];

        this.indices = [
            // Side 1
            0, 1, 2,
            2, 1, 3,

            // Side 2
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
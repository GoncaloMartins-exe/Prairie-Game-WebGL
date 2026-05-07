import { CGFobject } from '../lib/CGF.js';

export class MyGroundPlane extends CGFobject {
    constructor(scene, size = 1000, textureRepeat = 80) {
        super(scene);
        this.size = size;
        this.textureRepeat = textureRepeat;
        this.initBuffers();
    }

    initBuffers() {
        const s = this.size / 2;
        const r = this.textureRepeat;

        this.vertices = [
            -s, 0, -s,
             s, 0, -s,
             s, 0,  s,
            -s, 0,  s
        ];

        this.indices = [
            0, 1, 2,
            0, 2, 3
        ];

        this.normals = [
            0, 1, 0,
            0, 1, 0,
            0, 1, 0,
            0, 1, 0
        ];

        this.texCoords = [
            0, 0,
            r, 0,
            r, r,
            0, r
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

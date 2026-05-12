import { CGFobject } from '../lib/CGF.js';

export class MyGroundPlane extends CGFobject {
    constructor(scene, size = 1000, nrDivs = 100, textureRepeat = 80) {
        super(scene);

        this.size = size;
        this.nrDivs = nrDivs
        this.textureRepeat = textureRepeat;

        this.patchLength = size/nrDivs;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const half = this.size / 2;
        
        // Vertices, Normals e Coordenadas da Textura
        for (let z = 0; z <= this.nrDivs; z++) {
            for (let x = 0; x <= this.nrDivs; x++) {

                const posX = -half + x * this.patchLength;
                const posZ = -half + z * this.patchLength;
                const posY = 0;

                this.vertices.push(posX, posY, posZ);

                this.normals.push(0, 1, 0);

                this.texCoords.push(
                    (x / this.nrDivs) * this.textureRepeat,
                    (z / this.nrDivs) * this.textureRepeat
                );
            }
        }

        // Indices
        for (let z = 0; z < this.nrDivs; z++) {

            for (let x = 0; x < this.nrDivs; x++) {

                const topLeft = z * (this.nrDivs + 1) + x;
                const topRight = topLeft + 1;

                const bottomLeft = topLeft + this.nrDivs + 1;
                const bottomRight = bottomLeft + 1;

                // First triangle
                this.indices.push(topLeft);
                this.indices.push(bottomLeft);
                this.indices.push(topRight);

                // Second triangle
                this.indices.push(topRight);
                this.indices.push(bottomLeft);
                this.indices.push(bottomRight);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    setFillMode() {
        this.primitiveType = this.scene.gl.TRIANGLE_STRIP;
    }

    setLineMode() {
        this.primitiveType = this.scene.gl.LINES;
    }
}

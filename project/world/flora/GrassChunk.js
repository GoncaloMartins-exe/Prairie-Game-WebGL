import { CGFobject } from '../../lib/CGF.js';

export class GrassChunk extends CGFobject {

    constructor(scene, posX = 0, posZ = 0, height = 1.5, width = 0.08, gridSize = 64, spacing = 0.5, blades = 3) {
        super(scene);

        this.posX = posX;
        this.posZ = posZ;

        this.blades = Math.max(1, blades ?? 3);

        this.height = height;
        this.width = width;

        this.gridSize = gridSize;
        this.spacing = spacing;

        this.initBuffers();
    }

    initBuffers() {

        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        let vertexOffset = 0;

        const halfField =(this.gridSize * this.spacing) * 0.5;

        const offsetLimit =this.spacing * 0.25;

        for (let gz = 0; gz < this.gridSize; gz++) {

            for (let gx = 0; gx < this.gridSize; gx++) {

                let centerX = gx * this.spacing - halfField + this.posX;

                let centerZ = gz * this.spacing - halfField + this.posZ;

                centerX += this.random(-offsetLimit, offsetLimit);
                centerZ += this.random(-offsetLimit, offsetLimit);


                const h = this.height * this.random(0.8, 1.25);
                const w = this.width * this.random(0.8, 1.2);

                const hw = w * 0.5;

                for (let i = 0; i < this.blades; i++) {

                    const angle =
                        (i / this.blades) * Math.PI;

                    const cosA = Math.cos(angle);
                    const sinA = Math.sin(angle);

                    const dx = cosA * hw + this.random(-offsetLimit, offsetLimit);
                    const dz = sinA * hw + this.random(-offsetLimit, offsetLimit);

                    // Bottom vertices
                    const blx = centerX - dx;
                    const blz = centerZ - dz;

                    const brx = centerX + dx;
                    const brz = centerZ + dz;

                    // Top vertices
                    const tlx = centerX - dx + this.random(-0.5, 0.5);
                    const tlz = centerZ - dz + this.random(-0.5, 0.5);

                    const trx = centerX + dx + this.random(-0.5, 0.5);
                    const trz = centerZ + dz + this.random(-0.5, 0.5);

                    // Geometry
                    this.vertices.push(

                        // Bottom left
                        blx, 0, blz,
                        // Bottom right
                        brx, 0, brz,
                        // Top left
                        tlx, h, tlz,
                        // Top right
                        trx, h, trz
                    );

                    // Front face
                    this.indices.push(
                        vertexOffset + 0,
                        vertexOffset + 1,
                        vertexOffset + 2,

                        vertexOffset + 2,
                        vertexOffset + 1,
                        vertexOffset + 3
                    );

                    // Back face
                    this.indices.push(
                        vertexOffset + 2,
                        vertexOffset + 1,
                        vertexOffset + 0,

                        vertexOffset + 3,
                        vertexOffset + 1,
                        vertexOffset + 2
                    );

                    // Plane normal
                    const nx = -sinA;
                    const nz = cosA;

                    for (let j = 0; j < 4; j++) {
                        this.normals.push(nx, 0, nz);
                    }

                    // UVs
                    this.texCoords.push(
                        0, 1,
                        1, 1,
                        0, 0,
                        1, 0
                    );

                    vertexOffset += 4;
                }
            }
        }

        this.primitiveType =
            this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }

    random(min, max) {
        return Math.random() * (max - min) + min;
    }
}
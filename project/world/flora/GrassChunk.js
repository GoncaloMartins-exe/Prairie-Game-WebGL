import { TEXTURES, SHADERS } from '../../core/SceneConstants.js';
import { CGFappearance, CGFobject, CGFshader, CGFtexture } from '../../lib/CGF.js';

export class GrassChunk extends CGFobject {

    // TODO: Create 'Grass Patch' class to organize this code better
    constructor(scene, posX = 0, posZ = 0, extension = 0.2, height = 1, gridSize = 64, spacing = 1.5) {
        super(scene);

        this.posX = posX;
        this.posZ = posZ;

        this.e = extension;
        this.height = height;
        this.gridSize = gridSize;
        this.spacing = spacing;
        
        this.time = 0.0;

        this.initBuffers();
    }

    initBuffers() {

        const A = [-0.4,  2*Math.sqrt(3)/15];
        const B = [ 0.4,  2*Math.sqrt(3)/15];
        const C = [ 0.0, -4*Math.sqrt(3)/15];

        const edges = [
            [A, B],
            [B, C],
            [C, A]
        ];

        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        let vertexOffset = 0;
        const offsetLimit = this.spacing / 4.0;

        const halfField = (this.gridSize * this.spacing) / 2;

        for(let gz = 0; gz < this.gridSize; gz++) {

            for(let gx = 0; gx < this.gridSize; gx++) {

                let offsetX = gx * this.spacing - halfField + this.posX;
                let offsetZ = gz * this.spacing - halfField + this.posZ;
                let offsetY = 0;

                offsetX += this.getRandomArbitrary(-offsetLimit, offsetLimit);
                offsetZ += this.getRandomArbitrary(-offsetLimit, offsetLimit);

                const angle = this.getRandomAngle();

                for(let i = 0; i < edges.length; i++) {

                    const P = edges[i][0];
                    const Q = edges[i][1];

                    const seg = this.extendSegment(P, Q);

                    const rP0 = this.rotatePoint(seg.P0[0], seg.P0[1], angle);
                    const rP1 = this.rotatePoint(seg.P1[0], seg.P1[1], angle);

                    // Bottom left
                    this.vertices.push(rP0.x + offsetX, offsetY, rP0.z + offsetZ);

                    // Bottom right
                    this.vertices.push(rP1.x + offsetX, offsetY, rP1.z + offsetZ);

                    // Top left
                    this.vertices.push(rP0.x + offsetX, this.height + offsetY, rP0.z + offsetZ);

                    // Top right
                    this.vertices.push(rP1.x + offsetX, this.height + offsetY, rP1.z + offsetZ);

                    // Indices
                    this.indices.push(
                        vertexOffset + 0,
                        vertexOffset + 1,
                        vertexOffset + 2,

                        vertexOffset + 2,
                        vertexOffset + 1,
                        vertexOffset + 3
                    );

                    // Normals
                    this.normals.push(
                        0,1,0,
                        0,1,0,
                        0,1,0,
                        0,1,0
                    );

                    // Texcoords
                    this.texCoords.push(
                        0,1,
                        1,1,
                        0,0,
                        1,0
                    );

                    vertexOffset += 4;
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }

    extendSegment(P, Q) {

        const dx = Q[0] - P[0];
        const dz = Q[1] - P[1];

        const len = Math.hypot(dx, dz);

        const ux = dx / len;
        const uz = dz / len;

        return {
            P0: [P[0] - ux * this.e, P[1] - uz * this.e],
            P1: [Q[0] + ux * this.e, Q[1] + uz * this.e]
        };
    }

    getRandomArbitrary(min, max) {
        return Math.random() * (max - min) + min;
    }

    rotatePoint(x, z, angle) {

        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);

        return {
            x: x * cosA - z * sinA,
            z: x * sinA + z * cosA
        };
    }

    getRandomAngle() {
        return Math.random() * Math.PI * 2;
    }
}
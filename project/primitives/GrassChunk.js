import { TEXTURES, SHADERS } from '../core/SceneConstants.js';
import { CGFappearance, CGFobject, CGFshader, CGFtexture } from '../lib/CGF.js';

export class GrassChunk extends CGFobject {

    constructor(scene, extension = 0.2, height = 1, gridSize = 64, spacing = 1.5) {
        super(scene);

        this.e = extension;
        this.height = height;
        this.gridSize = gridSize;
        this.spacing = spacing;
        
        this.time = 0.0;

        this.shader = new CGFshader(scene.gl, SHADERS.GRASS_TEXTURE_VERT, SHADERS.GRASS_TEXTURE_FRAG);

        this.shader.setUniformsValues({
            uSampler: 0,
            uSampler2: 1,
            uSampler3: 2,
            time: this.time
        });
        
        this.texture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.GRASS);
        this.windTexture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.GRASS_WIND);
        this.heightMapTexture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.HEIGHT_MAP);

        this.appearance = null;
        this.initAppearance();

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

        const halfField =
            (this.gridSize * this.spacing) / 2;

        for(let gz = 0; gz < this.gridSize; gz++) {

            for(let gx = 0; gx < this.gridSize; gx++) {

                // =====================================
                // Grid position
                // =====================================

                const offsetX =
                    gx * this.spacing - halfField;

                const offsetZ =
                    gz * this.spacing - halfField;

                const offsetY = 0;

                // =====================================
                // Generate crossed quads
                // =====================================

                for(let i = 0; i < edges.length; i++) {

                    const P = edges[i][0];
                    const Q = edges[i][1];

                    const seg = this.extendSegment(P, Q);

                    const P0 = seg.P0;
                    const P1 = seg.P1;

                    // Bottom left
                    this.vertices.push(
                        P0[0] + offsetX,
                        offsetY,
                        P0[1] + offsetZ
                    );

                    // Bottom right
                    this.vertices.push(
                        P1[0] + offsetX,
                        offsetY,
                        P1[1] + offsetZ
                    );

                    // Top left
                    this.vertices.push(
                        P0[0] + offsetX,
                        this.height + offsetY,
                        P0[1] + offsetZ
                    );

                    // Top right
                    this.vertices.push(
                        P1[0] + offsetX,
                        this.height + offsetY,
                        P1[1] + offsetZ
                    );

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

    initAppearance() {

        this.appearance = new CGFappearance(this.scene);

        this.appearance.setAmbient(1,1,1,1);
        this.appearance.setDiffuse(0,0,0,1);
        this.appearance.setSpecular(1,1,1,1);
        this.appearance.setShininess(10);
        this.appearance.setTexture(this.texture);
    }

    update(deltaTime) {
        this.time += deltaTime;
        this.shader.setUniformsValues({
            time: this.time
        });
    }

    display() {

        this.scene.setActiveShader(this.shader);

        this.appearance.apply();
        this.windTexture.bind(1);
        this.heightMapTexture.bind(2);

        super.display();

        this.heightMapTexture.unbind(2);
        this.windTexture.unbind(1);
        this.scene.setActiveShader(this.scene.defaultShader);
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
}
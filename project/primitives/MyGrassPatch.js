import { TEXTURES, SHADERS } from '../core/SceneConstants.js';
import { CGFappearance, CGFobject, CGFshader, CGFtexture } from '../lib/CGF.js';

export class MyGrassPatch extends CGFobject {

    constructor(scene, extension = 0.2, height = 1) {
        super(scene);

        this.e = extension;
        this.height = height;

        this.shader = new CGFshader(scene.gl, SHADERS.GRASS_TEXTURE_VERT, SHADERS.GRASS_TEXTURE_FRAG);

        this.shader.setUniformsValues({
            uSampler: 0
        });
        
        this.texture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.GRASS);

        this.appearance = null;
        this.initAppearance();

        this.initBuffers();
    }

    initBuffers() {

        const A = [-0.4, 2*Math.sqrt(3)/15];
        const B = [ 0.4, 2*Math.sqrt(3)/15];
        const C = [ 0.0, -4*Math.sqrt(3)/15];

        this.vertices = [];
        this.indices = [];

        let vertexOffset = 0;

        const edges = [
            [A, B],
            [B, C],
            [C, A]
        ];

        for (let i = 0; i < edges.length; i++) {

            const P = edges[i][0];
            const Q = edges[i][1];

            const seg = this.extendSegment(P, Q);

            const P0 = seg.P0;
            const P1 = seg.P1;

            // bottom left
            this.vertices.push(P0[0], 0, P0[1]);

            // bottom right
            this.vertices.push(P1[0], 0, P1[1]);

            // top left
            this.vertices.push(P0[0], this.height, P0[1]);

            // top right
            this.vertices.push(P1[0], this.height, P1[1]);

            // =========================
            // indices
            // =========================

            this.indices.push(
                vertexOffset + 0,
                vertexOffset + 1,
                vertexOffset + 2,

                vertexOffset + 2,
                vertexOffset + 1,
                vertexOffset + 3
            );

            vertexOffset += 4;
        }

        this.normals = [];
        for (let i = 0; i < this.vertices.length / 3; i++) {
            this.normals.push(0, 1, 0);
        }

        this.texCoords = [];
        for (let i = 0; i < this.vertices.length / 4; i++) {
            this.texCoords.push(
                0, 1,
                1, 1,
                0, 0,
                1, 0
            );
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

    display() {

        this.scene.setActiveShader(this.shader);

        this.appearance.apply();

        super.display();

        this.scene.setActiveShader(
            this.scene.defaultShader
        );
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
import { CGFobject } from '../lib/CGF.js';

export class MyRing extends CGFobject {
    /**
     * @param {CGFscene} scene
     * @param {number} innerRadius  - inner radius
     * @param {number} outerRadius  - outer radius
     * @param {number} slices       - angular subdivisions
     */
    constructor(scene, innerRadius, outerRadius, slices = 32) {
        super(scene);
        this.innerRadius = innerRadius;
        this.outerRadius = outerRadius;
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];

        for (let i = 0; i <= this.slices; i++) {
            const angle = (2 * Math.PI * i) / this.slices;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            // outer vertex
            this.vertices.push(cos * this.outerRadius, sin * this.outerRadius, 0);
            this.normals.push(0, 0, 1);
            this.texCoords.push(0.5 + 0.5 * cos, 0.5 - 0.5 * sin);

            // inner vertex
            this.vertices.push(cos * this.innerRadius, sin * this.innerRadius, 0);
            this.normals.push(0, 0, 1);

            // UV normalizado pelo raio interior (0 = interior, 1 = exterior)
            const t = this.innerRadius / this.outerRadius;
            this.texCoords.push(0.5 + 0.5 * cos * t, 0.5 - 0.5 * sin * t);
        }

        for (let i = 0; i < this.slices; i++) {
            const outer0 = i * 2;
            const inner0 = i * 2 + 1;
            const outer1 = (i + 1) * 2;
            const inner1 = (i + 1) * 2 + 1;

            // triangle A
            this.indices.push(outer0, inner0, outer1);
            // triangle B
            this.indices.push(inner0, inner1, outer1);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
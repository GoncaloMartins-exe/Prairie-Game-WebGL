import { CGFobject } from '../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        
        const alpha = 2 * Math.PI / this.slices;

        for (let i = 0; i <= this.stacks; i++) {
            let z = i / this.stacks;
            for (let j = 0; j < this.slices; j++) {
                let x = Math.cos(j * alpha);
                let y = Math.sin(j * alpha);
                
                this.vertices.push(x, y, z);
                this.normals.push(x, y, 0);
            }
        }

        for (let i = 0; i < this.stacks; i++) {
            for (let j = 0; j < this.slices; j++) {
                let current = i * this.slices + j;
                let next = i * this.slices + (j + 1) % this.slices;
                let currentTop = (i + 1) * this.slices + j;
                let nextTop = (i + 1) * this.slices + (j + 1) % this.slices;

                this.indices.push(current, next, currentTop);
                this.indices.push(next, nextTop, currentTop);
            }
        }
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
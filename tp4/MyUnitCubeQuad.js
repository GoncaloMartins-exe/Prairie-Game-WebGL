import { CGFobject } from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

export class MyUnitCubeQuad extends CGFobject {
    constructor(scene, materials = null) {
        super(scene);
        this.quad = new MyQuad(scene);

        // If no materials provided → use scene default
        if (materials == null) {
            this.materials = Array(6).fill(scene.quadMaterial);
        }
        // If only one material → apply to all faces
        else if (!Array.isArray(materials)) {
            this.materials = Array(6).fill(materials);
        }
        // If array → expect 6 materials
        else {
            this.materials = materials;
        }
    }

    applyMaterial(index) {
        if (this.materials[index]) {
            this.materials[index].apply();

            this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
            this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MIN_FILTER, this.scene.gl.NEAREST);
        }
    }

    display() {

        // Front (+Z)
        this.scene.pushMatrix();
        this.applyMaterial(0);
        this.scene.translate(0, 0, 0.5);
        this.quad.display();
        this.scene.popMatrix();

        // Back (-Z)
        this.scene.pushMatrix();
        this.applyMaterial(1);
        this.scene.translate(0, 0, -0.5);
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.quad.display();
        this.scene.popMatrix();

        // Right (+X)
        this.scene.pushMatrix();
        this.applyMaterial(2);
        this.scene.translate(0.5, 0, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.quad.display();
        this.scene.popMatrix();

        // Left (-X)
        this.scene.pushMatrix();
        this.applyMaterial(3);
        this.scene.translate(-0.5, 0, 0);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        this.quad.display();
        this.scene.popMatrix();

        // Top (+Y)
        this.scene.pushMatrix();
        this.applyMaterial(4);
        this.scene.translate(0, 0.5, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.quad.display();
        this.scene.popMatrix();

        // Bottom (-Y)
        this.scene.pushMatrix();
        this.applyMaterial(5);
        this.scene.translate(0, -0.5, 0);
        this.scene.rotate(Math.PI / 2, 1, 0, 0);
        this.quad.display();
        this.scene.popMatrix();
    }
}
import { CGFobject, CGFappearance } from '../../lib/CGF.js';

import {
    WORLD,
    TEXTURES
} from '../../core/SceneConstants.js';

class HorizonCylinder extends CGFobject {
    constructor(scene, slices = 160, topV = 0.36, bottomV = 0.72) {
        super(scene);
        this.slices = slices;
        this.topV = topV;
        this.bottomV = bottomV;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        for (let i = 0; i <= this.slices; i++) {
            const theta = (2 * Math.PI * i) / this.slices;
            const x = Math.cos(theta);
            const z = Math.sin(theta);

            this.vertices.push(x, 0, z);
            this.vertices.push(x, 1, z);

            // Inward normals because the camera is inside the ring.
            this.normals.push(-x, 0, -z);
            this.normals.push(-x, 0, -z);

            const u = i / this.slices;
            this.texCoords.push(u, this.bottomV);
            this.texCoords.push(u, this.topV);
        }

        for (let i = 0; i < this.slices; i++) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;

            this.indices.push(a, b, c);
            this.indices.push(b, d, c);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

export class HorizonRing {
    constructor(scene) {
        this.scene = scene;
        this.mesh = new HorizonCylinder(
            scene,
            160,
            WORLD.HORIZON_TEX_TOP_V ?? 0.36,
            WORLD.HORIZON_TEX_BOTTOM_V ?? 0.72
        );

        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.appearance.setDiffuse(0.0, 0.0, 0.0, 1.0);
        this.appearance.setSpecular(0.0, 0.0, 0.0, 1.0);
        this.appearance.setEmission(1.0, 1.0, 1.0, 1.0);
        this.appearance.setShininess(1.0);

        this.appearance.loadTexture(TEXTURES.HORIZON);
        this.appearance.setTextureWrap('REPEAT', 'CLAMP_TO_EDGE');
    }

    update(dt) {}

    display() {
        const gl = this.scene.gl;

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);

        this.scene.pushMatrix();

        this.scene.translate(0, WORLD.HORIZON_Y_OFFSET, 0);
        this.scene.scale(
            WORLD.HORIZON_RADIUS,
            WORLD.HORIZON_HEIGHT,
            WORLD.HORIZON_RADIUS
        );

        this.appearance.apply();
        this.mesh.display();

        this.scene.popMatrix();

        gl.depthMask(true);
        gl.disable(gl.BLEND);
    }
}

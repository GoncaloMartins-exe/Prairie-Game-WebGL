import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { BARN, TEXTURES } from '../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

class GableRoofMesh extends CGFobject {
    constructor(scene, width, depth, height) {
        super(scene);
        this.width = width;
        this.depth = depth;
        this.height = height;
        this.initBuffers();
    }

    initBuffers() {
        const w = this.width / 2;
        const d = this.depth / 2;
        const h = this.height;

        this.vertices = [
            -w, 0,  d,
             w, 0,  d,
             0, h,  d,
            -w, 0, -d,
             w, 0, -d,
             0, h, -d
        ];

        this.indices = [
            0, 1, 2,      // front triangle
            3, 5, 4,      // back triangle
            0, 2, 5, 0, 5, 3,
            1, 4, 5, 1, 5, 2,
            0, 3, 4, 0, 4, 1
        ];

        // Flat normals keep the prism faces crisp instead of visually rounding the roof.
        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, -1,
            0, 0, -1,
            0, 0, -1
        ];

        const repeatU = BARN.ROOF_TEXTURE_REPEAT?.[0] ?? 3;
        const repeatV = BARN.ROOF_TEXTURE_REPEAT?.[1] ?? 2;
        this.texCoords = [
            0, repeatV,
            repeatU, repeatV,
            repeatU / 2, 0,
            0, repeatV,
            repeatU, repeatV,
            repeatU / 2, 0
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

export class BarnRoof {
    constructor(scene) {
        this.scene = scene;

        const overhang = BARN.ROOF_OVERHANG ?? 0.45;

        this.roof = new GableRoofMesh(
            scene,
            BARN.WIDTH + overhang * 2,
            BARN.DEPTH + overhang * 2,
            BARN.ROOF_HEIGHT
        );

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.12, 0.07, 0.04, 1.0);
        this.material.setDiffuse(0.25, 0.13, 0.07, 1.0);
        this.material.setSpecular(0.06, 0.04, 0.03, 1.0);
        this.material.setShininess(12.0);
        loadTextureIfAvailable(this.material, TEXTURES?.BARN?.ROOF);
    }

    display() {
        const s = this.scene;

        s.pushMatrix();
        s.translate(0, BARN.WALL_HEIGHT, 0);
        this.material.apply();
        this.roof.display();
        s.popMatrix();
    }
}

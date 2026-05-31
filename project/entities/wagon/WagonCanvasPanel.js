import { CGFobject } from '../../lib/CGF.js';
import { WAGON } from '../../core/SceneConstants.js';

/**
 * Curved canvas surface used between two wagon cover ribs.
 *
 * The mesh follows a semi-circular arch with a slight sag so the covered wagon
 * reads as fabric instead of a rigid cylinder section.
 */
export class WagonCanvasPanel extends CGFobject {

    constructor(scene, archRadius, length, texture, samplesX = 40, samplesZ = 20) {
        super(scene);

        this.archRadius = archRadius;
        this.length = length;
        this.texture = texture;

        this.samplesX = samplesX;
        this.samplesZ = samplesZ;

        this.initBuffers();
    }

    initBuffers() {

        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const sagDepth = this.archRadius * 0.15;

        // Generate the curved panel vertices and texture coordinates.
        for (let i = 0; i <= this.samplesX; i++) {

            const tx = i / this.samplesX;
            const theta = tx * Math.PI;

            const x = -this.archRadius * Math.cos(theta);
            const baseY = this.archRadius * Math.sin(theta);
            const tubeOffset = WAGON.COVER_ARCH_TUBE_RADIUS;

            for (let j = 0; j <= this.samplesZ; j++) {

                const tz = j / this.samplesZ;

                const z = (tz - 0.5) * this.length;

                const sag = -Math.sin(tz * Math.PI) * sagDepth;

                const y = baseY + sag + tubeOffset;

                this.vertices.push(x, y, z);

                const nx = -Math.cos(theta);
                const ny = Math.sin(theta);
                const nz = 0;

                const len = Math.sqrt(nx * nx + ny * ny + nz * nz);

                this.normals.push(
                    nx / len,
                    ny / len,
                    nz / len
                );

                this.texCoords.push(tx, tz);
            }
        }

        // Connect neighbouring samples into triangles.
        for (let i = 0; i < this.samplesX; i++) {
            for (let j = 0; j < this.samplesZ; j++) {

                const a = i * (this.samplesZ + 1) + j;
                const b = a + 1;
                const c = a + (this.samplesZ + 1);
                const d = c + 1;

                this.indices.push(a, c, b);
                this.indices.push(b, c, d);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }

    display() {
        this.scene.pushMatrix();

        this.texture.bind();

        super.display();

        this.scene.popMatrix();
    }
}
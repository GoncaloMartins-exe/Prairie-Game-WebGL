import { CGFappearance, CGFobject } from '../../lib/CGF.js';
import { ROCK, TEXTURES } from '../../core/SceneConstants.js';

/**
 * Perturbed ellipsoid used as the visible mesh for rock obstacles.
 *
 * The base sphere is intentionally irregular but bounded. The collision body is
 * kept separate from this mesh so gameplay remains fair even when the silhouette
 * contains dents or protrusions.
 */
class ProceduralRockMesh extends CGFobject {
    constructor(scene, slices = 24, stacks = 14, seed = 1) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.seed = seed;
        this.initBuffers();
    }

    _rand(i, j, salt = 0) {
        const x = Math.sin(i * 127.1 + j * 311.7 + this.seed * 74.7 + salt * 19.3) * 43758.5453;
        return x - Math.floor(x);
    }

    _smoothNoise(slice, stack) {
        const a = this._rand(slice, stack);
        const b = this._rand(slice + 1, stack, 1.0);
        const c = this._rand(slice, stack + 1, 2.0);
        return (a * 0.55 + b * 0.25 + c * 0.20);
    }

    /** Builds vertices, UVs, indices, and lighting normals for the rock mesh. */
    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        for (let stack = 0; stack <= this.stacks; stack++) {
            const v = stack / this.stacks;
            const phi = v * Math.PI;

            for (let slice = 0; slice <= this.slices; slice++) {
                const u = slice / this.slices;
                const theta = u * Math.PI * 2;

                const sx = Math.sin(phi) * Math.cos(theta);
                const sy = Math.cos(phi);
                const sz = Math.sin(phi) * Math.sin(theta);

                const noise = this._smoothNoise(slice, stack);
                const ridgeA = Math.sin(theta * 3.0 + this.seed * 0.017) * 0.06;
                const ridgeB = Math.sin(theta * 5.0 + phi * 2.0 + this.seed * 0.031) * 0.045;
                const radial = 0.86 + noise * 0.26 + ridgeA + ridgeB;

                // Keep the bottom stable enough to sit on terrain without making
                // the whole mesh look like a flat pancake.
                const bottomAmount = Math.max(0, (-sy - 0.62) / 0.38);
                const baseFlatten = 1.0 - bottomAmount * 0.08;
                const lowerBulge = 1.0 + bottomAmount * 0.06;

                const x = sx * radial * lowerBulge;
                const y = sy * radial * baseFlatten;
                const z = sz * radial * lowerBulge;

                this.vertices.push(x, y, z);
                this.normals.push(0, 1, 0);
                this.texCoords.push(u * 2.2, v * 1.35);
            }
        }

        for (let stack = 0; stack < this.stacks; stack++) {
            for (let slice = 0; slice < this.slices; slice++) {
                const a = stack * (this.slices + 1) + slice;
                const b = a + this.slices + 1;

                this.indices.push(a, b, a + 1);
                this.indices.push(a + 1, b, b + 1);
            }
        }

        this._recalculateSmoothNormals();

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    /** Recomputes normals from triangles so lighting follows the perturbed mesh. */
    _recalculateSmoothNormals() {
        this.normals = new Array(this.vertices.length).fill(0);

        for (let i = 0; i < this.indices.length; i += 3) {
            const ia = this.indices[i] * 3;
            const ib = this.indices[i + 1] * 3;
            const ic = this.indices[i + 2] * 3;

            const ax = this.vertices[ia],     ay = this.vertices[ia + 1],     az = this.vertices[ia + 2];
            const bx = this.vertices[ib],     by = this.vertices[ib + 1],     bz = this.vertices[ib + 2];
            const cx = this.vertices[ic],     cy = this.vertices[ic + 1],     cz = this.vertices[ic + 2];

            const ux = bx - ax, uy = by - ay, uz = bz - az;
            const vx = cx - ax, vy = cy - ay, vz = cz - az;

            let nx = uy * vz - uz * vy;
            let ny = uz * vx - ux * vz;
            let nz = ux * vy - uy * vx;

            const mx = (ax + bx + cx) / 3;
            const my = (ay + by + cy) / 3;
            const mz = (az + bz + cz) / 3;
            if (nx * mx + ny * my + nz * mz < 0) {
                nx = -nx;
                ny = -ny;
                nz = -nz;
            }

            this.normals[ia]     += nx; this.normals[ia + 1] += ny; this.normals[ia + 2] += nz;
            this.normals[ib]     += nx; this.normals[ib + 1] += ny; this.normals[ib + 2] += nz;
            this.normals[ic]     += nx; this.normals[ic + 1] += ny; this.normals[ic + 2] += nz;
        }

        for (let i = 0; i < this.normals.length; i += 3) {
            let nx = this.normals[i];
            let ny = this.normals[i + 1];
            let nz = this.normals[i + 2];
            let len = Math.sqrt(nx * nx + ny * ny + nz * nz);

            if (len < 0.000001) {
                nx = this.vertices[i];
                ny = this.vertices[i + 1];
                nz = this.vertices[i + 2];
                len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
            }

            this.normals[i]     = nx / len;
            this.normals[i + 1] = ny / len;
            this.normals[i + 2] = nz / len;
        }
    }
}

/** Terrain obstacle that damages and stops the wagon on contact. */
export class Rock extends CGFobject {
    static meshBanks = new WeakMap();

    /**
     * Returns one of a small set of reusable procedural meshes. The visible rock
     * variety comes from scale, rotation, texture, lobes, and the selected mesh,
     * while GPU buffers are generated only once per scene.
     */
    static getSharedMesh(scene, presetIndex) {
        if (!Rock.meshBanks.has(scene)) {
            Rock.meshBanks.set(scene, []);
        }

        const bank = Rock.meshBanks.get(scene);
        if (!bank[presetIndex]) {
            const seeds = ROCK.PRESET_SEEDS ?? [];
            const seed = seeds[presetIndex % Math.max(1, seeds.length)] ?? (presetIndex + 1) * 1009;
            bank[presetIndex] = new ProceduralRockMesh(scene, 18, 10, seed);
        }

        return bank[presetIndex];
    }

    constructor(scene, position = [0, 0, 0], radius = 1.0, height = 1.0, rotation = 0, textureIndex = 0, seed = 1) {
        super(scene);

        this.position = [...position];
        this.radius = radius;
        this.height = height;
        this.rotation = rotation;
        this.visible = true;
        this.isObstacle = true;
        this.seed = seed;
        this.presetIndex = Math.abs(seed) % (ROCK.PRESET_MESH_COUNT ?? 8);
        this.presetSeed = this._presetSeed(this.presetIndex);

        this.mesh = Rock.getSharedMesh(scene, this.presetIndex);
        this.lobes = this._buildLobes(this.presetSeed);
        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(0.26, 0.25, 0.23, 1.0);
        this.appearance.setDiffuse(0.68, 0.65, 0.58, 1.0);
        this.appearance.setSpecular(0.08, 0.08, 0.07, 1.0);
        this.appearance.setShininess(10);

        const textures = [
            TEXTURES.ROCKS?.GRAY ?? 'assets/textures/world/rocks/rock_gray.jpg',
            TEXTURES.ROCKS?.BROWN ?? 'assets/textures/world/rocks/rock_brown.jpg',
            TEXTURES.ROCKS?.MOSSY ?? 'assets/textures/world/rocks/rock_mossy.jpg'
        ];

        this.appearance.loadTexture(textures[Math.abs(textureIndex) % textures.length]);
        this.appearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    /** Returns the deterministic seed associated with a shared visual preset. */
    _presetSeed(index) {
        const seeds = ROCK.PRESET_SEEDS ?? [];
        return seeds[index % Math.max(1, seeds.length)] ?? (index + 1) * 1009;
    }

    /** Rocks remain collidable while visible in the scene. */
    isCollidable() {
        return this.visible;
    }

    /** Returns the center of the horizontal collision proxy. */
    getPosition() {
        return [
            this.position[0],
            this.position[1] + this.height * 0.5,
            this.position[2]
        ];
    }

    /** Slightly shrinks collision radius so irregular geometry feels fair. */
    getCollisionRadius() {
        const scale = ROCK.COLLISION_RADIUS_SCALE ?? 0.72;
        const margin = ROCK.COLLISION_EXTRA_MARGIN ?? 0.15;
        return Math.max(0.25, this.radius * scale + margin);
    }

    /** Builds a small deterministic boulder cluster from one reusable mesh. */
    _buildLobes(seed) {
        const n = (salt) => {
            const x = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
            return x - Math.floor(x);
        };

        return [
            { x: 0.00, z: 0.00, y: 0.50, sx: 1.00, sy: 1.00, sz: 1.00, rot: 0.00 },
            { x: 0.24 + n(1) * 0.08, z: -0.14 + n(2) * 0.10, y: 0.42, sx: 0.55, sy: 0.72, sz: 0.52, rot: n(3) * Math.PI }
        ];
    }

    /** Renders a compact boulder cluster scaled to its randomized footprint. */
    display() {
        if (!this.visible) return;

        const s = this.scene;
        this.appearance.apply();

        s.pushMatrix();
        s.translate(this.position[0], this.position[1], this.position[2]);
        s.rotate(this.rotation, 0, 1, 0);

        for (const lobe of this.lobes) {
            s.pushMatrix();
            s.translate(lobe.x * this.radius, lobe.y * this.height, lobe.z * this.radius);
            s.rotate(lobe.rot, 0, 1, 0);
            s.scale(this.radius * lobe.sx, this.height * 0.5 * lobe.sy, this.radius * lobe.sz);
            this.mesh.display();
            s.popMatrix();
        }

        s.popMatrix();
    }
}

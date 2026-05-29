import { CGFobject } from '../../lib/CGF.js';

/**
 * Combined grass/flower mesh covering several logical flora chunks.
 *
 * The generated blades keep the same density and spacing as the individual
 * chunks, but they share a single GPU buffer. This significantly reduces draw
 * calls while preserving the visual density of the prairie.
 */
export class GrassChunkBatch extends CGFobject {

    constructor(scene, startChunkX, startChunkZ, chunksWide, chunksDeep, options) {
        super(scene);

        this.startChunkX = startChunkX;
        this.startChunkZ = startChunkZ;
        this.chunksWide = chunksWide;
        this.chunksDeep = chunksDeep;

        this.totalChunksX = options.totalChunksX;
        this.totalChunksZ = options.totalChunksZ;
        this.chunkWorldSize = options.chunkWorldSize;
        this.gridSize = options.gridSize;
        this.spacing = options.spacing;
        this.blades = Math.max(1, options.blades ?? 3);
        this.height = options.height;
        this.width = options.width;
        this.terrainSize = options.terrainSize ?? this.totalChunksX * this.chunkWorldSize;
        this.edgeInset = options.edgeInset ?? 3.0;

        this._computeBounds();
        this.initBuffers();
    }

    /** Calculates a conservative 2D bounding circle for distance culling. */
    _computeBounds() {
        const fieldHalfX = (this.totalChunksX * this.chunkWorldSize) / 2;
        const fieldHalfZ = (this.totalChunksZ * this.chunkWorldSize) / 2;
        const halfChunk = this.chunkWorldSize * 0.5;
        const terrainHalf = this.terrainSize * 0.5;

        const rawMinX = this.startChunkX * this.chunkWorldSize - fieldHalfX - halfChunk;
        const rawMinZ = this.startChunkZ * this.chunkWorldSize - fieldHalfZ - halfChunk;
        const rawMaxX = (this.startChunkX + this.chunksWide - 1) * this.chunkWorldSize - fieldHalfX + halfChunk;
        const rawMaxZ = (this.startChunkZ + this.chunksDeep - 1) * this.chunkWorldSize - fieldHalfZ + halfChunk;

        const minX = Math.max(rawMinX, -terrainHalf);
        const minZ = Math.max(rawMinZ, -terrainHalf);
        const maxX = Math.min(rawMaxX, terrainHalf);
        const maxZ = Math.min(rawMaxZ, terrainHalf);

        this.centerX = (minX + maxX) * 0.5;
        this.centerZ = (minZ + maxZ) * 0.5;

        const halfW = Math.max(0.001, (maxX - minX) * 0.5);
        const halfD = Math.max(0.001, (maxZ - minZ) * 0.5);
        this.radius = Math.sqrt(halfW * halfW + halfD * halfD);
        this._visibleLastFrame = true;
    }

    /** Builds all billboard quads for every logical chunk in the batch. */
    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        let vertexOffset = 0;
        const halfX = (this.totalChunksX * this.chunkWorldSize) / 2;
        const halfZ = (this.totalChunksZ * this.chunkWorldSize) / 2;
        const halfField = (this.gridSize * this.spacing) * 0.5;
        const offsetLimit = this.spacing * 0.25;

        for (let localZ = 0; localZ < this.chunksDeep; localZ++) {
            for (let localX = 0; localX < this.chunksWide; localX++) {
                const chunkX = this.startChunkX + localX;
                const chunkZ = this.startChunkZ + localZ;
                const posX = chunkX * this.chunkWorldSize - halfX;
                const posZ = chunkZ * this.chunkWorldSize - halfZ;

                vertexOffset = this._appendLogicalChunk(
                    posX,
                    posZ,
                    halfField,
                    offsetLimit,
                    vertexOffset
                );
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    /** Appends the geometry for one logical chunk into the shared batch arrays. */
    _appendLogicalChunk(posX, posZ, halfField, offsetLimit, vertexOffset) {
        for (let gz = 0; gz < this.gridSize; gz++) {
            for (let gx = 0; gx < this.gridSize; gx++) {
                let centerX = gx * this.spacing - halfField + posX;
                let centerZ = gz * this.spacing - halfField + posZ;

                centerX += this.random(-offsetLimit, offsetLimit);
                centerZ += this.random(-offsetLimit, offsetLimit);

                if (!this._isInsideTerrain(centerX, centerZ)) {
                    continue;
                }

                const h = this.height * this.random(0.8, 1.25);
                const w = this.width * this.random(0.8, 1.2);
                const hw = w * 0.5;

                for (let i = 0; i < this.blades; i++) {
                    const angle = (i / this.blades) * Math.PI;
                    const cosA = Math.cos(angle);
                    const sinA = Math.sin(angle);

                    const dx = cosA * hw + this.random(-offsetLimit, offsetLimit);
                    const dz = sinA * hw + this.random(-offsetLimit, offsetLimit);

                    const blx = centerX - dx;
                    const blz = centerZ - dz;
                    const brx = centerX + dx;
                    const brz = centerZ + dz;
                    const tlx = centerX - dx + this.random(-0.5, 0.5);
                    const tlz = centerZ - dz + this.random(-0.5, 0.5);
                    const trx = centerX + dx + this.random(-0.5, 0.5);
                    const trz = centerZ + dz + this.random(-0.5, 0.5);

                    this.vertices.push(
                        blx, 0, blz,
                        brx, 0, brz,
                        tlx, h, tlz,
                        trx, h, trz
                    );

                    this.indices.push(
                        vertexOffset + 0,
                        vertexOffset + 1,
                        vertexOffset + 2,
                        vertexOffset + 2,
                        vertexOffset + 1,
                        vertexOffset + 3,
                        vertexOffset + 2,
                        vertexOffset + 1,
                        vertexOffset + 0,
                        vertexOffset + 3,
                        vertexOffset + 1,
                        vertexOffset + 2
                    );

                    const nx = -sinA;
                    const nz = cosA;
                    for (let j = 0; j < 4; j++) {
                        this.normals.push(nx, 0, nz);
                    }

                    this.texCoords.push(
                        0, 1,
                        1, 1,
                        0, 0,
                        1, 0
                    );

                    vertexOffset += 4;
                }
            }
        }

        return vertexOffset;
    }

    /** Prevents edge billboards from sampling outside the scaled terrain. */
    _isInsideTerrain(x, z) {
        const half = this.terrainSize * 0.5 - this.edgeInset;
        return Math.abs(x) <= half && Math.abs(z) <= half;
    }

    random(min, max) {
        return Math.random() * (max - min) + min;
    }
}

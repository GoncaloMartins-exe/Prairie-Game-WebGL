import { GrassChunk } from "../primitives/GrassChunk.js";


export class GrassField {

    constructor(scene, chunksX = 2, chunksZ = 2, chunkGridSize = 32, spacing = 1, extension = 0.2, height = 1) {
        this.scene = scene;

        this.chunks = [];

        this.chunksX = chunksX;
        this.chunksZ = chunksZ;

        this.chunkGridSize = chunkGridSize;
        this.spacing = spacing;

        this.chunkWorldSize = chunkGridSize * spacing;

        this.initChunks(extension, height);
    }

    initChunks(extension, height) {

        const halfX = (this.chunksX * this.chunkWorldSize) / 2;
        const halfZ = (this.chunksZ * this.chunkWorldSize) / 2;

        for (let z = 0; z < this.chunksZ; z++) {
            for (let x = 0; x < this.chunksX; x++) {

                const posX =
                    x * this.chunkWorldSize - halfX;

                const posZ =
                    z * this.chunkWorldSize - halfZ;

                const chunk = new GrassChunk(
                    this.scene,
                    posX,
                    posZ,
                    extension,
                    height,
                    this.chunkGridSize,
                    this.spacing
                );

                this.chunks.push(chunk);
            }
        }
    }

    update(deltaTime) {
        for (const chunk of this.chunks) {
            chunk.update(deltaTime);
        }
    }

    display() {
        for (const chunk of this.chunks) {
            chunk.display();
        }
    }
}
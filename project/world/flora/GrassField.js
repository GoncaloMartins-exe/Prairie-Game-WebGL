import { PERFORMANCE, SHADERS, TEXTURES, WORLD } from "../../core/SceneConstants.js";
import { CGFappearance, CGFshader, CGFtexture } from "../../lib/CGF.js";
import { GrassChunkBatch } from "./GrassChunkBatch.js";


/**
 * Dense billboard vegetation field used for grass and flower patches.
 *
 * The same class is reused with different textures and dimensions. It batches
 * logical chunks into larger meshes, shares shader resources across all fields,
 * and culls distant batches without changing the authored local density.
 */
export class GrassField {

    constructor(scene, texture, terrainSize = 1000.0,chunksX = 15, chunksZ = 15, chunkGridSize = 32, spacing = 2.2, height = 1, width = 2, blades = 3) {
        this.scene = scene;

        this.chunks = [];

        this.chunksX = chunksX;
        this.chunksZ = chunksZ;

        this.chunkGridSize = chunkGridSize;
        this.spacing = spacing;

        this.chunkWorldSize = chunkGridSize * spacing;
        this.blades = Math.max(1, blades ?? 3);

        this.cullingEnabled = PERFORMANCE.FLORA_CULLING_ENABLED ?? true;
        this.cullDistance = (PERFORMANCE.FLORA_CULL_DISTANCE ?? 420) * (WORLD.LAYOUT_SCALE ?? WORLD.MAP_SCALE ?? 1.0);
        this.cullHysteresis = PERFORMANCE.FLORA_CULL_HYSTERESIS ?? 40;
        this.maxBatchSize = PERFORMANCE.FLORA_MAX_BATCH_SIZE ?? 5;
        this.maxVerticesPerBatch = PERFORMANCE.FLORA_MAX_VERTICES_PER_BATCH ?? 60000;
        this.edgeInset = PERFORMANCE.FLORA_EDGE_INSET ?? 3.0;
        this.batchSize = this._computeBatchSize();
        
        this.time = 0.0;
        this.terrainSize = terrainSize;

        const sharedResources = GrassField.getSharedResources(scene);
        this.shader = sharedResources.shader;
        this.windTexture = sharedResources.windTexture;
        this.heightMapTexture = sharedResources.heightMapTexture;
        this.pathTexture = sharedResources.pathTexture;

        this.texture = new CGFtexture(this.scene, texture);

        this.appearance = null;
        this.initAppearance();

        this.initChunks(height, width);
    }

    /**
     * Builds combined batches instead of one GPU object per logical chunk.
     * The number and placement of individual blades remains unchanged.
     */
    initChunks(height, width) {
        for (let z = 0; z < this.chunksZ; z += this.batchSize) {
            for (let x = 0; x < this.chunksX; x += this.batchSize) {
                const chunksWide = Math.min(this.batchSize, this.chunksX - x);
                const chunksDeep = Math.min(this.batchSize, this.chunksZ - z);

                const batch = new GrassChunkBatch(
                    this.scene,
                    x,
                    z,
                    chunksWide,
                    chunksDeep,
                    {
                        totalChunksX: this.chunksX,
                        totalChunksZ: this.chunksZ,
                        chunkWorldSize: this.chunkWorldSize,
                        gridSize: this.chunkGridSize,
                        spacing: this.spacing,
                        blades: this.blades,
                        height,
                        width,
                        terrainSize: this.terrainSize,
                        edgeInset: this.edgeInset
                    }
                );

                this.chunks.push(batch);
            }
        }
    }

    /**
     * Chooses the largest square batch that stays below WebCGF's 16-bit index
     * limit. Dense grass uses smaller batches; lighter flower fields can be
     * grouped more aggressively.
     */
    _computeBatchSize() {
        const verticesPerLogicalChunk = this.chunkGridSize * this.chunkGridSize * this.blades * 4;
        const safeChunkCount = Math.max(1, Math.floor(this.maxVerticesPerBatch / verticesPerLogicalChunk));
        return Math.max(1, Math.min(this.maxBatchSize, Math.floor(Math.sqrt(safeChunkCount))));
    }

    /** Compiles shared shader/textures only once for all flora fields. */
    static getSharedResources(scene) {
        if (!scene._floraSharedResources) {
            const shader = new CGFshader(scene.gl, SHADERS.GRASS_TEXTURE_VERT, SHADERS.GRASS_TEXTURE_FRAG);
            shader.setUniformsValues({
                uSampler: 0,
                uSampler2: 1,
                uSampler3: 2,
                uSampler4: 3,
                terrainSize: WORLD.TERRAIN_SIZE ?? 1000.0,
                time: 0.0
            });

            scene._floraSharedResources = {
                shader,
                windTexture: new CGFtexture(scene, TEXTURES?.TERRAIN?.GRASS_WIND),
                heightMapTexture: new CGFtexture(scene, TEXTURES?.TERRAIN?.HEIGHT_MAP),
                pathTexture: new CGFtexture(scene, TEXTURES.TERRAIN.PATH_MAP)
            };
        }

        return scene._floraSharedResources;
    }

    initAppearance() {

        this.appearance = new CGFappearance(this.scene);

        this.appearance.setAmbient(1,1,1,1);
        this.appearance.setDiffuse(0,0,0,1);
        this.appearance.setSpecular(1,1,1,1);
        this.appearance.setShininess(10);
        this.appearance.setTexture(this.texture);
    }

    /** Advances the wind shader time used by this vegetation layer. */
    update(deltaTime) {
        this.time += deltaTime;
    }

    /** Applies the vegetation shader/textures and renders visible batches. */
    display() {
        this.scene.setActiveShader(this.shader);
        this.shader.setUniformsValues({
            terrainSize: this.terrainSize,
            time: this.time
        });

        this.appearance.apply();
        this.windTexture.bind(1);
        this.heightMapTexture.bind(2);
        this.pathTexture.bind(3);

        const focus = this._getCullFocus();
        for (const chunk of this.chunks) {
            if (this._shouldDisplayChunk(chunk, focus)) {
                chunk.display();
            }
        }

        this.pathTexture.unbind(3);
        this.heightMapTexture.unbind(2);
        this.windTexture.unbind(1);
        this.scene.setActiveShader(this.scene.defaultShader);
    }

    /**
     * Uses the current camera position as a conservative focus for culling. The
     * generated field remains dense; the renderer simply skips distant chunks
     * that are unlikely to contribute to the current view.
     */
    _getCullFocus() {
        const position = this.scene.camera?.position;
        if (position && position.length >= 3) {
            return [position[0], position[2]];
        }

        const wagonPosition = this.scene.wagon?.getPosition?.();
        if (wagonPosition) {
            return [wagonPosition[0], wagonPosition[2]];
        }

        return null;
    }

    /** Keeps a small hysteresis band so chunks do not flicker at the boundary. */
    _shouldDisplayChunk(chunk, focus) {
        if (!this.cullingEnabled || !focus) return true;

        const dx = chunk.centerX - focus[0];
        const dz = chunk.centerZ - focus[1];
        const distance = Math.sqrt(dx * dx + dz * dz);

        const visibleDistance = this.cullDistance + (chunk.radius ?? 0);
        const hiddenDistance = visibleDistance + this.cullHysteresis;

        if (chunk._visibleLastFrame) {
            chunk._visibleLastFrame = distance <= hiddenDistance;
        } else {
            chunk._visibleLastFrame = distance <= visibleDistance;
        }

        return chunk._visibleLastFrame;
    }
}
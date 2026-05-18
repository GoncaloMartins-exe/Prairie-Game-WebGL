import { SHADERS, TEXTURES } from "../core/SceneConstants.js";
import { CGFappearance, CGFshader, CGFtexture } from "../lib/CGF.js";
import { GrassChunk } from "../primitives/GrassChunk.js";


export class GrassField {

    constructor(scene, chunksX = 20, chunksZ = 20, chunkGridSize = 16, spacing = 2.2, extension = 0.4, height = 0.7) {
        this.scene = scene;

        this.chunks = [];

        this.chunksX = chunksX;
        this.chunksZ = chunksZ;

        this.chunkGridSize = chunkGridSize;
        this.spacing = spacing;

        this.chunkWorldSize = chunkGridSize * spacing;
        
        this.time = 0.0;

        this.vertexShader = SHADERS.GRASS_TEXTURE_VERT;
        this.fragmentShader = SHADERS.GRASS_TEXTURE_FRAG;
        this.shader = new CGFshader(scene.gl, this.vertexShader, this.fragmentShader);

        this.shader.setUniformsValues({
            uSampler: 0,
            uSampler2: 1,
            uSampler3: 2,
            time: this.time
        });

        this.texture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.GRASS);
        this.windTexture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.GRASS_WIND);
        this.heightMapTexture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.HEIGHT_MAP);

        this.appearance = null;
        this.initAppearance();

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

    initAppearance() {

        this.appearance = new CGFappearance(this.scene);

        this.appearance.setAmbient(1,1,1,1);
        this.appearance.setDiffuse(0,0,0,1);
        this.appearance.setSpecular(1,1,1,1);
        this.appearance.setShininess(10);
        this.appearance.setTexture(this.texture);
    }

    update(deltaTime) {
        this.time += deltaTime;
        this.shader.setUniformsValues({
            time: this.time
        });
    }

    display() {
        this.scene.setActiveShader(this.shader);

        this.appearance.apply();
        this.windTexture.bind(1);
        this.heightMapTexture.bind(2);

        for (const chunk of this.chunks) {
            chunk.display();
        }

        this.heightMapTexture.unbind(2);
        this.windTexture.unbind(1);
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}
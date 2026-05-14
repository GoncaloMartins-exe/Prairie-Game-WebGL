import { CGFappearance, CGFobject, CGFshader, CGFtexture } from '../lib/CGF.js';
import { SHADERS, TEXTURES } from '../core/SceneConstants.js';
import { createMaterial } from '../rendering/MaterialFactory.js';

export class MyGroundPlane extends CGFobject {
    constructor(scene, size = 1000, nrDivs = 100, textureRepeat = 80.0) {
        super(scene);

        this.size = size;
        this.nrDivs = nrDivs
        this.textureRepeat = textureRepeat;

        this.patchLength = size/nrDivs;

        const vertPath = SHADERS?.ELEVATION_VERT;
        const fragPath = SHADERS?.ELEVATION_FRAG;
        this.shader = new CGFshader(scene.gl, vertPath, fragPath);
        this.shader.setUniformsValues({
            uSampler: 0,
            uSampler2: 1,
            heightScale: 50.0,
            texelSize: 1.0 / 1024.0,
            terrainRepeat: this.textureRepeat
        });


        this.texture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.GROUND);
        this.heightMapTexture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.HEIGHT_MAP);
        this.appearance;
        
        this.initAppearance();
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const half = this.size / 2;
        
        // Vertices, Normals e Coordenadas da Textura
        for (let z = 0; z <= this.nrDivs; z++) {
            for (let x = 0; x <= this.nrDivs; x++) {

                const posX = -half + x * this.patchLength;
                const posZ = -half + z * this.patchLength;
                const posY = 0;

                this.vertices.push(posX, posY, posZ);

                this.normals.push(0, 1, 0);

                this.texCoords.push(
                    (x / this.nrDivs),
                    (z / this.nrDivs)
                );
            }
        }

        // Indices
        for (let z = 0; z < this.nrDivs; z++) {

            for (let x = 0; x < this.nrDivs; x++) {

                const topLeft = z * (this.nrDivs + 1) + x;
                const topRight = topLeft + 1;

                const bottomLeft = topLeft + this.nrDivs + 1;
                const bottomRight = bottomLeft + 1;

                // First triangle
                this.indices.push(topLeft);
                this.indices.push(bottomLeft);
                this.indices.push(topRight);

                // Second triangle
                this.indices.push(topRight);
                this.indices.push(bottomLeft);
                this.indices.push(bottomRight);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    initAppearance() {

        this.appearance = new CGFappearance(this.scene);

        this.appearance.setAmbient(1,0,0,1);
        this.appearance.setDiffuse(0,0,0,1);
        this.appearance.setSpecular(1,1,1,1);
        this.appearance.setShininess(10);
        this.appearance.setTexture(this.texture);
    }

    setFillMode() {
        this.primitiveType = this.scene.gl.TRIANGLE_STRIP;
    }

    setLineMode() {
        this.primitiveType = this.scene.gl.LINES;
    }

    display() {
        //TODO: A iluminação no shader da elevação ta hard coded. era bom ver se dava pra passar a posição da luz do sol pelo menos
        this.scene.setActiveShader(this.shader);

        this.appearance.apply();

        this.heightMapTexture.bind(1);

        super.display();

        this.heightMapTexture.unbind(1);

        this.scene.setActiveShader(this.scene.defaultShader);
    }
}

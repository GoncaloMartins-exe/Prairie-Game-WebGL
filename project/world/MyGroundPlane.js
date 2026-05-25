import { CGFappearance, CGFobject, CGFshader, CGFtexture } from '../lib/CGF.js';
import { SHADERS, TEXTURES } from '../core/SceneConstants.js';
import { createMaterial } from '../rendering/MaterialFactory.js';

export class MyGroundPlane extends CGFobject {
    constructor(scene, size = 1000, nrDivs = 100, textureRepeat = 50.0) {
        super(scene);

        this.size = size;
        this.nrDivs = nrDivs
        this.textureRepeat = textureRepeat;

        this.patchLength = size/nrDivs;

        const vertPath = SHADERS?.ELEVATION_VERT;
        const fragPath = SHADERS?.ELEVATION_FRAG;
        this.shader = new CGFshader(scene.gl, vertPath, fragPath);


        this.texture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.GROUND);
        // this.heightMapTexture = new CGFtexture(this.scene, TEXTURES?.TERRAIN?.HEIGHT_MAP);
        this.appearance;

        this.heightScale = 50.0;
        this.heightData = null;
        this.heightMapSize = 0;

        this.initAppearance();
        this.loadHeightMap(TEXTURES?.TERRAIN?.HEIGHT_MAP);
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

                const u = x / this.nrDivs;
                const v = z / this.nrDivs;

                const posY = this.calculateElevation(u, v);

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

    loadHeightMap(path) {
        const img = new Image();

        img.onload = () => {

            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(
                0,
                0,
                img.width,
                img.height
            );

            this.heightData = imageData.data;
            this.heightMapSize = img.width;

            this.initBuffers();
        };

        img.src = path;
    }

    initAppearance() {

        this.appearance = new CGFappearance(this.scene);

        this.appearance.setAmbient(1,1,1,1);
        this.appearance.setDiffuse(1,1,1,1);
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

    calculateElevation(u, v) {

        if (!this.heightData) return 0;

        const x = Math.floor(u * (this.heightMapSize - 1));
        const y = Math.floor(v * (this.heightMapSize - 1));

        const index = (y * this.heightMapSize + x) * 4;

        const value = this.heightData[index];
        const normalized = value / 255.0;

        return normalized * this.heightScale;
    }

    display() {
        //TODO: A iluminação no shader da elevação ta hard coded. era bom ver se dava pra passar a posição da luz do sol pelo menos

        this.appearance.apply();
        super.display();

    }
}

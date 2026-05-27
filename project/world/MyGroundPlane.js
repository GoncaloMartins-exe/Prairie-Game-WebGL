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

        this.texture = new CGFtexture(this.scene, TEXTURES.TERRAIN.GROUND);
        this.pathTexture = new CGFtexture(this.scene, TEXTURES.TERRAIN.PATH_MAP);
        this.appearance = null;

        this.vertexShader = SHADERS.GROUND_PLANE_VERT;
        this.fragmentShader = SHADERS.GROUND_PLANE_FRAG;
        this.shader = new CGFshader(scene.gl, this.vertexShader, this.fragmentShader);

        this.shader.setUniformsValues({
            groundTexture: 0,
            pathMap: 1,
            terrainRepeat: textureRepeat,
            terrainSize: size
        });

        this.heightScale = 50.0;
        this.heightData = null;
        this.heightMapSize = 0;

        this.pathData = null;
        this.pathMapSize = 0;

        this.initAppearance();
        this.loadHeightMap(TEXTURES.TERRAIN.HEIGHT_MAP);
        this.loadPathMap(TEXTURES.TERRAIN.PATH_MAP);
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

                const left  = this.calculateElevation(Math.max(u - 1/this.nrDivs, 0), v);
                const right = this.calculateElevation(Math.min(u + 1/this.nrDivs, 1), v);

                const down = this.calculateElevation(u, Math.max(v - 1/this.nrDivs, 0));
                const up   = this.calculateElevation(u, Math.min(v + 1/this.nrDivs, 1));

                const nx = left - right;
                const ny = 2.0;
                const nz = down - up;

                const len = Math.sqrt(nx*nx + ny*ny + nz*nz);

                this.normals.push(
                    nx / len,
                    ny / len,
                    nz / len
                );

                const txU = x / this.nrDivs;
                const txV = z / this.nrDivs;

                this.texCoords.push(
                    txU * this.textureRepeat,
                    txV * this.textureRepeat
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

    loadPathMap(path) {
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

            this.pathData = imageData.data;
            this.pathMapSize = img.width;

            this.initBuffers();
        };

        img.src = path;
    }

    getPathValue(u, v) {
        if (!this.pathData) return 0;

        const x = Math.floor(u * (this.pathMapSize - 1));
        const y = Math.floor(v * (this.pathMapSize - 1));

        const index = (y * this.pathMapSize + x) * 4;

        const r = this.pathData[index];

        return r / 255.0;
    }

    initAppearance() {

        this.appearance = new CGFappearance(this.scene);

        this.appearance.setAmbient(1,1,1,1);
        this.appearance.setDiffuse(1,1,1,1);
        this.appearance.setSpecular(0,0,0,1);
        this.appearance.setShininess(1);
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
        if (!this.heightData) return;

        this.scene.setActiveShader(this.shader);
        this.appearance.apply();
        this.pathTexture.bind(1);

        super.display();

        this.pathTexture.unbind(1);
        this.scene.setActiveShader(this.scene.defaultShader);
    }

    getHeightAt(worldX, worldZ) {
        if (!this.heightData) return 0;

        const half = this.size / 2;
        
        const u = (worldX + half) / this.size;
        const v = (worldZ + half) / this.size;

        const clampedU = Math.max(0, Math.min(1, u));
        const clampedV = Math.max(0, Math.min(1, v));

        return this.calculateElevation(clampedU, clampedV);
    }

    getSmoothHeightAt(worldX, worldZ) {
        if (!this.heightData) return 0;

        const half = this.size / 2;
        const u = (worldX + half) / this.size;
        const v = (worldZ + half) / this.size;

        const clampedU = Math.max(0, Math.min(1, u));
        const clampedV = Math.max(0, Math.min(1, v));

        const texX = clampedU * (this.heightMapSize - 1);
        const texY = clampedV * (this.heightMapSize - 1);

        const x0 = Math.floor(texX);
        const x1 = Math.min(x0 + 1, this.heightMapSize - 1);
        const y0 = Math.floor(texY);
        const y1 = Math.min(y0 + 1, this.heightMapSize - 1);

        const fx = texX - x0;
        const fy = texY - y0;

        const getPixelHeight = (px, py) => {
            const index = (py * this.heightMapSize + px) * 4;
            return (this.heightData[index] / 255.0) * this.heightScale;
        };

        const h00 = getPixelHeight(x0, y0);
        const h10 = getPixelHeight(x1, y0);
        const h01 = getPixelHeight(x0, y1);
        const h11 = getPixelHeight(x1, y1);

        const h0 = h00 * (1 - fx) + h10 * fx;
        const h1 = h01 * (1 - fx) + h11 * fx;

        return h0 * (1 - fy) + h1 * fy;
    }

    isOnPath(worldX, worldZ) {
        if (!this.pathData) return true;

        const half = this.size / 2;
        
        const u = (worldX + half) / this.size;
        const v = (worldZ + half) / this.size;

        const clampedU = Math.max(0, Math.min(1, u));
        const clampedV = Math.max(0, Math.min(1, v));

        const pathValue = this.getPathValue(clampedU, clampedV);

        return pathValue > 0.5;
    }
}

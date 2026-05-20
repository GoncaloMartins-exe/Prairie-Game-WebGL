import { CGFobject } from '../lib/CGF.js';

export class MyOBJModel extends CGFobject {
    constructor(scene, url) {
        super(scene);
        
        this.loaded = false;
        
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        this.loadOBJ(url);
    }

    async loadOBJ(url) {
        try {
            const response = await fetch(url);
            const text = await response.text();
            this.parseOBJ(text);
            this.initGLBuffers();
            this.loaded = true;
        } catch (error) {
            console.error("Erro ao carregar o ficheiro OBJ: " + url, error);
        }
    }

    parseOBJ(text) {
        const lines = text.split('\n');
        
        const temp_vertices = [];
        const temp_normals = [];
        const temp_texCoords = [];
        
        const vertexMap = new Map();
        let vertexCounter = 0;

        const addVertex = (vertexData) => {
            if (!vertexMap.has(vertexData)) {
                const parts = vertexData.split('/');
                const vIdx  = parseInt(parts[0]) - 1;
                const vtIdx = parts[1] && parts[1] !== '' ? parseInt(parts[1]) - 1 : -1;
                const vnIdx = parts[2] && parts[2] !== '' ? parseInt(parts[2]) - 1 : -1;

                this.vertices.push(...temp_vertices[vIdx]);

                if (vtIdx >= 0 && temp_texCoords[vtIdx]) {
                    this.texCoords.push(temp_texCoords[vtIdx][0], 1.0 - temp_texCoords[vtIdx][1]);
                } else {
                    this.texCoords.push(0, 0);
                }

                if (vnIdx >= 0 && temp_normals[vnIdx]) {
                    this.normals.push(...temp_normals[vnIdx]);
                } else {
                    this.normals.push(0, 1, 0);
                }

                vertexMap.set(vertexData, vertexCounter);
                vertexCounter++;
            }
            return vertexMap.get(vertexData);
        };

        for (let line of lines) {
            line = line.trim();
            if (line.startsWith('#') || line === '') continue;

            const parts = line.split(/\s+/);
            const type = parts[0];

            if (type === 'v') {
                temp_vertices.push([parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3])]);
            } else if (type === 'vt') {
                temp_texCoords.push([parseFloat(parts[1]), parseFloat(parts[2])]);
            } else if (type === 'vn') {
                temp_normals.push([parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3])]);
            } else if (type === 'f') {
                const faceVerts = parts.slice(1).filter(p => p !== '');

                for (let i = 1; i < faceVerts.length - 1; i++) {
                    this.indices.push(addVertex(faceVerts[0]));
                    this.indices.push(addVertex(faceVerts[i]));
                    this.indices.push(addVertex(faceVerts[i + 1]));
                }
            }
        }

        this.centerAndNormalize();
    }

    centerAndNormalize() {
        const n = this.vertices.length / 3;
        if (n === 0) return;

        let minX = Infinity, minY = Infinity, minZ = Infinity;
        let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

        for (let i = 0; i < n; i++) {
            const x = this.vertices[i * 3];
            const y = this.vertices[i * 3 + 1];
            const z = this.vertices[i * 3 + 2];
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
            if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }

        const cx = (minX + maxX) * 0.5;
        const cy = minY;
        const cz = (minZ + maxZ) * 0.5;

        const sizeX = maxX - minX;
        const sizeY = maxY - minY;
        const sizeZ = maxZ - minZ;
        const maxSize = Math.max(sizeX, sizeY, sizeZ);
        const scale = maxSize > 0 ? 1.0 / maxSize : 1.0;

        for (let i = 0; i < n; i++) {
            this.vertices[i * 3]     = (this.vertices[i * 3]     - cx) * scale;
            this.vertices[i * 3 + 1] = (this.vertices[i * 3 + 1] - cy) * scale;
            this.vertices[i * 3 + 2] = (this.vertices[i * 3 + 2] - cz) * scale;
        }
    }

    display() {
        if (this.loaded) {
            super.display();
        }
    }
}
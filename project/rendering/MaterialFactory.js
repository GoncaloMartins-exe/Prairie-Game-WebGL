import { CGFappearance } from '../lib/CGF.js';

export function createMaterial(scene, {
    ambient = [0.2, 0.2, 0.2, 1.0],
    diffuse = [0.8, 0.8, 0.8, 1.0],
    specular = [0.0, 0.0, 0.0, 1.0],
    emission = null,
    shininess = 10.0,
    texture = null,
    wrapS = 'REPEAT',
    wrapT = 'REPEAT'
} = {}) {
    const material = new CGFappearance(scene);

    material.setAmbient(...ambient);
    material.setDiffuse(...diffuse);
    material.setSpecular(...specular);
    material.setShininess(shininess);

    if (emission) {
        material.setEmission(...emission);
    }

    if (texture) {
        material.loadTexture(texture);
        material.setTextureWrap(wrapS, wrapT);
    }

    return material;
}

export function resolveTexture(...paths) {
    return paths.find((path) => Boolean(path)) ?? null;
}

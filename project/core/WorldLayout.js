import { WORLD } from './SceneConstants.js';

/**
 * Shared world-coordinate helpers for the path/height-map based terrain.
 *
 * Authored X/Z coordinates are expressed against WORLD.AUTHORED_TERRAIN_SIZE.
 * The current terrain may be smaller than the authored map, so positions are
 * scaled by the current terrain footprint to keep the same UV position on the
 * path and height maps.
 */
export function mapScale() {
    return WORLD.MAP_SCALE ?? 1.0;
}

/** Returns the current terrain size derived from the active world scale. */
export function terrainSize() {
    return WORLD.TERRAIN_SIZE ?? ((WORLD.BASE_TERRAIN_SIZE ?? 1000) * mapScale());
}

/**
 * Returns the scale that preserves authored path/height-map UV positions.
 *
 * This intentionally differs from MAP_SCALE when the terrain footprint is made
 * smaller relative to the sky dome. Constants such as BARN.POSITION are written
 * against the original authored map size, so they must be scaled by the current
 * terrain size divided by that authored size.
 */
export function layoutScale() {
    if (typeof WORLD.LAYOUT_SCALE === 'number') return WORLD.LAYOUT_SCALE;
    return terrainSize() / (WORLD.AUTHORED_TERRAIN_SIZE ?? WORLD.BASE_TERRAIN_SIZE ?? 1000);
}

/** Scales an authored horizontal distance into current world space. */
export function scaleDistance(value) {
    return value * layoutScale();
}

/**
 * Converts an authored base-map position to current world coordinates.
 * The vertical component is intentionally not scaled.
 */
export function scalePositionXZ(position = [0, 0, 0]) {
    const scale = layoutScale();
    return [
        (position[0] ?? 0) * scale,
        position[1] ?? 0,
        (position[2] ?? 0) * scale
    ];
}

/** Converts a current world position to normalized map UV coordinates. */
export function worldToMapUV(x, z, size = terrainSize()) {
    const half = size * 0.5;
    return [
        (x + half) / size,
        (z + half) / size
    ];
}

/** Converts normalized map UV coordinates to current world coordinates. */
export function mapUVToWorld(u, v, y = 0, size = terrainSize()) {
    const half = size * 0.5;
    return [
        u * size - half,
        y,
        v * size - half
    ];
}

/** Returns a terrain height if the terrain data is available. */
export function terrainHeightAt(scene, x, z, fallback = 0) {
    const terrain = scene?.terrain;
    if (terrain && typeof terrain.getSmoothHeightAt === 'function' && terrain.heightData) {
        return terrain.getSmoothHeightAt(x, z);
    }

    return fallback;
}

/**
 * Converts an authored base-map position and snaps its Y value onto terrain.
 * The original Y component is treated as a small placement offset above ground.
 */
export function anchoredPositionOnTerrain(scene, basePosition = [0, 0, 0]) {
    const scaled = scalePositionXZ(basePosition);
    const groundY = terrainHeightAt(scene, scaled[0], scaled[2], 0);
    return [scaled[0], groundY + (basePosition[1] ?? 0), scaled[2]];
}

/** Tests whether an authored base-map position lands on the path map. */
export function isAnchoredPositionOnPath(scene, basePosition = [0, 0, 0]) {
    const scaled = scalePositionXZ(basePosition);
    const terrain = scene?.terrain;
    if (!terrain || typeof terrain.isOnPath !== 'function' || !terrain.pathData) return false;
    return terrain.isOnPath(scaled[0], scaled[2]);
}

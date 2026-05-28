import { HAY_BALE, ROCK, SPAWN, WAGON, WORLD } from '../core/SceneConstants.js';
import { scaleDistance, scalePositionXZ } from '../core/WorldLayout.js';
import { HayBale } from '../entities/props/HayBale.js';
import { Rock } from '../entities/props/Rock.js';
import { ArrowMarker } from '../entities/props/ArrowMarker.js';

/**
 * Creates terrain-aware gameplay props and registers their collision bodies.
 *
 * Rocks are spawned once per reset and remain static. Hay bales can be spawned
 * again during gameplay so the world keeps offering collectables after pickup.
 * Placement uses sector sampling over most of the terrain, which avoids the
 * visual impression that all items are clustered around the barn.
 */
export class SpawnSystem {
    constructor(scene, context = {}) {
        this.scene = scene;
        this.terrain = context.terrain ?? null;
        this.barn = context.barn ?? null;
        this.collisionSystem = context.collisionSystem ?? null;
        this.spawnSerial = 0;
    }

    /** Updates references that are created after the system itself. */
    setContext(context = {}) {
        this.terrain = context.terrain ?? this.terrain;
        this.barn = context.barn ?? this.barn;
        this.collisionSystem = context.collisionSystem ?? this.collisionSystem;
    }

    /**
     * Clears previous gameplay props, respawns static rocks and initial bales,
     * and returns arrays for the scene to render.
     */
    spawnAll() {
        const hayBales = [];
        const rocks = [];
        const arrowMarkers = [];

        this.spawnSerial = 0;
        this.collisionSystem?.clear?.();
        if (this.barn) this.collisionSystem?.register?.(this.barn);

        this.spawnHayBales(hayBales, arrowMarkers, rocks);
        this.spawnRocks(rocks, hayBales);

        return { hayBales, rocks, arrowMarkers };
    }

    /** Spawns the initial set of active hay bales. */
    spawnHayBales(hayBales, arrowMarkers, rocks = []) {
        const spawnCount = HAY_BALE.SPAWN_COUNT ?? 8;
        const onPathTarget = this._targetPathSpawnCount(spawnCount, SPAWN.HAY_ON_PATH_RATIO ?? 0.35);
        const preferences = this._shuffle([
            ...Array(onPathTarget).fill(true),
            ...Array(Math.max(0, spawnCount - onPathTarget)).fill(false)
        ]);

        let attempts = 0;
        for (let i = 0; i < preferences.length; i++) {
            const result = this._createHayBale({
                hayBales,
                rocks,
                preferOnPath: preferences[i],
                maxAttempts: 1200,
                barnPos: this._barnPosition(),
                sectorIndex: i,
                sectorTotal: preferences.length
            });

            attempts += result.attempts;
            this._acceptHayBale(result.item, hayBales, arrowMarkers);
        }

        while (hayBales.filter(bale => !bale.pickedUp).length < spawnCount && attempts < spawnCount * 3600) {
            const result = this._createHayBale({
                hayBales,
                rocks,
                preferOnPath: null,
                maxAttempts: 1200,
                barnPos: this._barnPosition(),
                sectorIndex: hayBales.length,
                sectorTotal: spawnCount
            });

            attempts += result.attempts;
            if (!this._acceptHayBale(result.item, hayBales, arrowMarkers)) break;
        }
    }

    /** Spawns static rock obstacles once. Rocks are not respawned during play. */
    spawnRocks(rocks, hayBales) {
        const count = ROCK.COUNT ?? 40;
        const onPathTarget = this._targetPathSpawnCount(count, SPAWN.ROCK_ON_PATH_RATIO ?? 0.25);
        const preferences = this._shuffle([
            ...Array(onPathTarget).fill(true),
            ...Array(Math.max(0, count - onPathTarget)).fill(false)
        ]);

        let attempts = 0;
        for (let i = 0; i < preferences.length; i++) {
            const result = this._createRock({
                rocks,
                hayBales,
                preferOnPath: preferences[i],
                maxAttempts: 1400,
                barnPos: this._barnPosition(),
                sectorIndex: i,
                sectorTotal: preferences.length
            });

            attempts += result.attempts;
            this._acceptRock(result.item, rocks);
        }

        while (rocks.length < count && attempts < count * 4200) {
            const result = this._createRock({
                rocks,
                hayBales,
                preferOnPath: null,
                maxAttempts: 1400,
                barnPos: this._barnPosition(),
                sectorIndex: rocks.length,
                sectorTotal: count
            });

            attempts += result.attempts;
            if (!this._acceptRock(result.item, rocks)) break;
        }
    }

    /**
     * Adds one replacement hay bale to the world and returns it.
     *
     * The method is used after pickup; it does not touch rocks, preserving the
     * intended distinction between renewable collectables and static obstacles.
     */
    spawnSingleHayBale(hayBales, arrowMarkers, rocks = [], options = {}) {
        const activeBales = hayBales.filter(bale => !bale.pickedUp);
        const result = this._createHayBale({
            hayBales: activeBales,
            rocks,
            preferOnPath: options.preferOnPath ?? null,
            maxAttempts: options.maxAttempts ?? 1800,
            barnPos: this._barnPosition(),
            sectorIndex: this.spawnSerial++,
            sectorTotal: HAY_BALE.SPAWN_COUNT ?? 8
        });

        if (!this._acceptHayBale(result.item, hayBales, arrowMarkers)) return null;
        return result.item;
    }

    /** Attempts to place one hay bale while respecting gameplay spacing constraints. */
    _createHayBale({ hayBales, rocks = [], preferOnPath, maxAttempts, barnPos, sectorIndex = null, sectorTotal = null }) {
        const minBarnDistance = HAY_BALE.MIN_SPAWN_DISTANCE_FROM_BARN ?? 22;
        const minBaleDistance = HAY_BALE.MIN_SPAWN_DISTANCE_FROM_OTHER_BALES ?? 18;
        const minRockDistance = (ROCK.MIN_DISTANCE_FROM_OTHER_ROCKS ?? 8) + (HAY_BALE.PICKUP_RADIUS ?? 3.2);

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            const [x, z] = this.randomPointInSpawnRadius(undefined, undefined, sectorIndex, sectorTotal);
            const candidate = [x, 0, z];

            if (!this._matchesPathPreference(x, z, preferOnPath)) continue;
            if (this.distanceXZ(candidate, barnPos) < minBarnDistance) continue;
            if (this.distanceXZ(candidate, this._wagonStartPosition()) < 18) continue;
            if (hayBales.some(bale => !bale.pickedUp && this.distanceXZ(candidate, bale.position) < minBaleDistance)) continue;
            if (rocks.some(rock => this.distanceXZ(candidate, rock.position) < minRockDistance)) continue;

            const y = this.getTerrainHeight(x, z);
            const rotation = Math.random() * Math.PI * 2;
            const scale = this.randomFloat(0.9, 1.15);

            return {
                item: new HayBale(this.scene, [x, y, z], rotation, scale),
                attempts: attempt
            };
        }

        return { item: null, attempts: maxAttempts };
    }

    /** Attempts to place one static rock obstacle while keeping paths playable. */
    _createRock({ rocks, hayBales, preferOnPath, maxAttempts, barnPos, sectorIndex = null, sectorTotal = null }) {
        const minBarnDistance = ROCK.MIN_DISTANCE_FROM_BARN ?? 22;
        const minRockDistance = ROCK.MIN_DISTANCE_FROM_OTHER_ROCKS ?? 8;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            const [x, z] = this.randomPointInSpawnRadius(undefined, undefined, sectorIndex, sectorTotal);
            const candidate = [x, 0, z];

            if (!this._matchesPathPreference(x, z, preferOnPath)) continue;
            if (this.distanceXZ(candidate, barnPos) < minBarnDistance) continue;
            if (this.distanceXZ(candidate, this._wagonStartPosition()) < 18) continue;
            if (rocks.some(rock => this.distanceXZ(candidate, rock.position) < minRockDistance)) continue;
            if (hayBales.some(bale => !bale.pickedUp && this.distanceXZ(candidate, bale.position) < minRockDistance + HAY_BALE.PICKUP_RADIUS)) continue;

            const radius = this.randomFloat(ROCK.MIN_RADIUS ?? 0.9, ROCK.MAX_RADIUS ?? 1.9);
            const ratio = this.randomFloat(
                ROCK.HEIGHT_RADIUS_MIN_RATIO ?? 0.95,
                ROCK.HEIGHT_RADIUS_MAX_RATIO ?? 1.45
            );
            const height = Math.max(
                ROCK.MIN_HEIGHT ?? 1.25,
                Math.min(ROCK.MAX_HEIGHT ?? 2.8, radius * ratio)
            );
            const y = this.getTerrainHeight(x, z);
            const rotation = Math.random() * Math.PI * 2;
            const textureIndex = Math.floor(Math.random() * 3);
            const presetCount = ROCK.PRESET_MESH_COUNT ?? 8;
            const seed = rocks.length % presetCount;

            return {
                item: new Rock(this.scene, [x, y, z], radius, height, rotation, textureIndex, seed),
                attempts: attempt
            };
        }

        return { item: null, attempts: maxAttempts };
    }

    /** Adds an accepted bale to rendering, marker, and collision lists. */
    _acceptHayBale(bale, hayBales, arrowMarkers) {
        if (!bale) return false;

        hayBales.push(bale);
        arrowMarkers.push(new ArrowMarker(this.scene, bale));
        this.collisionSystem?.register?.(bale);
        return true;
    }

    /** Adds an accepted rock to rendering and collision lists. */
    _acceptRock(rock, rocks) {
        if (!rock) return false;

        rocks.push(rock);
        this.collisionSystem?.register?.(rock);
        return true;
    }

    _barnPosition() {
        return this.barn?.getPosition?.() ?? [0, 0, 0];
    }

    _wagonStartPosition() {
        return scalePositionXZ(WAGON.START_POSITION ?? [0, 0, 0]);
    }

    _targetPathSpawnCount(total, ratio) {
        if (total <= 1) return total;
        return Math.max(1, Math.min(total - 1, Math.round(total * ratio)));
    }

    _matchesPathPreference(x, z, preferOnPath) {
        if (preferOnPath === null || preferOnPath === undefined) return true;
        return this.isOnPath(x, z) === preferOnPath;
    }

    _terrainSpawnBounds() {
        const terrainSize = this.terrain?.size ?? WORLD.TERRAIN_SIZE ?? 1000;
        const half = terrainSize * 0.5;
        const edgeMargin = SPAWN.EDGE_MARGIN ?? WORLD.MAP_EDGE_MARGIN ?? 35;
        const limit = Math.max(25, half - edgeMargin);
        return { minX: -limit, maxX: limit, minZ: -limit, maxZ: limit };
    }

    _terrainSpawnRadius() {
        const bounds = this._terrainSpawnBounds();
        return Math.min(bounds.maxX, bounds.maxZ);
    }

    _shuffle(values) {
        const shuffled = [...values];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    isOnPath(x, z) {
        return this.getPathValueAt(x, z) >= (SPAWN.PATH_VALUE_THRESHOLD ?? 0.42);
    }

    getTerrainHeight(x, z) {
        if (typeof this.terrain?.getSmoothHeightAt === 'function') {
            return this.terrain.getSmoothHeightAt(x, z);
        }
        return 0;
    }

    /** Samples the terrain path map at a world-space point. */
    getPathValueAt(x, z) {
        if (typeof this.terrain?.getPathValue !== 'function') return 0;

        const halfSize = this.terrain.size / 2;
        const u = (x + halfSize) / this.terrain.size;
        const v = (z + halfSize) / this.terrain.size;

        return this.terrain.getPathValue(
            Math.max(0, Math.min(1, u)),
            Math.max(0, Math.min(1, v))
        );
    }

    /**
     * Returns a random point inside the square terrain footprint.
     *
     * Sector sampling uses grid cells instead of radial wedges so objects can
     * appear near side and corner paths. A minimum distance from the hub is
     * still respected to keep the barn area readable at the start of a run.
     */
    randomPointInSpawnRadius(_radius = this._terrainSpawnRadius(), minRadius = scaleDistance(SPAWN.MIN_SPAWN_RADIUS ?? 70), sectorIndex = null, sectorTotal = null) {
        const bounds = this._terrainSpawnBounds();
        const minDistance = Math.max(0, minRadius);

        for (let attempt = 0; attempt < 60; attempt++) {
            let x;
            let z;

            if (sectorIndex !== null && sectorTotal && sectorTotal > 0) {
                const grid = Math.ceil(Math.sqrt(sectorTotal));
                const cell = sectorIndex % (grid * grid);
                const ix = cell % grid;
                const iz = Math.floor(cell / grid);
                const cellW = (bounds.maxX - bounds.minX) / grid;
                const cellD = (bounds.maxZ - bounds.minZ) / grid;

                x = bounds.minX + (ix + Math.random()) * cellW;
                z = bounds.minZ + (iz + Math.random()) * cellD;
            } else {
                x = this.randomFloat(bounds.minX, bounds.maxX);
                z = this.randomFloat(bounds.minZ, bounds.maxZ);
            }

            if (Math.sqrt(x * x + z * z) >= minDistance) return [x, z];
        }

        return [
            this.randomFloat(bounds.minX, bounds.maxX),
            this.randomFloat(bounds.minZ, bounds.maxZ)
        ];
    }

    randomFloat(min, max) {
        return min + Math.random() * (max - min);
    }

    distanceXZ(a, b) {
        const dx = a[0] - b[0];
        const dz = a[2] - b[2];
        return Math.sqrt(dx * dx + dz * dz);
    }
}

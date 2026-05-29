import { CGFscene, CGFcamera, CGFaxis } from '../lib/CGF.js';

import { SkyDome } from '../world/sky/SkyDome.js';
import { CloudLayer } from '../world/sky/CloudLayer.js';
import { HorizonRing } from '../world/sky/HorizonRing.js';
import { MyGroundPlane } from '../world/MyGroundPlane.js';
import { Barn } from '../entities/barn/Barn.js';
import { DeliveryZone } from '../entities/barn/DeliveryZone.js';
import { GameState } from '../state/GameState.js';
import { Wagon } from '../entities/wagon/Wagon.js';
import { MyCube } from '../primitives/MyCube.js';
import { MyRing } from '../primitives/MyRing.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { GameplaySystem } from '../systems/GameplaySystem.js';
import { SpawnSystem } from '../systems/SpawnSystem.js';
import { OverlaySystem } from '../systems/OverlaySystem.js';
import { MiniMapSystem } from '../systems/MiniMapSystem.js';
import { HUDSystem } from '../systems/HUDSystem.js';

import { CAMERA, DEBUG, GAMEPLAY, HAY_BALE, LIGHTING, PERFORMANCE, ROCK, TEXTURES, WORLD } from './SceneConstants.js';
import { GrassField } from '../world/flora/GrassField.js';

/**
 * Main WebCGF scene used by the application.
 *
 * The scene owns render order, cameras, lighting, and high-level system wiring.
 * Stateful gameplay behavior is delegated to dedicated systems so rendering code
 * stays separate from collision, spawning, and scoring rules.
 */
export class MyIncrementalScene extends CGFscene {
    constructor() {
        super();

        // Rendered world objects. These are created during initWorldObjects()
        // because WebCGF resources require an initialized scene/application.
        this.axis = null;
        this.skyDome = null;
        this.cloudLayer = null;
        this.horizonRing = null;
        this.terrain = null;
        this.barn = null;
        this.hayBales = [];
        this.rocks = [];
        this.arrowMarkers = [];
        this.deliveryZone = null;

        // Gameplay state and systems. The scene coordinates these objects, but
        // detailed behavior lives in the systems to avoid a monolithic scene file.
        this.gameState = null;
        this.showHitboxes = false;
        this._hitboxCube = null;
        this._hitboxRing = null;
        this.collisionSystem = null;
        this.spawnSystem = null;
        this.gameplaySystem = null;

        // DOM/canvas interface layers rendered above WebGL.
        this.overlaySystem = null;
        this.miniMapSystem = null;
        this.hudSystem = null;

        this.previousTestKeys = {};
        this.lastTime = undefined;
        this.showClouds = DEBUG.SHOW_CLOUDS;
        this.showHorizon = DEBUG.SHOW_HORIZON;

        this.cameraMode = 0;
        this.orbitAngle = 0;
        this.freeCameraState = {
            position: null,
            target: null
        };

        this.grassField = null;
        this.pinkFlowers = null;
        this.whiteFlowers = null;
    }

    /**
     * WebCGF initialization entrypoint.
     *
     * The order is important: cameras/lights/GL state are configured first, then
     * world objects and systems are created. setUpdatePeriod(16) requests a
     * regular update loop close to 60 FPS.
     */
    init(application) {
        super.init(application);

        this.initCameras();
        this.initLights();
        this.initGLState();
        this.initWorldObjects();

        this.setUpdatePeriod(16);
        return true;
    }

    /** Configures global WebGL state shared by all scene objects. */
    initGLState() {
        this.gl.clearColor(0.55, 0.75, 0.95, 1.0);
        this.gl.clearDepth(100.0);
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.disable(this.gl.CULL_FACE);
        this.gl.depthFunc(this.gl.LEQUAL);
        this.enableTextures(true);
    }

    /**
     * Creates scene entities and behavior systems.
     *
     * Terrain-dependent objects are positioned twice: first with their authored
     * fallback values, then again after the height/path maps finish loading.
     */
    initWorldObjects() {
        this.axis = new CGFaxis(this, DEBUG.AXIS_SIZE);
        this.skyDome = new SkyDome(this);
        this.cloudLayer = new CloudLayer(this);
        this.horizonRing = new HorizonRing(this);
        this.gameState = new GameState({
            initialHealth: GAMEPLAY?.INITIAL_HP ?? 100,
            damageDisplayDuration: 0.9,
            healDisplayDuration: 1.2
        });
        this.overlaySystem = new OverlaySystem(this.gameState);
        this.hudSystem = new HUDSystem(this.gameState, {
            enabled: GAMEPLAY.SHOW_HUD !== false,
            maxHealth: GAMEPLAY.INITIAL_HP ?? 100
        });

        this.initTerrain();
        this.initBarn();
        this.wagon = new Wagon(this);

        this._hitboxCube = new MyCube(this);
        this._hitboxRing = new MyRing(this, 0.965, 1.0, 96);

        this.collisionSystem = new CollisionSystem({
            damageCooldown: ROCK.DAMAGE_COOLDOWN,
            damageMin: ROCK.DAMAGE_MIN,
            damageMax: ROCK.DAMAGE_MAX
        }).register(this.barn);

        this.spawnSystem = new SpawnSystem(this, {
            terrain: this.terrain,
            barn: this.barn,
            collisionSystem: this.collisionSystem
        });

        this.gameplaySystem = new GameplaySystem(this.gameState, {
            hpLossPerSecond: GAMEPLAY?.HP_LOSS_PER_SECOND ?? 1,
            pickupRadius: HAY_BALE.PICKUP_RADIUS,
            visibleRadius: HAY_BALE.VISIBLE_RADIUS,
            revealOnlyNearWagon: HAY_BALE.REVEAL_ONLY_NEAR_WAGON,
            respawnDelay: HAY_BALE.RESPAWN_DELAY
        });

        this.miniMapSystem = new MiniMapSystem({
            enabled: GAMEPLAY.SHOW_MINIMAP !== false,
            size: GAMEPLAY.MINIMAP_SIZE ?? 176,
            updateInterval: GAMEPLAY.MINIMAP_UPDATE_INTERVAL ?? 0.12
        });

        // Height/path maps are loaded asynchronously by image callbacks.
        // Spawning before both are available would place objects at flat Y=0 or
        // ignore path preferences, so the scene waits before final alignment.
        const checkTerrainReady = () => {
            if (this.terrain && this.terrain.pathData && this.terrain.heightData) {
                this.alignAnchoredObjectsToTerrain();
                this.spawnGameplayItems();
            } else {
                setTimeout(checkTerrainReady, 50);
            }
        };
        checkTerrainReady();
    }

    /**
     * Initializes the optional dat.GUI panel. The main gameplay interface is the
     * DOM HUD, so this panel is disabled by default and kept only as a compact
     * keyboard reference for development builds.
     */
    initGui(datGui) {
        if (GAMEPLAY.SHOW_DAT_GUI !== true) return false;

        this.initControlReference(datGui);
        return true;
    }

    /** Adds an optional keyboard-reference panel without gameplay side effects. */
    initControlReference(datGui) {
        if (GAMEPLAY.SHOW_CONTROL_REFERENCE !== true) return;

        const helpFolder = datGui.addFolder('Controls');
        const controls = {
            'P Pick Up Bale': 'Press key P near bale',
            'L Drop/Deliver Bale': 'Press key L',
            'Enter Start': 'Press Enter or Space',
            'R Restart': 'Press key R',
            'C Camera Mode': 'Press key C, includes loose camera',
            'Y Hitboxes': 'Press key Y'
        };

        for (const key of Object.keys(controls)) {
            helpFolder.add(controls, key).listen();
        }

        helpFolder.open();
    }

    /** Builds the heightmapped terrain and the dense batched flora fields. */
    initTerrain() {
        const terrainSize = WORLD.TERRAIN_SIZE;
        const terrainDivisions = this._scaledCount(PERFORMANCE.TERRAIN_DIVISIONS ?? 250, 96);

        this.terrain = new MyGroundPlane(this, terrainSize, terrainDivisions);
        this.grassField = new GrassField(
            this,
            TEXTURES.TERRAIN.GRASS,
            terrainSize,
            this._chunkCountForTerrain(PERFORMANCE.GRASS_CHUNKS_X ?? 15, PERFORMANCE.GRASS_GRID_SIZE ?? 32, PERFORMANCE.GRASS_SPACING ?? 2.2, 5),
            this._chunkCountForTerrain(PERFORMANCE.GRASS_CHUNKS_Z ?? 15, PERFORMANCE.GRASS_GRID_SIZE ?? 32, PERFORMANCE.GRASS_SPACING ?? 2.2, 5),
            PERFORMANCE.GRASS_GRID_SIZE ?? 32,
            PERFORMANCE.GRASS_SPACING ?? 2.2,
            PERFORMANCE.GRASS_HEIGHT ?? 1,
            PERFORMANCE.GRASS_WIDTH ?? 2,
            PERFORMANCE.GRASS_BLADES ?? 3
        );
        this.pinkFlowers = new GrassField(
            this,
            TEXTURES.TERRAIN.FLOWERS.PINK,
            terrainSize,
            this._chunkCountForTerrain(PERFORMANCE.PINK_FLOWER_CHUNKS_X ?? 15, PERFORMANCE.PINK_FLOWER_GRID_SIZE ?? 15, PERFORMANCE.PINK_FLOWER_SPACING ?? 5, 5),
            this._chunkCountForTerrain(PERFORMANCE.PINK_FLOWER_CHUNKS_Z ?? 15, PERFORMANCE.PINK_FLOWER_GRID_SIZE ?? 15, PERFORMANCE.PINK_FLOWER_SPACING ?? 5, 5),
            PERFORMANCE.PINK_FLOWER_GRID_SIZE ?? 15,
            PERFORMANCE.PINK_FLOWER_SPACING ?? 5,
            PERFORMANCE.PINK_FLOWER_HEIGHT ?? 1,
            PERFORMANCE.PINK_FLOWER_WIDTH ?? 1,
            PERFORMANCE.PINK_FLOWER_BLADES ?? 2
        );
        this.whiteFlowers = new GrassField(
            this,
            TEXTURES.TERRAIN.FLOWERS.WHITE,
            terrainSize,
            this._chunkCountForTerrain(PERFORMANCE.WHITE_FLOWER_CHUNKS_X ?? 15, PERFORMANCE.WHITE_FLOWER_GRID_SIZE ?? 7, PERFORMANCE.WHITE_FLOWER_SPACING ?? 10, 5),
            this._chunkCountForTerrain(PERFORMANCE.WHITE_FLOWER_CHUNKS_Z ?? 15, PERFORMANCE.WHITE_FLOWER_GRID_SIZE ?? 7, PERFORMANCE.WHITE_FLOWER_SPACING ?? 10, 5),
            PERFORMANCE.WHITE_FLOWER_GRID_SIZE ?? 7,
            PERFORMANCE.WHITE_FLOWER_SPACING ?? 10,
            PERFORMANCE.WHITE_FLOWER_HEIGHT ?? 1,
            PERFORMANCE.WHITE_FLOWER_WIDTH ?? 1,
            PERFORMANCE.WHITE_FLOWER_BLADES ?? 2
        );
    }

    /**
     * Scales mesh resolution by the actual terrain footprint. This preserves
     * approximately the same triangle size as the authored full-size map.
     */
    _scaledCount(baseValue, minimum = 1) {
        const scale = WORLD.LAYOUT_SCALE ?? (WORLD.MAP_SCALE ?? 1.0);
        return Math.max(minimum, Math.round(baseValue * scale));
    }

    /**
     * Computes just enough dense flora chunks to cover the current terrain.
     * Local density stays unchanged because spacing, grid size, and blade count
     * remain the authored values; only off-map wasted chunks are removed.
     */
    _chunkCountForTerrain(baseCount, gridSize, spacing, minimum = 1) {
        const terrainSize = WORLD.TERRAIN_SIZE ?? 1000;
        const chunkWorldSize = gridSize * spacing;
        const required = Math.ceil(terrainSize / chunkWorldSize);
        const bounded = Math.min(baseCount, Math.max(minimum, required));

        // Odd counts keep the authored field centered around the origin.
        return bounded % 2 === 0 ? Math.min(baseCount, bounded + 1) : bounded;
    }

    /** Creates barn geometry and its associated delivery-zone visual marker. */
    initBarn() {
        this.barn = new Barn(this);
        this.deliveryZone = new DeliveryZone(this);
        this.deliveryZone.setActive(false);
    }

    /**
     * Re-snaps authored layout anchors after asynchronous height/path maps load.
     * This keeps barn, wagon start, and delivery zone at their intended path-map
     * UVs when the terrain is scaled.
     */
    alignAnchoredObjectsToTerrain() {
        this.barn?.alignToTerrain?.();
        this.deliveryZone?.alignToTerrain?.();
        this.wagon?.alignToTerrain?.();
    }

    /** Creates the initial camera; updateCamera() takes over after the wagon exists. */
    initCameras() {
        this.camera = new CGFcamera(
            CAMERA.FOV,
            CAMERA.NEAR,
            CAMERA.FAR,
            CAMERA.INITIAL_POSITION,
            CAMERA.INITIAL_TARGET
        );
    }

    /** Configures the main sunlight used by terrain, props, barn, and wagon. */
    initLights() {
        this.lights[0].setPosition(...LIGHTING.SUN_POSITION);
        this.lights[0].setDiffuse(...LIGHTING.SUN_DIFFUSE);
        this.lights[0].setAmbient(...LIGHTING.SUN_AMBIENT);
        this.lights[0].enable();
        this.lights[0].update();
    }

    /**
     * Advances one simulation frame.
     *
     * WebCGF passes time in milliseconds. The scene converts it to seconds and
     * then runs systems in dependency order: input/state, movement, collision,
     * gameplay rules, UI, camera, and shader animation timers.
     */
    update(t) {
        const dt = this.lastTime === undefined ? 0 : (t - this.lastTime) / 1000.0;
        this.lastTime = t;

        // Environment animations run even on the start/game-over screens.
        this.skyDome.update(dt);
        if (this.showClouds) this.cloudLayer.update(dt);
        if (this.showHorizon) this.horizonRing.update(dt);

        this.barn.update(dt);

        // P and L are edge-triggered gameplay actions. Reading them once here
        // prevents a held key from collecting or dropping several bales per frame.
        const gameplayInput = {
            pickupPressed: this.wasKeyPressedOnce('KeyP'),
            dropPressed: this.wasKeyPressedOnce('KeyL')
        };

        this.handleSceneHotkeys();

        // Movement, HP drain, collision damage, and pickup/drop are disabled
        // until the player starts the run and after game over.
        const isRunning = this.gameState?.isRunning?.() ?? !this.gameState?.gameOver;
        if (this.wagon && isRunning) {
            this.wagon.update(dt);
        } else if (this.wagon) {
            this.wagon.speed = 0;
        }

        if (this.wagon && this.collisionSystem && isRunning) {
            this.collisionSystem.update(this.wagon, null, this.gameState, dt);
        } else {
            this.wagon?.clearNearbyBale?.();
        }

        this.deliveryZone.update(dt);
        this.gameplaySystem?.update({
            wagon: this.wagon,
            deliveryZone: this.deliveryZone,
            hayBales: this.hayBales,
            rocks: this.rocks,
            arrowMarkers: this.arrowMarkers,
            dt,
            input: isRunning ? gameplayInput : {},
            terrainHeightAt: (x, z) => this.getTerrainHeight(x, z),
            collisionSystem: this.collisionSystem,
            spawnSystem: this.spawnSystem
        });

        // DOM systems render above WebGL and only read gameplay state here.
        this.hudSystem?.update({ wagon: this.wagon });
        this.overlaySystem?.update();
        this.miniMapSystem?.update({
            wagon: this.wagon,
            barn: this.barn,
            deliveryZone: this.deliveryZone,
            hayBales: this.hayBales,
            rocks: this.rocks,
            terrainSize: this.terrain?.size ?? WORLD.TERRAIN_SIZE
        }, dt);
        this.updateCamera();

        // Vegetation shaders use the accumulated time uniform for wind motion.
        this.grassField.update(dt);
        this.pinkFlowers.update(dt);
        this.whiteFlowers.update(dt);
    }

    /** Handles one-shot scene-level controls such as start, restart, camera, and hitbox display. */
    handleSceneHotkeys() {
        if (!this.gameState) return;

        if (this.wasKeyPressedOnce('Enter') || this.wasKeyPressedOnce('Space')) {
            if (this.gameState.gameOver) this.restartGame(true);
            else this.gameState.start();
        }

        if (this.wasKeyPressedOnce('KeyR')) {
            this.restartGame(true);
        }

        if (this.wasKeyPressedOnce('KeyC')) {
            this.cameraMode = (this.cameraMode + 1) % 4;
        }

        if (this.wasKeyPressedOnce('KeyY')) {
            this.showHitboxes = !this.showHitboxes;
        }
    }

    /** Resets scene gameplay entities and optionally starts the run immediately. */
    restartGame(startImmediately = true) {
        this.gameState?.reset?.({ running: startImmediately });
        this.deliveryZone?.setActive(false);
        this.wagon?.reset();
        this.resetGameplayItems();
        this.overlaySystem?.update();
    }

    /** Reads keyboard state from whichever WebCGF interface object is active. */
    isKeyPressed(code) {
        if (this.inputInterface?.isKeyPressed) return this.inputInterface.isKeyPressed(code);
        if (this.gui?.isKeyPressed) return this.gui.isKeyPressed(code);
        if (this.interface?.isKeyPressed) return this.interface.isKeyPressed(code);
        return false;
    }

    /** Returns true only on the first frame a key becomes pressed. */
    wasKeyPressedOnce(code) {
        const currentlyPressed = this.isKeyPressed(code);
        const previouslyPressed = this.previousTestKeys[code] === true;
        this.previousTestKeys[code] = currentlyPressed;
        return currentlyPressed && !previouslyPressed;
    }

    /**
     * Updates the active camera mode.
     *
     * Modes 0 and 1 follow the wagon and use collision-aware placement. Mode 2
     * keeps a fixed camera position while looking at the wagon. Mode 3 is loose
     * camera, where the scene stops overriding the WebCGF camera transform.
     */
    updateCamera() {
        if (!this.wagon) return;

        const wPos = this.wagon.position;
        const cx = wPos[0];
        const cy = wPos[1];
        const cz = wPos[2];

        const target = [cx, cy + (CAMERA.FOLLOW_TARGET_HEIGHT ?? 2.6), cz];

        if (!this.lastTarget) {
            this.lastTarget = [target[0], target[1], target[2]];
            this.lastCameraMode = this.cameraMode;
        }

        if (this.lastCameraMode !== this.cameraMode) {
            this.lastCameraMode = this.cameraMode;
            if (this.cameraMode === 0) {
                const dirX = Math.sin(this.wagon.direction);
                const dirZ = Math.cos(this.wagon.direction);
                const backDistance = CAMERA.FOLLOW_BACK_DISTANCE ?? 10;
                const heightOffset = CAMERA.FOLLOW_HEIGHT_OFFSET ?? 3.0;
                this.camera.setPosition([cx - dirX * backDistance, target[1] + heightOffset, cz - dirZ * backDistance]);
            } else if (this.cameraMode === 1) {
                this.camera.setPosition([cx, target[1] + (CAMERA.ORBIT_DEFAULT_HEIGHT ?? 3.2), cz + (CAMERA.ORBIT_DEFAULT_DISTANCE ?? 12)]);
            } else if (this.cameraMode === 2) {
                this.camera2FixedPos = [this.camera.position[0], this.camera.position[1], this.camera.position[2]];
            } else if (this.cameraMode === 3) {
                this.freeCameraState.position = [this.camera.position[0], this.camera.position[1], this.camera.position[2]];
                this.freeCameraState.target = [...target];
                return;
            }
        }

        if (this.cameraMode === 2 && !this.camera2FixedPos) {
            this.camera2FixedPos = [this.camera.position[0], this.camera.position[1], this.camera.position[2]];
        }

        if (this.cameraMode === 3) {
            this.lastTarget = [target[0], target[1], target[2]];
            return;
        }

        let dxOld = this.camera.position[0] - this.lastTarget[0];
        let dyOld = this.camera.position[1] - this.lastTarget[1];
        let dzOld = this.camera.position[2] - this.lastTarget[2];

        let current3DDistance = Math.sqrt(dxOld * dxOld + dyOld * dyOld + dzOld * dzOld);
        const currentXZDistance = Math.sqrt(dxOld * dxOld + dzOld * dzOld);

        // =====================================================
        // Follow camera positioned behind the wagon.
        // =====================================================
        if (this.cameraMode === 0) {
            const baseBackDistance = CAMERA.FOLLOW_BACK_DISTANCE ?? 10;
            const baseHeightOffset = CAMERA.FOLLOW_HEIGHT_OFFSET ?? 3.0;
            const baseTotalDistance = Math.sqrt(baseBackDistance * baseBackDistance + baseHeightOffset * baseHeightOffset);

            const MIN_ZOOM_3D = 8;
            const MAX_ZOOM_3D = 30.0;

            let clampedDistance = Math.max(
                MIN_ZOOM_3D,
                Math.min(current3DDistance, MAX_ZOOM_3D)
            );

            const scale = clampedDistance / baseTotalDistance;

            const backDistance = baseBackDistance * scale;
            const heightOffset = baseHeightOffset * scale;

            const dirX = Math.sin(this.wagon.direction);
            const dirZ = Math.cos(this.wagon.direction);

            const x = cx - dirX * backDistance;
            const z = cz - dirZ * backDistance;
            const y = target[1] + heightOffset;

            const idealPos = [x, y, z];
            const safePos = this._calculateSafeCameraPos(target, idealPos);

            this.camera.setPosition(safePos);
            this.camera.setTarget(target);
        }

        // Orbital camera preserving user zoom around the wagon.
        else if (this.cameraMode === 1) {
            let radius = currentXZDistance;
            let heightOffset = dyOld;

            if (radius < 0.1) {
                radius = CAMERA.ORBIT_DEFAULT_DISTANCE ?? 12;
                heightOffset = CAMERA.ORBIT_DEFAULT_HEIGHT ?? 3.2;
            }

            const MIN_RADIUS = 5.0;
            const MAX_RADIUS = 28.0;
            radius = Math.max(MIN_RADIUS, Math.min(radius, MAX_RADIUS));

            const MIN_HEIGHT = 1.5;
            const MAX_HEIGHT = 15.0;
            heightOffset = Math.max(MIN_HEIGHT, Math.min(heightOffset, MAX_HEIGHT));

            this.orbitAngle = Math.atan2(dxOld, dzOld);

            const x = cx + Math.sin(this.orbitAngle) * radius;
            const z = cz + Math.cos(this.orbitAngle) * radius;
            const y = target[1] + heightOffset;

            const idealPos = [x, y, z];
            const safePos = this._calculateSafeCameraPos(target, idealPos);

            this.camera.setPosition(safePos);
            this.camera.setTarget(target);
        }

        // Fixed-position camera that keeps looking at the wagon.
        else if (this.cameraMode === 2) {
            this.camera.setPosition(this.camera2FixedPos);
            this.camera.setTarget(target);
        }

        this.lastTarget = [target[0], target[1], target[2]];
    }

    /**
     * Renders the scene in back-to-front logical order.
     *
     * Background elements are drawn first, then terrain/flora, then gameplay
     * entities and transparent feedback effects. UI overlays are not drawn here;
     * they are DOM/canvas layers managed by their own systems.
     */
    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();

        // Environment background.
        this.skyDome.display();
        if (this.showClouds) this.cloudLayer.display();
        if (this.showHorizon) this.horizonRing.display();

        // Terrain and batched vegetation.
        this.terrain.display();
        this.grassField.display();
        this.pinkFlowers.display();
        this.whiteFlowers.display();
        
        // Gameplay entities and landmarks.
        if (this.wagon) this.wagon.display();

        this.barn.display();
        this.setActiveShader(this.defaultShader);

        for (const rock of this.rocks) {
            rock.display();
        }

        for (const bale of this.hayBales) {
            bale.display();
        }

        for (const marker of this.arrowMarkers) {
            marker.display();
        }

        // Feedback and debug overlays are drawn last so they remain readable.
        this.setActiveShader(this.defaultShader);
        this.deliveryZone.display();
        this.setActiveShader(this.defaultShader);


        if (DEBUG.SHOW_AXIS) this.axis.display();

        if (this.showHitboxes && this.wagon) {
            this.collisionSystem.displayHitboxes(this, this.wagon, this.collisionSystem.collidables);
        }
    }

    /** Keeps the camera outside collidable objects when following the wagon. */
    _calculateSafeCameraPos(target, idealPos) {
        if (!this.collisionSystem || !this.collisionSystem.collidables) return idealPos;

        const dir = [
            idealPos[0] - target[0],
            idealPos[1] - target[1],
            idealPos[2] - target[2]
        ];

        const maxDistSq = dir[0]*dir[0] + dir[1]*dir[1] + dir[2]*dir[2];
        if (maxDistSq < 0.0001) return idealPos;

        const maxDist = Math.sqrt(maxDistSq);
        const ndir = [dir[0]/maxDist, dir[1]/maxDist, dir[2]/maxDist];

        let minHitDist = maxDist;
        
        // Safety margin to keep the near plane away from collision geometry.
        const CAM_RADIUS = 0.5; 

        for (const obj of this.collisionSystem.collidables) {
            // Collectables should not behave like camera blockers. Dropped hay
            // bales remain interactable for pickup, but ignoring them here
            // prevents the follow camera from snapping forward after a drop.
            if (obj?.isCollectible) continue;

            if (obj.getCollisionBoxes) {
                for (const box of obj.getCollisionBoxes()) {
                    const expBox = {
                        cx: box.cx, cy: box.cy, cz: box.cz,
                        hw: box.hw + CAM_RADIUS,
                        hh: box.hh + CAM_RADIUS,
                        hd: box.hd + CAM_RADIUS
                    };
                    const t = this._raycastAABB(target, ndir, expBox);
                    if (t !== null && t > 0 && t < minHitDist) {
                        minHitDist = t;
                    }
                }
            } else if (obj.getPosition && obj.getCollisionRadius) {
                const pos = obj.getPosition();
                const r = obj.getCollisionRadius() + CAM_RADIUS;
                const t = this._raycastSphere(target, ndir, pos, r);
                if (t !== null && t > 0 && t < minHitDist) {
                    minHitDist = t;
                }
            }
        }

        if (minHitDist < maxDist) {
            return [
                target[0] + ndir[0] * minHitDist,
                target[1] + ndir[1] * minHitDist,
                target[2] + ndir[2] * minHitDist
            ];
        }

        return idealPos;
    }

    /** Raycasts from the camera target to the desired camera position against an AABB. */
    _raycastAABB(origin, dir, box) {
        const min = [box.cx - box.hw, box.cy - box.hh, box.cz - box.hd];
        const max = [box.cx + box.hw, box.cy + box.hh, box.cz + box.hd];

        let tmin = -Infinity, tmax = Infinity;

        for (let i = 0; i < 3; i++) {
            if (Math.abs(dir[i]) < 0.000001) {
                if (origin[i] < min[i] || origin[i] > max[i]) return null;
            } else {
                let ood = 1.0 / dir[i];
                let t1 = (min[i] - origin[i]) * ood;
                let t2 = (max[i] - origin[i]) * ood;
                if (t1 > t2) { let temp = t1; t1 = t2; t2 = temp; }
                tmin = Math.max(tmin, t1);
                tmax = Math.min(tmax, t2);
                if (tmin > tmax) return null;
            }
        }
        return tmax < 0 ? null : tmin;
    }

    /** Raycasts from the camera target to the desired camera position against a sphere. */
    _raycastSphere(origin, dir, center, radius) {
        const oc = [origin[0] - center[0], origin[1] - center[1], origin[2] - center[2]];
        const b = 2.0 * (oc[0]*dir[0] + oc[1]*dir[1] + oc[2]*dir[2]);
        const c = (oc[0]*oc[0] + oc[1]*oc[1] + oc[2]*oc[2]) - radius*radius;
        let discriminant = b*b - 4*c;
        if (discriminant < 0) return null;
        let t = (-b - Math.sqrt(discriminant)) / 2.0;
        return t > 0 ? t : null;
    }

    /** Returns terrain height through SpawnSystem so all gameplay placement uses one sampler. */
    getTerrainHeight(x, z) {
        if (this.spawnSystem) {
            return this.spawnSystem.getTerrainHeight(x, z);
        }
        return 0;
    }

    /** Respawns collectables and obstacles, then exposes them for rendering. */
    resetGameplayItems() {
        this.gameplaySystem?.clearPendingRespawns?.();
        this.spawnGameplayItems();
    }

    /** Delegates terrain-aware item creation to SpawnSystem. */
    spawnGameplayItems() {
        this.spawnSystem?.setContext({
            terrain: this.terrain,
            barn: this.barn,
            collisionSystem: this.collisionSystem
        });

        const spawned = this.spawnSystem?.spawnAll();
        this.hayBales = spawned?.hayBales ?? [];
        this.rocks = spawned?.rocks ?? [];
        this.arrowMarkers = spawned?.arrowMarkers ?? [];

        this.gameplaySystem?.updateHayBaleVisibilityAndMarkers(
            this.wagon,
            this.hayBales,
            this.arrowMarkers,
            0
        );
    }
}

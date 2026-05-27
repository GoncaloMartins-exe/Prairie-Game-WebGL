import { CGFscene, CGFcamera, CGFaxis } from '../lib/CGF.js';

import { SkyDome } from '../world/sky/SkyDome.js';
import { CloudLayer } from '../world/sky/CloudLayer.js';
import { HorizonRing } from '../world/sky/HorizonRing.js';
import { MyGroundPlane } from '../world/MyGroundPlane.js';
import { Barn } from '../entities/barn/Barn.js';
import { DeliveryZone } from '../entities/barn/DeliveryZone.js';
import { GameState } from '../state/GameState.js';
import { UISystem } from '../systems/UISystem.js';
import { Wagon } from '../entities/wagon/Wagon.js';
import { createMaterial, resolveTexture } from '../rendering/MaterialFactory.js';
import { MyCube } from '../primitives/MyCube.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { HayBale } from '../entities/props/HayBale.js';

import { CAMERA, DEBUG, GAMEPLAY, HAY_BALE, LIGHTING, ROCK, TEXTURES, WORLD, WAGON } from './SceneConstants.js';
import { GrassField } from '../world/flora/GrassField.js';

export class MyIncrementalScene extends CGFscene {
    constructor() {
        super();

        this.axis = null;
        this.skyDome = null;
        this.cloudLayer = null;
        this.horizonRing = null;
        this.terrain = null;
        this.terrainAppearance = null;
        this.barn = null;
        this.hayBale = null;
        this.hayBales = [];
        this.deliveryZone = null;
        this.gameState = null;
        this.uiSystem = null;
        this.showHitboxes = false;
        this._hitboxCube = null;
        this.collidables = [];
        this.collisionSystem = null;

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

    init(application) {
        super.init(application);

        this.initCameras();
        this.initLights();
        this.initGLState();
        this.initWorldObjects();

        this.setUpdatePeriod(16);
        return true;
    }

    initGLState() {
        this.gl.clearColor(0.55, 0.75, 0.95, 1.0);
        this.gl.clearDepth(100.0);
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.disable(this.gl.CULL_FACE);
        this.gl.depthFunc(this.gl.LEQUAL);
        this.enableTextures(true);
    }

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

        this.initTerrain();
        this.initBarn();
        this.wagon = new Wagon(this);

        this._hitboxCube = new MyCube(this);

        this.collisionSystem = new CollisionSystem({
            damageCooldown: ROCK.DAMAGE_COOLDOWN,
            damageMin:      ROCK.DAMAGE_MIN,
            damageMax:      ROCK.DAMAGE_MAX
        }).register(this.barn);

        const checkTerrainReady = () => {
            if (this.terrain && this.terrain.pathData && this.terrain.heightData) {
                this.spawnHayBalesOnPath();
            } else {
                setTimeout(checkTerrainReady, 50);
            }
        };
        checkTerrainReady();
    }

    initGui(datGui) {
        if (this.uiSystem) return;

        this.uiSystem = new UISystem(this.gameState, datGui, {
            maxHealthDisplay: 200,
            maxDamageDisplay: 50,
            maxHealDisplay: 200,
            maxDeliveredBalesDisplay: HAY_BALE.SPAWN_COUNT,
            maxScoreDisplay: 600
        });

        this.initTestControls(datGui);
    }

    initTestControls(datGui) {
        const helpFolder = datGui.addFolder('UI Test Controls');
        const controls = {
            '1 Damage': 'Press key 1',
            '2 Heal': 'Press key 2',
            '3 Deliver Bale': 'Press key 3',
            '0 Toggle Zone': 'Press key 0',
            'R Reset': 'Press key R',
            'C Camera Mode': 'Press key C',
            'L Loose Camera': 'Press key L',
            'Y Hitboxes': 'Press key Y'
        };

        for (const key of Object.keys(controls)) {
            helpFolder.add(controls, key).listen();
        }

        helpFolder.open();
    }

    initTerrain() {
        const terrainSize = Math.max(WORLD.SKY_SCALE[0], WORLD.SKY_SCALE[2]) * 2.1;

        this.terrain = new MyGroundPlane(this, terrainSize, 250);
        this.grassField = new GrassField(this, TEXTURES.TERRAIN.GRASS, terrainSize);
        this.pinkFlowers = new GrassField(this, TEXTURES.TERRAIN.FLOWERS.PINK, terrainSize, 15, 15, 15, 5, 1, 1, 2);
        this.whiteFlowers = new GrassField(this, TEXTURES.TERRAIN.FLOWERS.WHITE, terrainSize, 15, 15, 7, 10, 1, 1, 2);
    }

    initBarn() {
        this.barn = new Barn(this);
        this.deliveryZone = new DeliveryZone(this);
        this.deliveryZone.setActive(false);
    }

    initCameras() {
        this.camera = new CGFcamera(
            CAMERA.FOV,
            CAMERA.NEAR,
            CAMERA.FAR,
            CAMERA.INITIAL_POSITION,
            CAMERA.INITIAL_TARGET
        );
    }

    initLights() {
        this.lights[0].setPosition(...LIGHTING.SUN_POSITION);
        this.lights[0].setDiffuse(...LIGHTING.SUN_DIFFUSE);
        this.lights[0].setAmbient(...LIGHTING.SUN_AMBIENT);
        this.lights[0].enable();
        this.lights[0].update();
    }

    update(t) {
        const dt = this.lastTime === undefined ? 0 : (t - this.lastTime) / 1000.0;
        this.lastTime = t;

        this.skyDome.update(dt);
        if (this.showClouds) this.cloudLayer.update(dt);
        if (this.showHorizon) this.horizonRing.update(dt);

        this.barn.update(dt);
        this.deliveryZone.update(dt, this.wagon);
        if (this.wagon) this.wagon.update(dt);

        if (this.wagon && this.collisionSystem) {
            this.collisionSystem.update(this.wagon, null, this.gameState, dt);
        }

        this.updateGameStateForTesting(dt);
        this.handleUITestKeys();
        this.uiSystem?.update();
        this.updateCamera();

        this.grassField.update(dt);
        this.pinkFlowers.update(dt);
        this.whiteFlowers.update(dt);
    }

    updateGameStateForTesting(dt) {
        if (!this.gameState || dt <= 0 || this.gameState.gameOver) return;
        this.gameState.tick(dt, GAMEPLAY?.HP_LOSS_PER_SECOND ?? 1);
    }

    handleUITestKeys() {
        if (!this.gameState) return;

        if (this.wasKeyPressedOnce('Digit1')) {
            this.gameState.applyDamage(this.randomInt(ROCK.DAMAGE_MIN, ROCK.DAMAGE_MAX));
        }

        if (this.wasKeyPressedOnce('Digit2')) {
            this.gameState.restoreHealth(HAY_BALE.HP_VALUE);
        }

        if (this.wasKeyPressedOnce('Digit3')) {
            this.registerDebugDelivery();
        }

        if (this.wasKeyPressedOnce('Digit0')) {
            this.deliveryZone?.setActive(!this.deliveryZone.active);
        }

        if (this.wasKeyPressedOnce('KeyR')) {
            this.gameState.reset();
            this.deliveryZone?.setActive(false);
            this.wagon?.reset();
            this.wagon.hayBalesCount = 0

            this.hayBales = [];
            if (this.collisionSystem) {
                this.collisionSystem.collidables = [this.barn]; 
                this.spawnHayBalesOnPath();
            }
        }

        if (this.wasKeyPressedOnce('KeyC')) {
            this.cameraMode = (this.cameraMode + 1) % 3;
        }

        if (this.wasKeyPressedOnce('KeyY')) {
            this.showHitboxes = !this.showHitboxes;
        }

        if (this.wasKeyPressedOnce('KeyL')){
            this.cameraMode = 3;
        }
    }

    registerDebugDelivery() {
        this.gameState.registerDeliveredBales?.(1);
        if (!this.gameState.registerDeliveredBales) this.gameState.deliveredBales += 1;

        this.gameState.restoreHealth(HAY_BALE.HP_VALUE);
        this.deliveryZone?.triggerDeliveryFeedback?.();

        // Occupancy remains explicit; the shortcut only emits a delivery event.
        this.deliveryZone?.setActive(false);
    }

    isKeyPressed(code) {
        if (this.inputInterface?.isKeyPressed) return this.inputInterface.isKeyPressed(code);
        if (this.gui?.isKeyPressed) return this.gui.isKeyPressed(code);
        if (this.interface?.isKeyPressed) return this.interface.isKeyPressed(code);
        return false;
    }

    wasKeyPressedOnce(code) {
        const currentlyPressed = this.isKeyPressed(code);
        const previouslyPressed = this.previousTestKeys[code] === true;
        this.previousTestKeys[code] = currentlyPressed;
        return currentlyPressed && !previouslyPressed;
    }

    updateCamera() {
        if (!this.wagon) return;

        const wPos = this.wagon.position;
        const cx = wPos[0];
        const cy = wPos[1];
        const cz = wPos[2];

        const target = [cx, cy + 1.5, cz];

        if (!this.lastTarget) {
            this.lastTarget = [target[0], target[1], target[2]];
            this.lastCameraMode = this.cameraMode;
        }

        if (this.lastCameraMode !== this.cameraMode) {
            this.lastCameraMode = this.cameraMode;
            if (this.cameraMode === 0) {
                const dirX = Math.sin(this.wagon.direction);
                const dirZ = Math.cos(this.wagon.direction);
                this.camera.setPosition([cx - dirX * 10, target[1] + 3.5, cz - dirZ * 10]);
            } else if (this.cameraMode === 1) {
                this.camera.setPosition([cx, target[1] + 3.5, cz + 12]);
            } else if (this.cameraMode === 2) {
                this.camera2FixedPos = [this.camera.position[0], this.camera.position[1], this.camera.position[2]];
            }
            else if (this.cameraMode === 3) {
                return;
            }
        }

        if (this.cameraMode === 2 && !this.camera2FixedPos) {
            this.camera2FixedPos = [this.camera.position[0], this.camera.position[1], this.camera.position[2]];
        }

        let dxOld = this.camera.position[0] - this.lastTarget[0];
        let dyOld = this.camera.position[1] - this.lastTarget[1];
        let dzOld = this.camera.position[2] - this.lastTarget[2];

        let current3DDistance = Math.sqrt(dxOld * dxOld + dyOld * dyOld + dzOld * dzOld);
        const currentXZDistance = Math.sqrt(dxOld * dxOld + dzOld * dzOld);

        // =====================================================
        // CAMERA 0 - FOLLOW FIXA ATRÁS DA CARROÇA
        // =====================================================
        if (this.cameraMode === 0) {
            const baseBackDistance = 10;
            const baseHeightOffset = 3.5;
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

        // CAMERA 1 - ORBITAL (Com Zoom)
        else if (this.cameraMode === 1) {
            let radius = currentXZDistance;
            let heightOffset = dyOld;

            if (radius < 0.1) {
                radius = 12;
                heightOffset = 3.5;
            }

            const MIN_RADIUS = 5.0;    // Raio mínimo horizontal
            const MAX_RADIUS = 28.0;   // Raio máximo horizontal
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

        // CAMERA 2 - CÂMARA FIXA NO ESPAÇO (Segue a carroça sem zoom)
        else if (this.cameraMode === 2) {
            this.camera.setPosition(this.camera2FixedPos);
            this.camera.setTarget(target);
        }

        this.lastTarget = [target[0], target[1], target[2]];
    }

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();

        this.skyDome.display();
        if (this.showClouds) this.cloudLayer.display();
        if (this.showHorizon) this.horizonRing.display();

        this.terrain.display();
        this.grassField.display();
        this.pinkFlowers.display();
        this.whiteFlowers.display();
        
        if (this.wagon) this.wagon.display();

        this.barn.display();
        this.setActiveShader(this.defaultShader);

        for (const bale of this.hayBales) {
            if (bale.visible) {
                bale.display();
            }
        }

        this.setActiveShader(this.defaultShader);
        this.deliveryZone.display();
        this.setActiveShader(this.defaultShader);


        if (DEBUG.SHOW_AXIS) this.axis.display();

        if (this.showHitboxes && this.wagon) {
            this.collisionSystem.displayHitboxes(this, this.wagon, this.collisionSystem.collidables);
        }
    }

    _displayHitboxes() {
        const gl = this.gl;

        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);

        this.setActiveShader(this.defaultShader);
        this.enableTextures(false);

        // Cor vermelha
        this.setAmbient(1, 0, 0, 1);
        this.setDiffuse(0, 0, 0, 1);
        this.setSpecular(0, 0, 0, 1);
        this.setEmission(1, 0, 0, 1);

        // Desenha as 12 arestas exteriores usando pequenos blocos lineares (t = espessura)
        const drawCage = (w, h, d, t = 0.02) => {
            // 4 arestas verticais ao longo do eixo Y
            for (let x of [-w/2, w/2]) {
                for (let z of [-d/2, d/2]) {
                    this.pushMatrix(); this.translate(x, 0, z); this.scale(t, h, t); this._hitboxCube.display(); this.popMatrix();
                }
            }
            // 4 arestas longitudinais ao longo do eixo Z
            for (let x of [-w/2, w/2]) {
                for (let y of [-h/2, h/2]) {
                    this.pushMatrix(); this.translate(x, y, 0); this.scale(t, t, d); this._hitboxCube.display(); this.popMatrix();
                }
            }
            // 4 arestas transversais ao longo do eixo X
            for (let y of [-h/2, h/2]) {
                for (let z of [-d/2, d/2]) {
                    this.pushMatrix(); this.translate(0, y, z); this.scale(w, t, t); this._hitboxCube.display(); this.popMatrix();
                }
            }
        };

        // HITBOX DIANTEIRA (Articulada)
        this.pushMatrix();
        this.translate(this.wagon.position[0], this.wagon.position[1], this.wagon.position[2]);
        this.rotate(this.wagon.direction, 0, 1, 0);
        const yFront = 0.65 + 0.02;
        this.translate(0, WAGON.FRONT_HITBOX_Y_CENTER - WAGON.FRONT_HITBOX_Y_CENTER + yFront, WAGON.FRONT_HITBOX_LOCAL_PIVOT_Z);
        this.rotate(this.wagon.frontWheelSteering, 0, 1, 0);
        this.translate(0, WAGON.FRONT_HITBOX_Y_CENTER, WAGON.FRONT_HITBOX_ASSEMBLY_Z);
        drawCage(WAGON.FRONT_HITBOX_W, WAGON.FRONT_HITBOX_H, WAGON.FRONT_HITBOX_D);
        this.popMatrix();

        // HITBOX TRASEIRA (Fixa)
        this.pushMatrix();
        this.translate(this.wagon.position[0], this.wagon.position[1], this.wagon.position[2]);
        this.rotate(this.wagon.direction, 0, 1, 0);
        this.translate(0, WAGON.REAR_HITBOX_Y_CENTER, WAGON.REAR_HITBOX_LOCAL_Z);
        drawCage(WAGON.REAR_HITBOX_W, WAGON.REAR_HITBOX_H, WAGON.REAR_HITBOX_D);
        this.popMatrix();

        this.enableTextures(true);
        gl.enable(gl.DEPTH_TEST);
    }

    // SISTEMA DE COLISÃO DA CÂMARA (RAYCASTING)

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
        
        // Margem de segurança para a câmara não cortar as texturas
        const CAM_RADIUS = 0.5; 

        for (const obj of this.collisionSystem.collidables) {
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

    _raycastSphere(origin, dir, center, radius) {
        const oc = [origin[0] - center[0], origin[1] - center[1], origin[2] - center[2]];
        const b = 2.0 * (oc[0]*dir[0] + oc[1]*dir[1] + oc[2]*dir[2]);
        const c = (oc[0]*oc[0] + oc[1]*oc[1] + oc[2]*oc[2]) - radius*radius;
        let discriminant = b*b - 4*c;
        if (discriminant < 0) return null;
        let t = (-b - Math.sqrt(discriminant)) / 2.0;
        return t > 0 ? t : null;
    }

    spawnHayBalesOnPath() {
        const size = this.terrain.size;
        const halfSize = size / 2;
        const barnPos = this.barn.getPosition ? this.barn.getPosition() : [0, 0, 0];

        let attempts = 0;
        const maxAttempts = 2000;

        while (this.hayBales.length < HAY_BALE.SPAWN_COUNT && attempts < maxAttempts) {
            attempts++;

            const x = (Math.random() * size) - halfSize;
            const z = (Math.random() * size) - halfSize;

            const u = (x + halfSize) / size;
            const v = (z + halfSize) / size;

            if (this.terrain.getPathValue(u, v) < 0.5) continue;

            const distToBarn = Math.sqrt((x - barnPos[0])**2 + (z - barnPos[2])**2);
            if (distToBarn < HAY_BALE.MIN_SPAWN_DISTANCE_FROM_BARN) continue;

            let tooCloseToOtherBale = false;
            for (const bale of this.hayBales) {
                const distToBale = Math.sqrt((x - bale.position[0])**2 + (z - bale.position[2])**2);
                if (distToBale < HAY_BALE.MIN_SPAWN_DISTANCE_FROM_OTHER_BALES) {
                    tooCloseToOtherBale = true;
                    break;
                }
            }
            if (tooCloseToOtherBale) continue;

            const y = this.terrain.getSmoothHeightAt(x, z);

            const rotation = Math.random() * Math.PI * 2;
            const newBale = new HayBale(this, [x, y, z], rotation, 1.0);

            this.hayBales.push(newBale);
            this.collisionSystem.register(newBale);
        }

        console.log(`Spawned ${this.hayBales.length} hay bales successfully after ${attempts} attempts.`);
    }
}

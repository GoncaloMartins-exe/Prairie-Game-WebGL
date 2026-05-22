import { CGFscene, CGFcamera, CGFaxis } from '../lib/CGF.js';

import { SkyDome } from '../world/sky/SkyDome.js';
import { CloudLayer } from '../world/sky/CloudLayer.js';
import { HorizonRing } from '../world/sky/HorizonRing.js';
import { MyGroundPlane } from '../primitives/MyGroundPlane.js';
import { Barn } from '../entities/barn/Barn.js';
import { DeliveryZone } from '../entities/barn/DeliveryZone.js';
import { GameState } from '../state/GameState.js';
import { UISystem } from '../systems/UISystem.js';
import { Wagon } from '../entities/wagon/Wagon.js';
import { createMaterial, resolveTexture } from '../rendering/MaterialFactory.js';
import { MyCube } from '../primitives/MyCube.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';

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
        this.collidables = [this.barn];

        this.collisionSystem = new CollisionSystem({
            damageCooldown: ROCK.DAMAGE_COOLDOWN,
            damageMin:      ROCK.DAMAGE_MIN,
            damageMax:      ROCK.DAMAGE_MAX
        });
    }

    initGui(datGui) {
        if (this.uiSystem) return;

        this.uiSystem = new UISystem(this.gameState, datGui, {
            maxHealthDisplay: 300,
            maxDamageDisplay: 50,
            maxHealDisplay: 150,
            maxDeliveredBalesDisplay: 50,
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
        this.grassField = new GrassField(this);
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
        this.deliveryZone.update(dt);
        if (this.wagon) this.wagon.update(dt);

        if (this.wagon && this.collisionSystem) {
            this.collisionSystem.update(this.wagon, this.collidables, this.gameState, dt);
        }

        this.updateGameStateForTesting(dt);
        this.handleUITestKeys();
        this.uiSystem?.update();
        this.updateCamera();

        this.grassField.update(dt);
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
        }

        if (this.wasKeyPressedOnce('KeyC')) {
            this.cameraMode = (this.cameraMode + 1) % 3;
        }

        if (this.wasKeyPressedOnce('KeyY')) {
            this.showHitboxes = !this.showHitboxes;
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
        }

        if (this.cameraMode === 2 && !this.camera2FixedPos) {
            this.camera2FixedPos = [this.camera.position[0], this.camera.position[1], this.camera.position[2]];
        }

        let dxOld = this.camera.position[0] - this.lastTarget[0];
        let dyOld = this.camera.position[1] - this.lastTarget[1];
        let dzOld = this.camera.position[2] - this.lastTarget[2];

        const current3DDistance = Math.sqrt(dxOld * dxOld + dyOld * dyOld + dzOld * dzOld);
        const currentXZDistance = Math.sqrt(dxOld * dxOld + dzOld * dzOld);

        // =====================================================
        // CAMERA 0 - FOLLOW FIXA ATRÁS DA CARROÇA
        // =====================================================
        if (this.cameraMode === 0) {
            const baseBackDistance = 10;
            const baseHeightOffset = 3.5;
            const baseTotalDistance = Math.sqrt(baseBackDistance * baseBackDistance + baseHeightOffset * baseHeightOffset);

            const scale = (current3DDistance > 0.1) ? (current3DDistance / baseTotalDistance) : 1.0;

            const backDistance = baseBackDistance * scale;
            const heightOffset = baseHeightOffset * scale;

            const dirX = Math.sin(this.wagon.direction);
            const dirZ = Math.cos(this.wagon.direction);

            const x = cx - dirX * backDistance;
            const z = cz - dirZ * backDistance;
            const y = target[1] + heightOffset;

            this.camera.setPosition([x, y, z]);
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

            this.orbitAngle = Math.atan2(dxOld, dzOld);

            const x = cx + Math.sin(this.orbitAngle) * radius;
            const z = cz + Math.cos(this.orbitAngle) * radius;
            const y = target[1] + heightOffset;

            this.camera.setPosition([x, y, z]);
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
        if (this.wagon) this.wagon.display();

        this.barn.display();
        this.setActiveShader(this.defaultShader);

        this.setActiveShader(this.defaultShader);
        this.deliveryZone.display();
        this.setActiveShader(this.defaultShader);


        if (DEBUG.SHOW_AXIS) this.axis.display();

        if (this.showHitboxes && this.wagon) {
            this._displayHitboxes();
            this.collisionSystem.displayHitboxes(this, this.wagon, this.collidables);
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
}

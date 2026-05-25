import { CGFscene, CGFcamera, CGFaxis } from '../lib/CGF.js';

import { SkyDome } from '../world/sky/SkyDome.js';
import { CloudLayer } from '../world/sky/CloudLayer.js';
import { HorizonRing } from '../world/sky/HorizonRing.js';
import { MyGroundPlane } from '../world/MyGroundPlane.js';
import { Barn } from '../entities/barn/Barn.js';
import { DeliveryZone } from '../entities/barn/DeliveryZone.js';
import { GameState } from '../state/GameState.js';
import { UISystem } from '../systems/UISystem.js';
import { createMaterial, resolveTexture } from '../rendering/MaterialFactory.js';

import { CAMERA, DEBUG, GAMEPLAY, HAY_BALE, LIGHTING, ROCK, TEXTURES, WORLD } from './SceneConstants.js';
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

        this.previousTestKeys = {};
        this.lastTime = undefined;
        this.showClouds = DEBUG.SHOW_CLOUDS;
        this.showHorizon = DEBUG.SHOW_HORIZON;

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
            'R Reset': 'Press key R'
        };

        for (const key of Object.keys(controls)) {
            helpFolder.add(controls, key).listen();
        }

        helpFolder.open();
    }

    initTerrain() {
        const terrainSize = Math.max(WORLD.SKY_SCALE[0], WORLD.SKY_SCALE[2]) * 2.1;

        this.terrain = new MyGroundPlane(this, terrainSize, 250);
        this.grassField = new GrassField(this, TEXTURES.TERRAIN.GRASS);
        this.pinkFlowers = new GrassField(this, TEXTURES.TERRAIN.FLOWERS.PINK, 15, 15, 15, 5, 1, 1, 2);
        this.whiteFlowers = new GrassField(this, TEXTURES.TERRAIN.FLOWERS.WHITE, 15, 15, 7, 10, 1, 1, 2);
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

        this.updateGameStateForTesting(dt);
        this.handleUITestKeys();
        this.uiSystem?.update();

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

        this.setActiveShader(this.defaultShader);
        this.deliveryZone.display();
        this.setActiveShader(this.defaultShader);
        this.barn.display();
        this.setActiveShader(this.defaultShader);
        
        if (DEBUG.SHOW_AXIS) this.axis.display();
    }
}

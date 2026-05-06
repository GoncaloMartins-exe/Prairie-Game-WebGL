import { CGFscene, CGFcamera, CGFaxis } from '../lib/CGF.js';

import { PrairieWorld } from '../world/PrairieWorld.js';
import { SkyDome } from '../world/SkyDome.js'
import { Wagon } from '../entities/wagon/Wagon.js';
import { Barn } from '../entities/barn/Barn.js';
import { DeliveryZone } from '../entities/barn/DeliveryZone.js';

import { InputSystem } from '../systems/InputSystem.js';
import { MovementSystem } from '../systems/MovementSystem.js';
import { CollisionSystem } from '../systems/CollisionSystem.js';
import { GameplaySystem } from '../systems/GameplaySystem.js';
import { SpawnSystem } from '../systems/SpawnSystem.js';
import { UISystem } from '../systems/UISystem.js';

import { GameState } from '../state/GameState.js';
import { WorldState } from '../state/WorldState.js';

export class MyScene extends CGFscene {
  constructor() {
    super();
    this.axis = null;
    this.lastUpdateTime = 0;
  }

  init(application) {
    super.init(application);

    this.initCameras();
    this.initLights();

    this.gl.clearColor(0.5, 0.7, 1.0, 1.0);
    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);
    this.enableTextures(true);

    this.axis = new CGFaxis(this);

    this.skyDome = new SkyDome(this);
    this.gameState = new GameState();
    this.worldState = new WorldState();

    this.world = new PrairieWorld(this);
    this.wagon = new Wagon(this);
    this.barn = new Barn(this);
    this.deliveryZone = new DeliveryZone(this, [0, 0, 0], 4);

    this.entities = [this.wagon, this.barn, this.deliveryZone];
    this.collidables = [this.deliveryZone];

    this.inputSystem = new InputSystem(this);
    this.movementSystem = new MovementSystem();
    this.collisionSystem = new CollisionSystem();
    this.gameplaySystem = new GameplaySystem(this.gameState);
    this.spawnSystem = new SpawnSystem(this.worldState);
    this.uiSystem = new UISystem(this.gameState);

    this.setUpdatePeriod(16);
    return true;
  }

  initCameras() {
    this.camera = new CGFcamera(
      0.4,
      0.1,
      500,
      vec3.fromValues(20, 20, 20),
      vec3.fromValues(0, 0, 0)
    );
  }

  initLights() {
    this.lights[0].setPosition(15, 20, 5, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].setAmbient(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }

  checkKeys() {
    return this.inputSystem.readIntent();
  }

  update(t) {
    const dt = this.lastUpdateTime === 0 ? 0 : (t - this.lastUpdateTime) / 1000;
    this.lastUpdateTime = t;

    const input = this.checkKeys();

    this.world.update(dt);
    this.skyDome.update(dt);
    for (const entity of this.entities) entity.update(dt);

    this.movementSystem.update(this.wagon, input, dt);
    this.collisionSystem.update(this.wagon, this.collidables, this.gameState, dt);
    this.gameplaySystem.update(this.wagon, this.deliveryZone, dt, input);
    this.spawnSystem.update(dt);
    this.uiSystem.update();
  }

  display() {
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

    this.updateProjectionMatrix();
    this.loadIdentity();
    this.applyViewMatrix();

    this.axis.display();

    this.world.display();
    for (const entity of this.entities) {
      if (entity.visible) entity.display();
    }

    if (this.skyDome) {
        this.skyDome.display();
    }
  }
}

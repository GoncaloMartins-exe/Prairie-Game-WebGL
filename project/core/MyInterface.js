import { CGFinterface, dat } from '../lib/CGF.js';

export class MyInterface extends CGFinterface {
  constructor() {
    super();
    this.gui = null;
  }

  init(application) {
    super.init(application);
    this.gui = new dat.GUI();
    return true;
  }

  initKeys() {
    this.scene.gui = this;
    this.processKeyboard = () => {};
    this.activeKeys = {};
  }

  processKeyDown(event) {
    this.activeKeys[event.code] = true;
  }

  processKeyUp(event) {
    this.activeKeys[event.code] = false;
  }

  isKeyPressed(keyCode) {
    return !!this.activeKeys[keyCode];
  }

  addGameStateFolder(gameState) {
    const folder = this.gui.addFolder('Game State');
    folder.add(gameState, 'health').listen();
    folder.add(gameState, 'instantDamage').listen();
    folder.add(gameState, 'instantHeal').listen();
    folder.add(gameState, 'deliveredBales').listen();
    folder.add(gameState, 'score').listen();
    folder.open();
  }
}

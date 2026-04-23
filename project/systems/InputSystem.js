export class InputSystem {
  constructor(scene) {
    this.scene = scene;
    this.previous = {
      KeyP: false,
      KeyL: false
    };
  }

  readIntent() {
    const gui = this.scene.gui;
    const pressed = (code) => gui && gui.isKeyPressed ? gui.isKeyPressed(code) : false;

    const currentP = pressed('KeyP');
    const currentL = pressed('KeyL');

    const intent = {
      forward: pressed('KeyW'),
      brake: pressed('KeyS'),
      left: pressed('KeyA'),
      right: pressed('KeyD'),
      pickupPressed: currentP && !this.previous.KeyP,
      dropPressed: currentL && !this.previous.KeyL
    };

    this.previous.KeyP = currentP;
    this.previous.KeyL = currentL;
    return intent;
  }
}

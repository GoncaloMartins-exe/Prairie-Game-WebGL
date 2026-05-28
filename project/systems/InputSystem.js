/** Reads movement intent from the WebCGF keyboard interface. */
export class InputSystem {
  constructor(scene) {
    this.scene = scene;
  }

  /** Returns continuous movement controls used by MovementSystem. */
  readIntent() {
    const gui = this.scene.gui;
    const pressed = (code) => gui && gui.isKeyPressed ? gui.isKeyPressed(code) : false;

    return {
      forward: pressed('KeyW'),
      brake: pressed('KeyS'),
      left: pressed('KeyA'),
      right: pressed('KeyD')
    };
  }
}

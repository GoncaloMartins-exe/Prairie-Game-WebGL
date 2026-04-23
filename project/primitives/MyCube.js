import { CGFobject } from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

export class MyCube extends CGFobject {
  constructor(scene) {
    super(scene);
    this.face = new MyQuad(scene);
  }

  display() {
    const s = this.scene;

    s.pushMatrix(); s.translate(0, 0, 0.5); this.face.display(); s.popMatrix();
    s.pushMatrix(); s.rotate(Math.PI, 0, 1, 0); s.translate(0, 0, 0.5); this.face.display(); s.popMatrix();
    s.pushMatrix(); s.rotate(Math.PI / 2, 0, 1, 0); s.translate(0, 0, 0.5); this.face.display(); s.popMatrix();
    s.pushMatrix(); s.rotate(-Math.PI / 2, 0, 1, 0); s.translate(0, 0, 0.5); this.face.display(); s.popMatrix();
    s.pushMatrix(); s.rotate(-Math.PI / 2, 1, 0, 0); s.translate(0, 0, 0.5); this.face.display(); s.popMatrix();
    s.pushMatrix(); s.rotate(Math.PI / 2, 1, 0, 0); s.translate(0, 0, 0.5); this.face.display(); s.popMatrix();
  }
}

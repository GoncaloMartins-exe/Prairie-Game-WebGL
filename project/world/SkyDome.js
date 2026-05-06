import { CGFappearance, CGFtexture, CGFobject  } from '../lib/CGF.js';
import { MyHalfSphere } from '../primitives/MyHalfSphere.js';
import { MyQuad } from '../primitives/MyQuad.js';

export class SkyDome extends CGFobject{
  constructor(scene) {
    super(scene);
    this.angle = 0;

    this.dome1 = new MyHalfSphere(scene, 50, 50, true, 0, Math.PI, false);
    this.dome2 = new MyHalfSphere(scene, 50, 50, true, Math.PI, Math.PI, true);

    //this.texture = new CGFtexture(scene, 'assets/textures/sky_texture.jpg');
    this.texture = new CGFtexture(scene, 'assets/textures/pretty-cloudscape.jpg');
    this.appearance = new CGFappearance(scene);
    this.appearance.setAmbient(1, 1, 1, 1);
    this.appearance.setDiffuse(1, 1, 1, 1);
    this.appearance.setSpecular(0, 0, 0, 1);
    this.appearance.setEmission(0, 0, 0, 1);
    this.appearance.setShininess(10);
    this.appearance.setTexture(this.texture);
    this.appearance.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
  }

  update(dt) {
    this.angle += 0.01 * dt;
  }

  display() {
    const gl = this.scene.gl;
    gl.disable(gl.CULL_FACE);

    this.scene.pushMatrix();
    this.scene.scale(200, 200, 200);
    this.scene.rotate(this.angle, 0, 1, 0);
    this.appearance.apply();
    this.dome1.display();
    this.dome2.display();
    this.scene.popMatrix();

    gl.enable(gl.CULL_FACE);
  }
}
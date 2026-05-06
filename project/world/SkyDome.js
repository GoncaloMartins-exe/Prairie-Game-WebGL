import { CGFappearance, CGFtexture, CGFobject  } from '../lib/CGF.js';
import { MyHalfSphere } from '../primitives/MyHalfSphere.js';
import { MyQuad } from '../primitives/MyQuad.js';

export class SkyDome extends CGFobject{
  constructor(scene) {
    super(scene);
    this.dome = new MyHalfSphere(this.scene, 50, 50);
    this.texture = new CGFtexture(this.scene, 'assets/textures/sky_texture.jpg');
    
    this.appearance = new CGFappearance(this.scene);
    this.appearance.setAmbient(1, 1, 1, 1);
    this.appearance.setDiffuse(1, 1, 1, 1);
    this.appearance.setSpecular(0, 0, 0, 1);
    this.appearance.setShininess(10);
    this.appearance.setTexture(this.texture);
    this.appearance.setTextureWrap('MIRROR', 'MIRROR');
  }

  display() {
    
    this.scene.pushMatrix();
    this.scene.scale(100, 100, 100);
    this.appearance.apply();
    this.dome.display();
    this.scene.popMatrix();
  }
}
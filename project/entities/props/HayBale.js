import { CGFappearance, CGFobject } from '../../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { MyQuad } from '../../primitives/MyQuad.js';
import { TEXTURES, HAY_BALE } from '../../core/SceneConstants.js';

export class HayBale extends CGFobject {
    constructor(scene, position = [0, 0, 0], rotation = 0, scale = 1.0) {
        super(scene);

        this.position = position;
        this.rotation = rotation;
        this.scale    = scale;

        this.width  = HAY_BALE.HEIGHT;
        this.length = HAY_BALE.LENGTH;

        this.visible = true;
        this.isCollectible = true;

        this._initGeometry();
        this._initAppearances();
    }

    _initGeometry() {
        const s = this.scene;
        this.body = new MyCube(s);
        this.capA = new MyQuad(s);
        this.capB = new MyQuad(s);
        this.stringVolume = new MyCube(s);
    }

    _initAppearances() {
        const s = this.scene;

        // Laterais (Palha comprida)
        this.sideAppearance = new CGFappearance(s);
        this.sideAppearance.setAmbient(0.55, 0.48, 0.28, 1.0);
        this.sideAppearance.setDiffuse(0.80, 0.70, 0.40, 1.0);
        this.sideAppearance.setSpecular(0.05, 0.05, 0.02, 1.0);
        this.sideAppearance.setShininess(4);
        this.sideAppearance.loadTexture('assets/textures/barn/barn_hay_bale.jpg');
        this.sideAppearance.setTextureWrap('REPEAT', 'REPEAT');

        // Tampas (Palha cortada)
        this.capAppearance = new CGFappearance(s);
        this.capAppearance.setAmbient(0.60, 0.52, 0.30, 1.0);
        this.capAppearance.setDiffuse(0.85, 0.75, 0.45, 1.0);
        this.capAppearance.setSpecular(0.04, 0.04, 0.02, 1.0);
        this.capAppearance.setShininess(4);
        this.capAppearance.loadTexture('assets/textures/barn/barn_straw.jpg');
        this.capAppearance.setTextureWrap('REPEAT', 'REPEAT');

        // Fios
        this.stringAppearance = new CGFappearance(s);
        this.stringAppearance.setAmbient(0.05, 0.05, 0.05, 1.0);
        this.stringAppearance.setDiffuse(0.1, 0.1, 0.1, 1.0);
        this.stringAppearance.setSpecular(0.2, 0.2, 0.2, 1.0);
        this.stringAppearance.setShininess(10);
    }

    isCollidable() { 
        return this.visible; 
    }

    onCollision(wagon) {
        this.visible = false;
    }

    getPosition() {
        if (!this.visible) return [0, -9999, 0];

        return [
            this.position[0],
            this.position[1] + (this.width * 0.5) * this.scale,
            this.position[2]
        ];
    }

    getCollisionRadius() {
        if (!this.visible) return 0;

        return (HAY_BALE.PICKUP_RADIUS ?? Math.max(this.width * 0.5, this.length * 0.5)) * this.scale;
    }

    display() {
        if (!this.visible) return;

        const s = this.scene;
        const w = this.width;
        const L = this.length;

        s.pushMatrix();

        // Transformações Globais
        s.translate(...this.position);
        s.rotate(this.rotation, 0, 1, 0);
        s.scale(this.scale, this.scale, this.scale);

        // Y = 0
        s.translate(0, w / 2, 0);

        // Corpo Retangular
        this.sideAppearance.apply();
        s.pushMatrix();
        s.scale(w, w, L);
        this.body.display();
        s.popMatrix();

        // Tampas Quadradas (Extremidades Curtas)
        this.capAppearance.apply();

        // Tampa Frontal
        s.pushMatrix();
        s.translate(0, 0, L / 2 + 0.003);
        s.scale(w, w, 1);
        this.capA.display();
        s.popMatrix();

        // Tampa Traseira
        s.pushMatrix();
        s.translate(0, 0, -L / 2 - 0.003);
        s.rotate(Math.PI, 0, 1, 0);
        s.scale(w, w, 1);
        this.capB.display();
        s.popMatrix();

        // Fios de Amarração
        this.stringAppearance.apply();

        const stringThickness = 0.08;
        const stringProtrusion = 0.03;

        // Fio 1
        s.pushMatrix();
        s.translate(0, 0, -L * 0.25);
        s.scale(w + stringProtrusion, w + stringProtrusion, stringThickness);
        this.stringVolume.display();
        s.popMatrix();

        // Fio 2
        s.pushMatrix();
        s.translate(0, 0, L * 0.25);
        s.scale(w + stringProtrusion, w + stringProtrusion, stringThickness);
        this.stringVolume.display();
        s.popMatrix();

        s.popMatrix();
    }
}
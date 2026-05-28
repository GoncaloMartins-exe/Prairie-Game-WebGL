import { CGFappearance, CGFobject } from '../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { MyQuad } from '../../primitives/MyQuad.js';
import { HAY_BALE } from '../../core/SceneConstants.js';

/**
 * Collectable hay bale with independent render visibility and collision state.
 * Hidden bales can still be marked by arrows until they are picked up.
 */
export class HayBale extends CGFobject {
    constructor(scene, position = [0, 0, 0], rotation = 0, scale = 1.0) {
        super(scene);

        this.position = [...position];
        this.rotation = rotation;
        this.scale = scale;

        // The bale is modelled as a rectangular cuboid: width/height are square,
        // length is the long axis. Y=position[1] is the ground contact level.
        this.width = HAY_BALE.HEIGHT;
        this.length = HAY_BALE.LENGTH;

        this.hpValue = HAY_BALE.HP_VALUE ?? 50;
        this.isCollectible = true;
        this.pickedUp = false;
        this.renderVisible = true;
        this.visible = true;

        this._initGeometry();
        this._initAppearances();
    }

    /** Creates the simple reusable primitives used by the bale model. */
    _initGeometry() {
        const s = this.scene;
        this.body = new MyCube(s);
        this.capA = new MyQuad(s);
        this.capB = new MyQuad(s);
        this.stringVolume = new MyCube(s);
    }

    /** Configures straw, end-cap, and string materials. */
    _initAppearances() {
        const s = this.scene;

        this.sideAppearance = new CGFappearance(s);
        this.sideAppearance.setAmbient(0.55, 0.48, 0.28, 1.0);
        this.sideAppearance.setDiffuse(0.80, 0.70, 0.40, 1.0);
        this.sideAppearance.setSpecular(0.05, 0.05, 0.02, 1.0);
        this.sideAppearance.setShininess(4);
        this.sideAppearance.loadTexture('assets/textures/barn/barn_hay_bale.jpg');
        this.sideAppearance.setTextureWrap('REPEAT', 'REPEAT');

        this.capAppearance = new CGFappearance(s);
        this.capAppearance.setAmbient(0.60, 0.52, 0.30, 1.0);
        this.capAppearance.setDiffuse(0.85, 0.75, 0.45, 1.0);
        this.capAppearance.setSpecular(0.04, 0.04, 0.02, 1.0);
        this.capAppearance.setShininess(4);
        this.capAppearance.loadTexture('assets/textures/barn/barn_straw.jpg');
        this.capAppearance.setTextureWrap('REPEAT', 'REPEAT');

        this.stringAppearance = new CGFappearance(s);
        this.stringAppearance.setAmbient(0.05, 0.05, 0.05, 1.0);
        this.stringAppearance.setDiffuse(0.1, 0.1, 0.1, 1.0);
        this.stringAppearance.setSpecular(0.2, 0.2, 0.2, 1.0);
        this.stringAppearance.setShininess(10);
    }

    /** Picked-up bales are removed from proximity collision checks. */
    isCollidable() {
        return !this.pickedUp;
    }

    /** Controls visual reveal without changing collectability. */
    setRenderVisible(visible) {
        this.renderVisible = Boolean(visible);
    }

    /** Marks the bale as carried by the wagon. */
    pickUp() {
        this.pickedUp = true;
        this.renderVisible = false;
        this.visible = false;
    }

    /** Restores the bale to the world at a specific terrain position. */
    dropAt(position, rotation = this.rotation) {
        this.position = [...position];
        this.rotation = rotation;
        this.pickedUp = false;
        this.renderVisible = true;
        this.visible = true;
    }

    onCollision(wagon) {
        // Pickup is triggered by gameplay input, not by collision side effects.
        if (wagon && typeof wagon.setNearbyBale === 'function') {
            wagon.setNearbyBale(this);
        }
    }

    /** Returns the world-space center used for distance-based collision. */
    getPosition() {
        return [
            this.position[0],
            this.position[1] + (this.width * 0.5) * this.scale,
            this.position[2]
        ];
    }

    /** Uses the gameplay pickup radius as the collectable proximity radius. */
    getCollisionRadius() {
        return (HAY_BALE.PICKUP_RADIUS ?? Math.max(this.width * 0.5, this.length * 0.5)) * this.scale;
    }

    /** Renders the bale when it is close enough to be visible and not carried. */
    display() {
        if (this.pickedUp || !this.renderVisible) return;

        const s = this.scene;
        const w = this.width;
        const L = this.length;

        s.pushMatrix();
        s.translate(...this.position);
        s.rotate(this.rotation, 0, 1, 0);
        s.scale(this.scale, this.scale, this.scale);
        s.translate(0, w / 2, 0);

        this.sideAppearance.apply();
        s.pushMatrix();
        s.scale(w, w, L);
        this.body.display();
        s.popMatrix();

        this.capAppearance.apply();

        s.pushMatrix();
        s.translate(0, 0, L / 2 + 0.003);
        s.scale(w, w, 1);
        this.capA.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(0, 0, -L / 2 - 0.003);
        s.rotate(Math.PI, 0, 1, 0);
        s.scale(w, w, 1);
        this.capB.display();
        s.popMatrix();

        this.stringAppearance.apply();

        const stringThickness = 0.08;
        const stringProtrusion = 0.03;

        s.pushMatrix();
        s.translate(0, 0, -L * 0.25);
        s.scale(w + stringProtrusion, w + stringProtrusion, stringThickness);
        this.stringVolume.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(0, 0, L * 0.25);
        s.scale(w + stringProtrusion, w + stringProtrusion, stringThickness);
        this.stringVolume.display();
        s.popMatrix();

        s.popMatrix();
    }
}

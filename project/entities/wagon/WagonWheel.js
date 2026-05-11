
import { CGFappearance } from '../../lib/CGF.js';
import { MyCylinder } from '../../primitives/MyCylinder.js';
import { WAGON } from '../../core/SceneConstants.js';

export class WagonWheel {
    constructor(scene) {
        this.scene = scene;

        this.cylinder = new MyCylinder(scene, 32, 1);

        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(0.2, 0.2, 0.2, 1);
        this.appearance.setDiffuse(0.4, 0.4, 0.4, 1);
        this.appearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.appearance.setShininess(10);
    }

    update(dt) {}

    display() {
        this.appearance.apply();

        const r = WAGON.WHEEL_RADIUS;
        const w = WAGON.WHEEL_WIDTH;

        this.scene.pushMatrix();

        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.scale(WAGON.WHEEL_RADIUS, WAGON.WHEEL_RADIUS, WAGON.WHEEL_WIDTH);
        this.scene.translate(0, 0, -0.5);

        this.cylinder.display();

        this.scene.popMatrix();
    }
}
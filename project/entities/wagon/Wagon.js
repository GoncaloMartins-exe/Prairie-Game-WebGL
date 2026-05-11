import { WAGON } from '../../core/SceneConstants.js';

import { WagonBody } from './WagonBody.js';

export class Wagon {
    constructor(scene) {
        this.scene = scene;

        this.position = [...WAGON.START_POSITION];
        this.heading = WAGON.START_HEADING;

        this.visible = true;

        this.body = new WagonBody(scene);
    }

    update(dt) {}

    display() {
        console.log("WagonBody display");
        if (!this.visible) return;

        this.scene.pushMatrix();

        this.scene.translate(...this.position);
        this.scene.rotate(this.heading, 0, 1, 0);

        this.body.display();

        this.scene.popMatrix();
    }
}
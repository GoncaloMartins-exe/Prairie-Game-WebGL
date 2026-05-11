import { WAGON } from '../../core/SceneConstants.js';

import { WagonBody } from './WagonBody.js';
import { WagonWheel } from './WagonWheel.js';

WAGON.WHEEL_Y = WAGON.HEIGHT;
WAGON.WHEEL_X = WAGON.WIDTH;
WAGON.WHEEL_Z_FRONT = WAGON.FRONT_AXLE_Z;
WAGON.WHEEL_Z_REAR = WAGON.REAR_AXLE_Z;

export class Wagon {
    constructor(scene) {
        this.scene = scene;

        this.position = [...WAGON.START_POSITION];
        this.heading = WAGON.START_HEADING;

        this.visible = true;

        this.body = new WagonBody(scene);

        this.wheels = {
            frontLeft: new WagonWheel(scene),
            frontRight: new WagonWheel(scene),
            rearLeft: new WagonWheel(scene),
            rearRight: new WagonWheel(scene)
        };
    }

    update(dt) {
        this.body.update(dt);

        for (const wheel of Object.values(this.wheels)) {
            wheel.update(dt);
        }        
    }

    display() {
        console.log("WagonBody display");
        if (!this.visible) return;

        this.scene.pushMatrix();

        this.scene.translate(...this.position);
        this.scene.rotate(this.heading, 0, 1, 0);

        this.body.display();

        const w = this.wheels;
        
        const xOffset = WAGON.AXLE_WIDTH * 0.5;
        const zFront = WAGON.FRONT_AXLE_Z;
        const zRear = WAGON.REAR_AXLE_Z;
        const yOffset = WAGON.WHEEL_RADIUS + 0.02; //modificar para ficar consoante o chão em baixo (automatizar)

        // front left
        this.scene.pushMatrix();
        this.scene.translate(xOffset, yOffset, zFront);
        w.frontLeft.display();
        this.scene.popMatrix();

        // front right
        this.scene.pushMatrix();
        this.scene.translate(-xOffset, yOffset, zFront);
        w.frontRight.display();
        this.scene.popMatrix();

        // rear left
        this.scene.pushMatrix();
        this.scene.translate(xOffset, yOffset, zRear);
        w.rearLeft.display();
        this.scene.popMatrix();

        // rear right
        this.scene.pushMatrix();
        this.scene.translate(-xOffset, yOffset, zRear);
        w.rearRight.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }
}
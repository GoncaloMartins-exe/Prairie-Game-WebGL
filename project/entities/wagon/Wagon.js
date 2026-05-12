import { CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyCylinder } from '../../primitives/MyCylinder.js';
import { WAGON, TEXTURES } from '../../core/SceneConstants.js';

import { WagonBody } from './WagonBody.js';
import { WagonWheel } from './WagonWheel.js';

WAGON.WHEEL_Y = WAGON.HEIGHT;
WAGON.WHEEL_X = WAGON.WIDTH;
WAGON.WHEEL_Z_FRONT = WAGON.FRONT_AXLE_Z;
WAGON.WHEEL_Z_REAR = WAGON.REAR_AXLE_Z;
WAGON.FRONT_WHEEL_SCALE = 1.0;
WAGON.REAR_WHEEL_SCALE = 1.3;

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

        // Eixos
        this.axleTexture = new CGFtexture(scene, TEXTURES.WAGON.AXLE);
        this.axleCylinder = new MyCylinder(scene, 16, 1);

        this.axleAppearance = new CGFappearance(scene);
        this.axleAppearance.setAmbient(0.15, 0.1, 0.05, 1);
        this.axleAppearance.setDiffuse(0.3, 0.2, 0.1, 1);
        this.axleAppearance.setSpecular(0.2, 0.2, 0.2, 1);
        this.axleAppearance.setShininess(20);

        this.axleAppearance.setTexture(this.axleTexture);
        this.axleAppearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    update(dt) {
        this.body.update(dt);

        for (const wheel of Object.values(this.wheels)) {
            wheel.update(dt);
        }
    }

    displayAxle(x, y, z) {
        this.axleAppearance.apply();

        const r = WAGON.AXLE_RADIUS ?? 0.08;
        const length = WAGON.AXLE_WIDTH;

        this.scene.pushMatrix();
        this.scene.translate(x, y, z);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.scale(r, r, length);
        this.scene.translate(0, 0, -0.5);
        this.axleCylinder.display();
        this.scene.popMatrix();
    }

    display() {
        if (!this.visible) return;

        this.scene.pushMatrix();

        this.scene.translate(...this.position);
        this.scene.rotate(this.heading, 0, 1, 0);

        this.body.display();

        const w = this.wheels;
        const frontRadius = WAGON.WHEEL_RADIUS * WAGON.FRONT_WHEEL_SCALE;
        const rearRadius  = WAGON.WHEEL_RADIUS * WAGON.REAR_WHEEL_SCALE;

        const xOffset = WAGON.AXLE_WIDTH * 0.5;
        const zFront  = WAGON.FRONT_AXLE_Z;
        const zRear   = WAGON.REAR_AXLE_Z;
        const yFront = frontRadius + 0.02;
        const yRear  = rearRadius + 0.02;

        // Eixo dianteiro
        this.displayAxle(0, yFront, zFront);

        // Eixo traseiro
        this.displayAxle(0, yRear, zRear);

        // Roda dianteira esquerda
        this.scene.pushMatrix();
        this.scene.translate(xOffset, yFront, zFront);
        w.frontLeft.display(WAGON.FRONT_WHEEL_SCALE);
        this.scene.popMatrix();

        // Roda dianteira direita
        this.scene.pushMatrix();
        this.scene.translate(-xOffset, yFront, zFront);
        w.frontRight.display(WAGON.FRONT_WHEEL_SCALE);
        this.scene.popMatrix();

        // Roda traseira esquerda
        this.scene.pushMatrix();
        this.scene.translate(xOffset, yRear, zRear);
        w.rearLeft.display(WAGON.REAR_WHEEL_SCALE);
        this.scene.popMatrix();

        // Roda traseira direita
        this.scene.pushMatrix();
        this.scene.translate(-xOffset, yRear, zRear);
        w.rearRight.display(WAGON.REAR_WHEEL_SCALE);
        this.scene.popMatrix();

        this.scene.popMatrix();
    }
}
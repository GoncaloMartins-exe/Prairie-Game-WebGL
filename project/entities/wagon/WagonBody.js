import { CGFappearance, CGFtexture } from '../../lib/CGF.js';

import { MyCube } from '../../primitives/MyCube.js';

import {
    WAGON,
    TEXTURES
} from '../../core/SceneConstants.js';

export class WagonBody {
    constructor(scene) {
        this.scene = scene;

        this.cube = new MyCube(scene);
        this.walls = new WagonWalls(scene);

        this.woodAppearance = new CGFappearance(scene);
        this.woodAppearance.setAmbient(0.7, 0.7, 0.7, 1.0);
        this.woodAppearance.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.woodAppearance.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.woodAppearance.setShininess(8.0);

        this.woodAppearance.loadTexture(TEXTURES.WAGON.BODY);
        this.woodAppearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    update(dt) {}

    display() {
        const {
            BED_WIDTH,
            BED_HEIGHT,
            BED_LENGTH
        } = WAGON;

        const bedCenterY = WAGON.WHEEL_RADIUS + BED_HEIGHT * 0.5 + 0.3;
        const bedTopY    = bedCenterY + BED_HEIGHT * 0.5;

        this.woodAppearance.apply();

        this.scene.pushMatrix();
        this.scene.translate(0, bedCenterY, 0);
        this.scene.scale(BED_WIDTH, BED_HEIGHT, BED_LENGTH);
        this.cube.display();
        this.scene.popMatrix();

        this.walls.display(this.woodAppearance, BED_WIDTH, BED_LENGTH, bedTopY);
    }
}

class WagonWalls {
    constructor(scene) {
        this.scene = scene;
        this.plank = new MyCube(scene);
    }

    display(appearance, bedWidth, bedLength, baseTopY) {

        appearance.apply();

        // Parede lateral esquerda
        this.scene.pushMatrix();
        this.scene.translate(bedWidth * 0.5 - WAGON.WALL_THICKNESS * 0.5, baseTopY + WAGON.WALL_HEIGHT * 0.5, 0);
        this.scene.scale(WAGON.WALL_THICKNESS, WAGON.WALL_HEIGHT, bedLength);
        this.plank.display();
        this.scene.popMatrix();

        // Parede lateral direita
        this.scene.pushMatrix();
        this.scene.translate(-bedWidth * 0.5 + WAGON.WALL_THICKNESS * 0.5, baseTopY + WAGON.WALL_HEIGHT * 0.5, 0);
        this.scene.scale(WAGON.WALL_THICKNESS, WAGON.WALL_HEIGHT, bedLength);
        this.plank.display();
        this.scene.popMatrix();

        // Parede da frente
        this.scene.pushMatrix();
        this.scene.translate(0, baseTopY + WAGON.WALL_HEIGHT * 0.5, bedLength * 0.5 - WAGON.WALL_THICKNESS * 0.5);
        this.scene.scale(bedWidth, WAGON.WALL_HEIGHT, WAGON.WALL_THICKNESS);
        this.plank.display();
        this.scene.popMatrix();

        // Parede de trás
        this.scene.pushMatrix();
        this.scene.translate(0, baseTopY + WAGON.WALL_HEIGHT * 0.5, -bedLength * 0.5 + WAGON.WALL_THICKNESS * 0.5);
        this.scene.scale(bedWidth, WAGON.WALL_HEIGHT, WAGON.WALL_THICKNESS);
        this.plank.display();
        this.scene.popMatrix();
    }
}
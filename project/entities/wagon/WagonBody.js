import { CGFappearance } from '../../lib/CGF.js';

import { MyCube } from '../../primitives/MyCube.js';

import {
    WAGON,
    TEXTURES
} from '../../core/SceneConstants.js';

export class WagonBody {
    constructor(scene) {
        this.scene = scene;

        this.cube = new MyCube(scene);

        this.woodAppearance = new CGFappearance(scene);
        this.woodAppearance.setAmbient(0.7, 0.7, 0.7, 1.0);
        this.woodAppearance.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.woodAppearance.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.woodAppearance.setShininess(8.0);

        this.woodAppearance.loadTexture(TEXTURES.BARN.PLANKS);
        this.woodAppearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    update(dt) {}

    display() {
        const {
            BED_WIDTH,
            BED_HEIGHT,
            BED_LENGTH
        } = WAGON;

        this.woodAppearance.apply();

        this.scene.pushMatrix();

        this.scene.translate(0, WAGON.WHEEL_RADIUS + WAGON.BED_HEIGHT + 0.3, 0);

        this.scene.scale(
            BED_WIDTH,
            BED_HEIGHT,
            BED_LENGTH
        );

        this.cube.display();

        this.scene.popMatrix();
    }
}
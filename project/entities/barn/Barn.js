import { BARN } from '../../core/SceneConstants.js';
import { anchoredPositionOnTerrain, scalePositionXZ } from '../../core/WorldLayout.js';

import { BarnBody } from './BarnBody.js';
import { BarnRoof } from './BarnRoof.js';
import { BarnDoor } from './BarnDoor.js';
import { BarnWindow } from './BarnWindow.js';
import { BarnSign } from './BarnSign.js';
import { BarnTrim } from './BarnTrim.js';
import { BarnStable } from './BarnStable.js';
import { BarnProps } from './BarnProps.js';

export class Barn {
    constructor(scene) {
        this.scene = scene;

        this.basePosition = BARN.POSITION ?? [0, 0, -85];
        this.position = scalePositionXZ(this.basePosition);

        this.body = new BarnBody(scene);
        this.roof = new BarnRoof(scene);
        this.door = new BarnDoor(scene);
        this.window = new BarnWindow(scene);
        this.sign = new BarnSign(scene);
        this.trim = new BarnTrim(scene);
        this.stable = new BarnStable(scene);
        this.props = new BarnProps(scene);
    }

    update(dt) {}

    /** Aligns the barn anchor with the current terrain and map scale. */
    alignToTerrain() {
        this.position = anchoredPositionOnTerrain(this.scene, this.basePosition);
    }

    display() {
        const s = this.scene;

        s.pushMatrix();
        s.translate(...this.position);

        this.body.display();
        this.roof.display();
        this.stable.display();
        this.door.display();

        const frontZ = BARN.DEPTH / 2 + (BARN.FRONT_FACADE_DEPTH ?? 0) + 0.12;

        this.window.display(-4.3, 3.8, frontZ, 'front');
        this.window.display(4.3, 3.8, frontZ, 'front');

        // Hay loft window above the main doors.
        if (BARN.HAY_LOFT_ENABLED !== false) {
            this.window.display(
                0,
                BARN.HAY_LOFT_Y ?? 5.25,
                frontZ + 0.01,
                'front',
                BARN.HAY_LOFT_WIDTH ?? 2.1,
                BARN.HAY_LOFT_HEIGHT ?? 1.25
            );
        }

        // Side/back windows. Stable occupies the right side, so the right window
        // is moved toward the back to avoid visual overlap with the lean-to.
        this.window.display(-BARN.WIDTH / 2 - 0.14, 3.4, -1.8, 'left');
        this.window.display(BARN.WIDTH / 2 + 0.14, 3.35, -3.0, 'right');
        this.window.display(-3.0, 3.3, -BARN.DEPTH / 2 - 0.14, 'back');

        this.sign.display();
        this.trim.display();
        this.props.display();

        s.popMatrix();
    }

    isCollidable() { return true; }

    getPosition() { return this.position; }

    getCollisionBoxes() {
        const [bx, by, bz] = this.position;
        const stableSide = (BARN.STABLE_SIDE ?? 'RIGHT') === 'LEFT' ? -1 : 1;
        const stableX = bx + stableSide * (BARN.WIDTH / 2 + BARN.STABLE_WIDTH / 2);
        const stableZ = bz + (BARN.STABLE_BACK_OFFSET ?? 0);

        const boxes = [
            {
                cx: bx,
                cy: by + (BARN.HITBOX_BODY_H / 2),
                cz: bz,
                hw: BARN.HITBOX_BODY_W / 2,
                hh: BARN.HITBOX_BODY_H / 2,
                hd: BARN.HITBOX_BODY_D / 2
            }
        ];

        if (BARN.STABLE_ENABLED !== false) {
            boxes.push({
                cx: stableX,
                cy: by + (BARN.HITBOX_STABLE_H / 2),
                cz: stableZ,
                hw: BARN.HITBOX_STABLE_W / 2,
                hh: BARN.HITBOX_STABLE_H / 2,
                hd: BARN.HITBOX_STABLE_D / 2
            });
        }

        return boxes;
    }
}

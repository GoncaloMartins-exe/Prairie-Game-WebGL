import { WAGON } from '../core/SceneConstants.js';

export class CollisionSystem {
    constructor(config = {}) {
        this.damageCooldown = config.damageCooldown ?? 0.5;
        this.cooldownTimer = 0;
        this.damageMin = config.damageMin ?? 5;
        this.damageMax = config.damageMax ?? 15;
    }

    update(wagon, collidables, gameState, dt) {
        if (!wagon || !collidables || !gameState) return;

        this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
        if (this.cooldownTimer > 0) return;

        const frontPos = wagon.getFrontPosition();
        const rearPos  = wagon.getRearPosition();
        const frontR   = wagon.frontCollisionRadius;
        const rearR    = wagon.rearCollisionRadius;

        for (const object of collidables) {
            if (!object?.isCollidable?.()) continue;

            let hit = false;

            if (object.getCollisionBoxes) {
                for (const box of object.getCollisionBoxes()) {
                    if (this._sphereVsAABB(frontPos, frontR, box) ||
                        this._sphereVsAABB(rearPos,  rearR,  box)) {
                        hit = true;
                        break;
                    }
                }
            } else if (object.getPosition && object.getCollisionRadius) {
                const pb   = object.getPosition();
                const objR = object.getCollisionRadius();
                hit = this._dist(frontPos, pb) < frontR + objR ||
                    this._dist(rearPos,  pb) < rearR  + objR;
            }

            if (hit) {
                const damage = this.randomInt(this.damageMin, this.damageMax);
                gameState.applyDamage(damage);

                wagon.onCollision?.(object);
                object.onCollision?.(wagon);
                this.cooldownTimer = this.damageCooldown;
                break;
            }
        }
    }

    _sphereVsAABB(center, radius, box) {
        const dx = Math.max(box.cx - box.hw - center[0], 0, center[0] - (box.cx + box.hw));
        const dy = Math.max(box.cy - box.hh - center[1], 0, center[1] - (box.cy + box.hh));
        const dz = Math.max(box.cz - box.hd - center[2], 0, center[2] - (box.cz + box.hd));
        return dx * dx + dy * dy + dz * dz < radius * radius;
    }

    _dist(pa, pb) {
        const dx = pa[0] - pb[0];
        const dy = pa[1] - pb[1];
        const dz = pa[2] - pb[2];
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    displayHitboxes(scene, wagon, collidables) {
        const gl = scene.gl;

        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);

        scene.setActiveShader(scene.defaultShader);
        scene.enableTextures(false);

        scene.setAmbient(1, 0, 0, 1);
        scene.setDiffuse(0, 0, 0, 1);
        scene.setEmission(1, 0, 0, 1);

        // Desenha as 12 arestas exteriores usando pequenos blocos lineares (t = espessura)
        const drawCage = (w, h, d, t = 0.02) => {
            for (let x of [-w/2, w/2]) {
                for (let z of [-d/2, d/2]) {
                    scene.pushMatrix(); scene.translate(x, 0, z); scene.scale(t, h, t); scene._hitboxCube.display(); scene.popMatrix();
                }
            }
            for (let x of [-w/2, w/2]) {
                for (let y of [-h/2, h/2]) {
                    scene.pushMatrix(); scene.translate(x, y, 0); scene.scale(t, t, d); scene._hitboxCube.display(); scene.popMatrix();
                }
            }
            for (let y of [-h/2, h/2]) {
                for (let z of [-d/2, d/2]) {
                    scene.pushMatrix(); scene.translate(0, y, z); scene.scale(w, t, t); scene._hitboxCube.display(); scene.popMatrix();
                }
            }
        };

        if (wagon) {
            // Hitbox Frontal
            scene.pushMatrix();
            scene.translate(wagon.position[0], wagon.position[1], wagon.position[2]);
            scene.rotate(wagon.direction, 0, 1, 0);
            scene.translate(0, 0.67, WAGON.FRONT_HITBOX_LOCAL_PIVOT_Z);
            scene.rotate(wagon.frontWheelSteering, 0, 1, 0);
            scene.translate(0, WAGON.FRONT_HITBOX_Y_CENTER, WAGON.FRONT_HITBOX_ASSEMBLY_Z);
            drawCage(WAGON.FRONT_HITBOX_W, WAGON.FRONT_HITBOX_H, WAGON.FRONT_HITBOX_D);
            scene.popMatrix();

            // Hitbox Traseira
            scene.pushMatrix();
            scene.translate(wagon.position[0], wagon.position[1], wagon.position[2]);
            scene.rotate(wagon.direction, 0, 1, 0);
            scene.translate(0, WAGON.REAR_HITBOX_Y_CENTER, WAGON.REAR_HITBOX_LOCAL_Z);
            drawCage(WAGON.REAR_HITBOX_W, WAGON.REAR_HITBOX_H, WAGON.REAR_HITBOX_D);
            scene.popMatrix();
        }

        for (const obj of collidables) {
            if (!obj?.isCollidable?.()) continue;

            if (obj.getCollisionBoxes) {
                for (const box of obj.getCollisionBoxes()) {
                    scene.pushMatrix();
                    scene.translate(box.cx, box.cy, box.cz);
                    drawCage(box.hw * 2, box.hh * 2, box.hd * 2);
                    scene.popMatrix();
                }
            } else if (obj.getPosition && obj.getCollisionRadius) {
                const pos  = obj.getPosition();
                const side = obj.getCollisionRadius() * 2;
                scene.pushMatrix();
                scene.translate(pos[0], pos[1], pos[2]);
                drawCage(side, side, side);
                scene.popMatrix();
            }
        }

        scene.enableTextures(true);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
    }
}
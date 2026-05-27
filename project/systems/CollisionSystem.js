import { WAGON } from '../core/SceneConstants.js';

export class CollisionSystem {
    constructor(config = {}) {
        this.damageCooldown = config.damageCooldown ?? 0.5;
        this.cooldownTimer = 0;
        this.damageMin = config.damageMin ?? 5;
        this.damageMax = config.damageMax ?? 15;
        this.collidables = [];
    }

    register(...objects) {
        for (const obj of objects) {
            if (typeof obj.isCollidable === 'function' && obj.isCollidable()) {
                this.collidables.push(obj);
            }
        }
        return this;
    }

    update(wagon, collidables, gameState, dt) {
        const objects = collidables ?? this.collidables;

        for (let i = objects.length - 1; i >= 0; i--) {
            if (!objects[i]?.isCollidable?.()) {
                objects.splice(i, 1);
            }
        }

        if (!wagon || !objects?.length || !gameState) return;

        this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);

        const frontPos = wagon.getFrontPosition();
        const rearPos  = wagon.getRearPosition();
        const frontR   = wagon.frontCollisionRadius;
        const rearR    = wagon.rearCollisionRadius;

        for (const object of objects) {
            const objects = collidables ?? this.collidables;

            let hit = false;

            if (object.getCollisionBoxes) {
                for (const box of object.getCollisionBoxes()) {
                    const frontPen = this._sphereAABBPenetration(frontPos, frontR, box);
                    const rearPen  = this._sphereAABBPenetration(rearPos,  rearR,  box);

                    const pen = frontPen ?? rearPen;
                    if (pen) {
                        wagon.position[0] += pen.nx * pen.depth;
                        wagon.position[2] += pen.nz * pen.depth;

                        const dot = Math.sin(wagon.direction) * pen.nx +
                                    Math.cos(wagon.direction) * pen.nz;
                        if (dot < 0) wagon.speed = 0;

                        hit = true;
                        break;
                    }
                }
            } else if (object.getPosition && object.getCollisionRadius) {
                const pb   = object.getPosition();
                const objR = object.getCollisionRadius();
                hit = this._dist(frontPos, pb) < frontR + objR ||
                    this._dist(rearPos,  pb) < rearR  + objR;

                if (hit) {
                    const isPickup = object.isCollectible === true;

                    if (!isPickup) {
                        const pushDistance = wagon.speed * 0.18 + 0.5;
                        wagon.position[0] -= Math.sin(wagon.direction) * pushDistance;
                        wagon.position[2] -= Math.cos(wagon.direction) * pushDistance;
                        wagon.speed = 0;
                        object.visible = false; 
                    } else {
                        if (wagon.hayBalesCount < 2) {
                            if (typeof wagon.addHayBale === 'function') {
                                wagon.addHayBale();
                            }
                            object.visible = false;
                        } else {
                            hit = false;
                        }
                    }
                }
            }

            if (hit && this.cooldownTimer <= 0) {
                const isPickup = object.isCollectible === true;

                if (!isPickup) {
                    const damage = this.randomInt(this.damageMin, this.damageMax);
                    gameState.applyDamage(damage);
                }

                wagon.onCollision?.(object);
                object.onCollision?.(wagon);
                this.cooldownTimer = this.damageCooldown;
            }
        }
    }

    _sphereAABBPenetration(center, radius, box) {
        const minX = box.cx - box.hw;
        const maxX = box.cx + box.hw;
        const minZ = box.cz - box.hd;
        const maxZ = box.cz + box.hd;
        const minY = box.cy - box.hh;
        const maxY = box.cy + box.hh;

        if (center[1] + radius < minY || center[1] - radius > maxY) return null;

        const closestX = Math.max(minX, Math.min(center[0], maxX));
        const closestZ = Math.max(minZ, Math.min(center[2], maxZ));

        const dx = center[0] - closestX;
        const dz = center[2] - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq >= radius * radius) return null;

        if (distSq < 0.0001) {
            const oxL = center[0] - minX;
            const oxR = maxX - center[0];
            const ozF = center[2] - minZ;
            const ozB = maxZ - center[2];
            const minOv = Math.min(oxL, oxR, ozF, ozB);

            if (minOv === oxL) return { nx: -1, nz:  0, depth: oxL + radius };
            if (minOv === oxR) return { nx:  1, nz:  0, depth: oxR + radius };
            if (minOv === ozF) return { nx:  0, nz: -1, depth: ozF + radius };
                            return { nx:  0, nz:  1, depth: ozB + radius };
        }

        const dist = Math.sqrt(distSq);
        return { nx: dx / dist, nz: dz / dist, depth: radius - dist };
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
        scene.setActiveShader(scene.defaultShader);

        scene.setAmbient(0.2, 0.2, 0.2, 1);
        scene.setDiffuse(0.8, 0.8, 0.8, 1);
        scene.setSpecular(0.0, 0.0, 0.0, 1);
        scene.setEmission(0, 0, 0, 1);

        scene.enableTextures(true);
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
    }
}
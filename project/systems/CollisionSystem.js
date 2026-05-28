import { WAGON } from '../core/SceneConstants.js';

/**
 * Resolves wagon collisions against registered world objects.
 *
 * Obstacles and collectables use the same center-distance protocol described by
 * the scene entities: isCollidable(), getPosition(), and getCollisionRadius().
 * Collectables only report proximity to the wagon; obstacles stop movement and
 * may apply damage. Debug rendering displays the exact radius proxies used by
 * the collision tests.
 */
export class CollisionSystem {
    constructor(config = {}) {
        this.damageCooldown = config.damageCooldown ?? 0.5;
        this.cooldownTimer = 0;
        this.damageMin = config.damageMin ?? 5;
        this.damageMax = config.damageMax ?? 15;
        this.collidables = [];
    }

    /** Removes every registered object and resets transient damage timing. */
    clear() {
        this.collidables = [];
        this.cooldownTimer = 0;
        return this;
    }

    /** Registers active collidable objects while avoiding duplicates. */
    register(...objects) {
        for (const obj of objects) {
            if (
                typeof obj?.isCollidable === 'function' &&
                obj.isCollidable() &&
                !this.collidables.includes(obj)
            ) {
                this.collidables.push(obj);
            }
        }
        return this;
    }

    /**
     * Updates collision state for one frame.
     *
     * The wagon is represented by two horizontal radius proxies: one for the
     * articulated front assembly and one for the rear body. Rock and hay bale
     * collisions are also horizontal center-distance checks so the debug overlay
     * matches gameplay behavior exactly.
     */
    update(wagon, collidables, gameState, dt) {
        const objects = collidables ?? this.collidables;
        this._removeInactiveObjects(objects);

        if (!wagon || !objects?.length || !gameState) {
            wagon?.clearNearbyBale?.();
            return;
        }

        this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
        wagon.clearNearbyBale?.();

        let frontPos = wagon.getFrontPosition();
        let rearPos = wagon.getRearPosition();
        const frontR = wagon.frontCollisionRadius;
        const rearR = wagon.rearCollisionRadius;

        let nearestCollectible = null;
        let nearestCollectibleDistance = Infinity;

        for (const object of objects) {
            let hit = false;
            const isPickup = object.isCollectible === true;

            if (object.getCollisionBoxes) {
                hit = this._resolveAABBObject(wagon, object, frontPos, rearPos, frontR, rearR);
            } else if (object.getPosition && object.getCollisionRadius) {
                const result = this._resolveSphereObject(wagon, object, frontPos, rearPos, frontR, rearR, isPickup);
                hit = result.hit;

                if (result.collectibleDistance < nearestCollectibleDistance) {
                    nearestCollectible = object;
                    nearestCollectibleDistance = result.collectibleDistance;
                }
            }

            if (!isPickup && hit) {
                this._applyDamage(wagon, object, gameState);

                // Obstacle resolution can move the wagon out of overlap.
                // Recompute proxy centers before testing remaining objects.
                frontPos = wagon.getFrontPosition();
                rearPos = wagon.getRearPosition();
            }
        }

        if (nearestCollectible) {
            wagon.setNearbyBale?.(nearestCollectible);
        }
    }

    /** Prunes picked-up/delivered objects from the active collision list. */
    _removeInactiveObjects(objects) {
        for (let i = objects.length - 1; i >= 0; i--) {
            if (!objects[i]?.isCollidable?.()) {
                objects.splice(i, 1);
            }
        }
    }

    /** Resolves wagon radius proxies against an object's AABB collision boxes. */
    _resolveAABBObject(wagon, object, frontPos, rearPos, frontR, rearR) {
        for (const box of object.getCollisionBoxes()) {
            const frontPen = this._sphereAABBPenetration(frontPos, frontR, box);
            const rearPen = this._sphereAABBPenetration(rearPos, rearR, box);
            const penetration = frontPen ?? rearPen;

            if (!penetration) continue;

            wagon.position[0] += penetration.nx * penetration.depth;
            wagon.position[2] += penetration.nz * penetration.depth;

            // Stop only when the collision normal pushes against forward motion.
            const forwardDot = Math.sin(wagon.direction) * penetration.nx +
                Math.cos(wagon.direction) * penetration.nz;
            if (forwardDot < 0) wagon.speed = 0;

            return true;
        }

        return false;
    }

    /** Resolves wagon radius proxies against a circular object proxy. */
    _resolveSphereObject(wagon, object, frontPos, rearPos, frontR, rearR, isPickup) {
        const objectPosition = object.getPosition();
        const objectRadius = object.getCollisionRadius();

        const frontPen = this._circlePenetration(frontPos, frontR, objectPosition, objectRadius);
        const rearPen = this._circlePenetration(rearPos, rearR, objectPosition, objectRadius);
        const penetration = this._selectPenetration(frontPen, rearPen);
        const hit = penetration !== null;

        if (isPickup) {
            const collectibleDistance = hit
                ? Math.min(
                    this._distXZ(frontPos, objectPosition) - frontR,
                    this._distXZ(rearPos, objectPosition) - rearR
                )
                : Infinity;
            return { hit, collectibleDistance };
        }

        if (hit) {
            this._stopWagonAtObstacle(wagon, penetration);
        }

        return { hit, collectibleDistance: Infinity };
    }

    /** Chooses the deeper front/rear penetration for stable separation. */
    _selectPenetration(a, b) {
        if (a && b) return a.depth >= b.depth ? a : b;
        return a ?? b ?? null;
    }

    /** Computes horizontal circle-overlap depth and normal. */
    _circlePenetration(center, radius, objectPosition, objectRadius) {
        const dx = center[0] - objectPosition[0];
        const dz = center[2] - objectPosition[2];
        const minDistance = radius + objectRadius;
        const distSq = dx * dx + dz * dz;

        if (distSq >= minDistance * minDistance) return null;

        const distance = Math.sqrt(distSq);
        if (distance < 0.0001) {
            return { nx: 0, nz: -1, depth: minDistance };
        }

        return {
            nx: dx / distance,
            nz: dz / distance,
            depth: minDistance - distance
        };
    }

    /** Separates the wagon from an obstacle without applying a bounce impulse. */
    _stopWagonAtObstacle(wagon, penetration) {
        if (!penetration) {
            wagon.speed = 0;
            return;
        }

        // Resolve overlap directly instead of restoring an older transform.
        // Restoring can trap the wagon when the saved transform was already
        // intersecting a rock. A small separation step keeps the wagon movable
        // after impact without producing a visible bounce.
        const separation = Math.min(penetration.depth + 0.03, 0.75);
        wagon.position[0] += penetration.nx * separation;
        wagon.position[2] += penetration.nz * separation;

        const forwardX = Math.sin(wagon.direction);
        const forwardZ = Math.cos(wagon.direction);
        const movingIntoObstacle = (forwardX * penetration.nx + forwardZ * penetration.nz) < -0.05;

        if (movingIntoObstacle || wagon.speed > 0.15) {
            wagon.speed = 0;
        }
    }

    /** Applies obstacle damage with a cooldown so one overlap is not counted every frame. */
    _applyDamage(wagon, object, gameState) {
        if (this.cooldownTimer > 0) return;

        const damage = this.randomInt(this.damageMin, this.damageMax);
        gameState.applyDamage(damage);

        wagon.onCollision?.(object);
        object.onCollision?.(wagon);
        this.cooldownTimer = this.damageCooldown;
    }

    /** Computes horizontal sphere-vs-AABB penetration for barn collision boxes. */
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

            if (minOv === oxL) return { nx: -1, nz: 0, depth: oxL + radius };
            if (minOv === oxR) return { nx: 1, nz: 0, depth: oxR + radius };
            if (minOv === ozF) return { nx: 0, nz: -1, depth: ozF + radius };
            return { nx: 0, nz: 1, depth: ozB + radius };
        }

        const dist = Math.sqrt(distSq);
        return { nx: dx / dist, nz: dz / dist, depth: radius - dist };
    }

    _distXZ(pa, pb) {
        const dx = pa[0] - pb[0];
        const dz = pa[2] - pb[2];
        return Math.sqrt(dx * dx + dz * dz);
    }

    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    /** Draws debug radius rings over the exact collision proxies used above. */
    displayHitboxes(scene, wagon, collidables) {
        const gl = scene.gl;

        const previousDepthState = gl.isEnabled(gl.DEPTH_TEST);
        const previousCullState = gl.isEnabled(gl.CULL_FACE);

        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);

        scene.setActiveShader(scene.defaultShader);
        scene.enableTextures(false);

        const drawRing = (position, radius, yOffset = 0.04) => {
            if (!scene._hitboxRing) return;

            scene.pushMatrix();
            scene.translate(position[0], position[1] + yOffset, position[2]);
            scene.rotate(-Math.PI / 2, 1, 0, 0);
            scene.scale(radius, radius, radius);
            scene._hitboxRing.display();
            scene.popMatrix();
        };

        const drawCage = (w, h, d, t = 0.02) => {
            for (let x of [-w / 2, w / 2]) {
                for (let z of [-d / 2, d / 2]) {
                    scene.pushMatrix(); scene.translate(x, 0, z); scene.scale(t, h, t); scene._hitboxCube.display(); scene.popMatrix();
                }
            }
            for (let x of [-w / 2, w / 2]) {
                for (let y of [-h / 2, h / 2]) {
                    scene.pushMatrix(); scene.translate(x, y, 0); scene.scale(t, t, d); scene._hitboxCube.display(); scene.popMatrix();
                }
            }
            for (let y of [-h / 2, h / 2]) {
                for (let z of [-d / 2, d / 2]) {
                    scene.pushMatrix(); scene.translate(0, y, z); scene.scale(w, t, t); scene._hitboxCube.display(); scene.popMatrix();
                }
            }
        };

        if (wagon) {
            scene.setAmbient(0.1, 0.75, 1.0, 1);
            scene.setDiffuse(0.1, 0.75, 1.0, 1);
            scene.setEmission(0.0, 0.55, 1.0, 1);
            drawRing(wagon.getFrontPosition(), wagon.frontCollisionRadius);
            drawRing(wagon.getRearPosition(), wagon.rearCollisionRadius);
        }

        scene.setAmbient(1, 0.85, 0.05, 1);
        scene.setDiffuse(1, 0.85, 0.05, 1);
        scene.setEmission(1, 0.65, 0.0, 1);

        for (const object of collidables ?? []) {
            if (object?.getCollisionBoxes) {
                for (const box of object.getCollisionBoxes()) {
                    scene.pushMatrix();
                    scene.translate(box.cx, box.cy, box.cz);
                    drawCage(box.hw * 2, box.hh * 2, box.hd * 2);
                    scene.popMatrix();
                }
                continue;
            }

            if (!object?.getPosition || !object?.getCollisionRadius) continue;
            drawRing(object.getPosition(), object.getCollisionRadius());
        }

        scene.enableTextures(true);
        scene.setActiveShader(scene.defaultShader);

        scene.setAmbient(0.2, 0.2, 0.2, 1);
        scene.setDiffuse(0.8, 0.8, 0.8, 1);
        scene.setSpecular(0.0, 0.0, 0.0, 1);
        scene.setEmission(0, 0, 0, 1);

        if (previousDepthState) gl.enable(gl.DEPTH_TEST);
        else gl.disable(gl.DEPTH_TEST);

        if (previousCullState) gl.enable(gl.CULL_FACE);
        else gl.disable(gl.CULL_FACE);
    }
}

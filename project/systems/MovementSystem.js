import { WAGON, WAGON_MOVEMENT, WORLD } from '../core/SceneConstants.js';

/**
 * Applies keyboard movement intent to wagon speed, steering, heading, and
 * terrain-following pitch. Rendering classes consume the resulting transform.
 */
export class MovementSystem {
  constructor(config = {}) {
    this.acceleration = config.acceleration ?? WAGON.ACCELERATION;
    this.brakeFactor = config.brakeFactor ?? WAGON.BRAKE_FACTOR;
    this.maxSpeed = config.maxSpeed ?? WAGON.MAX_SPEED;
    this.turnRate = config.turnRate ?? WAGON.TURN_RATE;
    this.friction = config.friction ?? WAGON.FRICTION;
    this.boundaryMargin = config.boundaryMargin ?? WAGON.BOUNDARY_MARGIN ?? 7.5;
  }

  /** Advances wagon kinematics and aligns the body to the terrain surface. */
  update(wagon, input, dt) {
    if (!wagon || dt <= 0) return;

    // Store the transform before integration for debug/recovery systems that
    // need to know the most recent movement state. Obstacle resolution itself
    // uses non-bouncy separation so the wagon can steer away after contact.
    wagon.recordSafeTransform?.();

    if (input.forward) wagon.speed += this.acceleration * dt;
    if (input.brake) wagon.speed -= this.brakeFactor * dt;

    if (!input.forward && !input.brake) {
      wagon.speed = Math.max(0, wagon.speed - this.friction * dt);
    }

    let currentMaxSpeed = this.maxSpeed;
    const ground = wagon.scene.terrain || wagon.scene.groundPlane;

    if (ground && typeof ground.isOnPath === 'function') {
        if (!ground.isOnPath(wagon.position[0], wagon.position[2])) {
            currentMaxSpeed = this.maxSpeed * 0.5; 
        }
    }

    wagon.speed = Math.max(0, Math.min(currentMaxSpeed, wagon.speed));

    if (input.left) wagon.steeringAngle += this.turnRate * dt;
    if (input.right) wagon.steeringAngle -= this.turnRate * dt;

    // Smoothly return steering to center when the player stops turning.
    if (!input.left && !input.right && wagon.speed > 0.4) {
        wagon.steeringAngle *= Math.exp(-5.0 * dt);

        if (Math.abs(wagon.steeringAngle) < 0.002) {
            wagon.steeringAngle = 0;
        }
    }

    wagon.steeringAngle = Math.max(
      -WAGON.MAX_STEERING_ANGLE,
      Math.min(WAGON.MAX_STEERING_ANGLE, wagon.steeringAngle)
    );

    const angularVelocity =
      (wagon.speed / WAGON_MOVEMENT.WHEEL_BASE) *
      Math.tan(wagon.steeringAngle);

    wagon.direction += angularVelocity * dt;

    const dx = Math.sin(wagon.direction) * wagon.speed * dt;
    const dz = Math.cos(wagon.direction) * wagon.speed * dt;

    wagon.position[0] += dx;
    wagon.position[2] += dz;

    // Clamp against the square terrain bounds rather than a circular radius.
    // The path texture reaches toward the sides/corners of the square map, so a
    // radial clamp made legitimate outer paths unreachable. Independent X/Z
    // clamping keeps the wagon on terrain while still letting it slide along an
    // edge and turn back into the prairie.
    const terrainSize = ground?.size ?? WORLD.TERRAIN_SIZE ?? 1000;
    const halfTerrain = terrainSize * 0.5;
    const boundaryMargin = Math.max(1, this.boundaryMargin);
    const min = -halfTerrain + boundaryMargin;
    const max =  halfTerrain - boundaryMargin;

    const clampedX = Math.max(min, Math.min(max, wagon.position[0]));
    const clampedZ = Math.max(min, Math.min(max, wagon.position[2]));
    const hitBoundary = clampedX !== wagon.position[0] || clampedZ !== wagon.position[2];

    wagon.position[0] = clampedX;
    wagon.position[2] = clampedZ;

    if (hitBoundary) {
        wagon.speed = Math.min(wagon.speed, WAGON.BOUNDARY_MAX_SPEED ?? 1.4);
    }

    if (ground && typeof ground.getSmoothHeightAt === 'function') {
        const cosD = Math.cos(wagon.direction);
        const sinD = Math.sin(wagon.direction);

        // Front axle pivot in world coordinates.
        const fx = wagon.position[0] + WAGON.FRONT_AXLE_Z * sinD;
        const fz = wagon.position[2] + WAGON.FRONT_AXLE_Z * cosD;

        // World direction of the articulated front assembly.
        const frontAssemblyAngle = wagon.direction + wagon.frontWheelSteering;
        const cosFA = Math.cos(frontAssemblyAngle);
        const sinFA = Math.sin(frontAssemblyAngle);

        // Local distance between the front axle and the horse sampling point.
        const horseDist = WAGON.HORSE_OFFSET[2] - WAGON.FRONT_AXLE_Z;

        // World position used to estimate the horse/front assembly slope.
        const hx = fx + horseDist * sinFA;
        const hz = fz + horseDist * cosFA;

        // Terrain heights for the front assembly.
        const hAxle = ground.getSmoothHeightAt(fx, fz);
        const hHorse = ground.getSmoothHeightAt(hx, hz);

        // Front pitch relative to the wagon body.
        const absoluteFrontPitch = Math.atan2(hHorse - hAxle, horseDist);
        wagon.frontPitch = absoluteFrontPitch - wagon.pitch;

        // Rear wheel positions used to average rear axle height.
        const rlx = wagon.position[0] + WAGON.REAR_WHEEL_OFFSET_X * cosD + WAGON.REAR_AXLE_Z * sinD;
        const rlz = wagon.position[2] - WAGON.REAR_WHEEL_OFFSET_X * sinD + WAGON.REAR_AXLE_Z * cosD;

        const rrx = wagon.position[0] - WAGON.REAR_WHEEL_OFFSET_X * cosD + WAGON.REAR_AXLE_Z * sinD;
        const rrz = wagon.position[2] + WAGON.REAR_WHEEL_OFFSET_X * sinD + WAGON.REAR_AXLE_Z * cosD;

        const hRearLeft = ground.getSmoothHeightAt(rlx, rlz);
        const hRearRight = ground.getSmoothHeightAt(rrx, rrz);
        
        const hRearAxle = (hRearLeft + hRearRight) / 2;

        // Body pitch from the rear axle to the front pivot.
        const axleDist = WAGON.FRONT_AXLE_Z - WAGON.REAR_AXLE_Z;
        wagon.pitch = Math.atan2(hAxle - hRearAxle, axleDist);

        // Center height from linear interpolation between rear and front axles.
        const t = (0 - WAGON.REAR_AXLE_Z) / axleDist;
        wagon.position[1] = hRearAxle + t * (hAxle - hRearAxle);
    }
  }
}
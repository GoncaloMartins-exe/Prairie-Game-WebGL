import { WAGON, WAGON_MOVEMENT, WORLD } from '../core/SceneConstants.js';

export class MovementSystem {
  constructor(config = {}) {
    this.acceleration = config.acceleration ?? WAGON.ACCELERATION;
    this.brakeFactor = config.brakeFactor ?? WAGON.BRAKE_FACTOR;
    this.maxSpeed = config.maxSpeed ?? WAGON.MAX_SPEED;
    this.turnRate = config.turnRate ?? WAGON.TURN_RATE;
    this.friction = config.friction ?? WAGON.FRICTION;
    this.mapRadius = config.mapRadius ?? WORLD.PLAYABLE_RADIUS;
  }

  update(wagon, input, dt) {
    if (!wagon || dt <= 0) return;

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

    // retorno suave ao centro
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

    // VERIFICAÇÃO DE LIMITE DO MAPA
    const currentX = wagon.position[0];
    const currentZ = wagon.position[2];
    
    const distFromCenter = Math.sqrt(currentX * currentX + currentZ * currentZ);

    if (distFromCenter > this.mapRadius) {
        const pushBackAmount = 6.0; 
        const safeDistance = this.mapRadius - pushBackAmount;

        wagon.position[0] = (currentX / distFromCenter) * safeDistance;
        wagon.position[2] = (currentZ / distFromCenter) * safeDistance;

        wagon.speed = 0;
    }

    if (ground && typeof ground.getSmoothHeightAt === 'function') {
        const cosD = Math.cos(wagon.direction);
        const sinD = Math.sin(wagon.direction);

        // Centro do Eixo Frontal (Pivot) em coordenadas globais
        const fx = wagon.position[0] + WAGON.FRONT_AXLE_Z * sinD;
        const fz = wagon.position[2] + WAGON.FRONT_AXLE_Z * cosD;

        // Direção global para onde o conjunto frontal está virado (Direção + Steering)
        const frontAssemblyAngle = wagon.direction + wagon.frontWheelSteering;
        const cosFA = Math.cos(frontAssemblyAngle);
        const sinFA = Math.sin(frontAssemblyAngle);

        // Distância local entre o eixo frontal e a amostragem do cavalo
        const horseDist = WAGON.HORSE_OFFSET[2] - WAGON.FRONT_AXLE_Z;

        // Posição global da frente do cavalo
        const hx = fx + horseDist * sinFA;
        const hz = fz + horseDist * cosFA;

        // Alturas para o Conjunto Frontal
        const hAxle = ground.getSmoothHeightAt(fx, fz);
        const hHorse = ground.getSmoothHeightAt(hx, hz);

        // Inclinação (relativo ao corpo da carroça)
        const absoluteFrontPitch = Math.atan2(hHorse - hAxle, horseDist);
        wagon.frontPitch = absoluteFrontPitch - wagon.pitch;

        // Posições das Rodas Traseiras (Esquerda e Direita)
        const rlx = wagon.position[0] + WAGON.REAR_WHEEL_OFFSET_X * cosD + WAGON.REAR_AXLE_Z * sinD;
        const rlz = wagon.position[2] - WAGON.REAR_WHEEL_OFFSET_X * sinD + WAGON.REAR_AXLE_Z * cosD;

        const rrx = wagon.position[0] - WAGON.REAR_WHEEL_OFFSET_X * cosD + WAGON.REAR_AXLE_Z * sinD;
        const rrz = wagon.position[2] + WAGON.REAR_WHEEL_OFFSET_X * sinD + WAGON.REAR_AXLE_Z * cosD;

        const hRearLeft = ground.getSmoothHeightAt(rlx, rlz);
        const hRearRight = ground.getSmoothHeightAt(rrx, rrz);
        
        const hRearAxle = (hRearLeft + hRearRight) / 2;

        // Inclinação da Carroça, dependente da linha entre o Pivot Dianteiro e o Eixo Traseiro
        const axleDist = WAGON.FRONT_AXLE_Z - WAGON.REAR_AXLE_Z;
        wagon.pitch = Math.atan2(hAxle - hRearAxle, axleDist);

        // Altura central Y da carroça (origem [0,0,0]) calculada por interpolação linear entre os eixos
        const t = (0 - WAGON.REAR_AXLE_Z) / axleDist;
        wagon.position[1] = hRearAxle + t * (hAxle - hRearAxle);
    }
  }
}
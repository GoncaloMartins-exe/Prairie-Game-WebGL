import { CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyCylinder } from '../../primitives/MyCylinder.js';
import { MyCube } from '../../primitives/MyCube.js';
import { MyOBJModel } from '../../primitives/MyOBJModel.js';
import { WAGON, TEXTURES, MODELS, HAY_BALE } from '../../core/SceneConstants.js';
import { HayBale } from '../props/HayBale.js';

import { WagonBody } from './WagonBody.js';
import { WagonWheel } from './WagonWheel.js';
import { WagonCover } from './WagonCover.js';
import { WagonAnimator } from './WagonAnimator.js';
import { MovementSystem } from '../../systems/MovementSystem.js';
import { InputSystem } from '../../systems/InputSystem.js';  

export class Wagon {
    constructor(scene) {
        this.scene = scene;

        this.position = [...WAGON.START_POSITION];
        this.direction = WAGON.START_HEADING;

        this.visible = true;

        this.body = new WagonBody(scene);
        this.cover = new WagonCover(scene);

        this.wheels = {
            frontLeft: new WagonWheel(scene),
            frontRight: new WagonWheel(scene),
            rearLeft: new WagonWheel(scene),
            rearRight: new WagonWheel(scene)
        };

        // Eixos
        this.axleTexture = new CGFtexture(scene, TEXTURES.WAGON.AXLE);
        this.axleCylinder = new MyCylinder(scene, 16, 1);
        this.stickCube = new MyCube(scene);

        this.axleAppearance = new CGFappearance(scene);
        this.axleAppearance.setAmbient(0.15, 0.1, 0.05, 1);
        this.axleAppearance.setDiffuse(0.3, 0.2, 0.1, 1);
        this.axleAppearance.setSpecular(0.2, 0.2, 0.2, 1);
        this.axleAppearance.setShininess(20);

        this.axleAppearance.setTexture(this.axleTexture);
        this.axleAppearance.setTextureWrap('REPEAT', 'REPEAT');

        this.woodAppearance = new CGFappearance(scene);

        this.woodAppearance.setAmbient(0.7, 0.7, 0.7, 1.0);
        this.woodAppearance.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.woodAppearance.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.woodAppearance.setShininess(8.0);

        this.woodAppearance.loadTexture(TEXTURES.WAGON.BODY);
        this.woodAppearance.setTextureWrap('REPEAT', 'REPEAT');

        this.wheelMetalAppearance = new CGFappearance(scene);

        this.wheelMetalAppearance.setAmbient(0.2, 0.2, 0.2, 1.0);
        this.wheelMetalAppearance.setDiffuse(0.6, 0.6, 0.6, 1.0);
        this.wheelMetalAppearance.setSpecular(0.9, 0.9, 0.9, 1.0);
        this.wheelMetalAppearance.setShininess(80);

        this.wheelMetalTexture = new CGFtexture(scene, TEXTURES.WAGON.WHEELS_METAL);

        this.wheelMetalAppearance.setTexture(this.wheelMetalTexture);
        this.wheelMetalAppearance.setTextureWrap('REPEAT', 'REPEAT');

        this.speed = 0;
        this.direction = WAGON.START_HEADING ?? 0;

        this.steeringAngle = 0;
        this.frontWheelSteering = 0;

        this.wheelRotation = 0;

        this.animator = new WagonAnimator(this);
        this.movement = new MovementSystem();
        this.input = new InputSystem(scene);

        // Cavalo
        this.horses = [
            new MyOBJModel(scene, MODELS.HORSE1),
            new MyOBJModel(scene, MODELS.HORSE2),
            new MyOBJModel(scene, MODELS.HORSE3),
            new MyOBJModel(scene, MODELS.HORSE4),
            new MyOBJModel(scene, MODELS.HORSE5),
            new MyOBJModel(scene, MODELS.HORSE6),
        ];

        this.activeHorseIndex = 0;

        this.objectAppearance = new CGFappearance(scene);
        this.objectAppearance.setAmbient(0.6, 0.6, 0.6, 1.0);
        this.objectAppearance.setDiffuse(0.8, 0.8, 0.8, 1.0);
        this.objectAppearance.loadTexture(TEXTURES.WAGON.AXLE);

        this.horseAnimTime = 0;
        this.HORSE_ANIM_SPEED = 0.08;
        this.horseMirror = false;

        this.frontCollisionRadius = WAGON.FRONT_COLLISION_RADIUS;
        this.rearCollisionRadius  = WAGON.REAR_COLLISION_RADIUS;

        this.pitch = 0;
        this.frontPitch = 0;

        this.hayBalesCount = 0;
        this.hayBaleModel1 = new HayBale(scene, [0, 0, 0], 0, 0.8);
        this.hayBaleModel2 = new HayBale(scene, [0, 0, 0], 0, 0.8);

        this.reinCylinder = new MyCylinder(scene, 8, 1);
        this.reinAppearance = new CGFappearance(scene);
        this.reinAppearance.setAmbient(0.2, 0.15, 0.1, 1.0);
        this.reinAppearance.setDiffuse(0.3, 0.2, 0.1, 1.0);
        this.reinAppearance.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.reinAppearance.setShininess(10);

        // OFFSETS
        this.reinOffsets = {
            thickness: 0.02,
            sagY: 0,

            neckX: 0.25,
            neckY: 2.60,
            neckZ: 1.0
        };
        this.updateReinOffsets();
    }

    setHorse(index) {
        if (index >= 0 && index < this.horses.length) {
            this.activeHorseIndex = index;
            this.updateReinOffsets();
        }
    }

    update(dt) {
        if (!dt || isNaN(dt)) return;

        const intent = this.input.readIntent();

        this.movement.update(this, intent, dt);

        // Virar as rodas parado
        const turningInPlace = Math.abs(this.speed) < 0.01;

        const steering = this.frontWheelSteering;

        // se não há input real de direção → força stop
        const hasSteeringInput = Math.abs(steering) > 0.08;

        if (turningInPlace && hasSteeringInput) {
            this.turnWheelRotation = steering * 2.2;
        } else {
            this.turnWheelRotation = 0;
        }

        // _________________________

        this.animator.update(dt);

        this.body.update(dt);

        this.cover.update(dt);

        for (const wheel of Object.values(this.wheels)) {
            wheel.update(dt);
        }

        if (Math.abs(this.speed) > 0.01) {
            
            if (this.activeHorseIndex === 0) {
                this.activeHorseIndex = 1;
                this.horseAnimTime = 0;
            }

            const speedRatio = Math.abs(this.speed) / WAGON.MAX_SPEED;
            
            const frameTime = this.HORSE_ANIM_SPEED / Math.max(speedRatio, 0.01);

            this.horseAnimTime += dt;

            while (this.horseAnimTime >= frameTime) {
                this.horseAnimTime -= frameTime;
                
                if (this.activeHorseIndex === 5) {
                    this.horseMirror = !this.horseMirror;
                    this.activeHorseIndex = 1;
                } else {
                    this.activeHorseIndex++;
                }
            }
        } else {
            const steerDelta = this.frontWheelSteering - (this._lastSteering ?? this.frontWheelSteering);
            this._lastSteering = this.frontWheelSteering;

            const isSteerMoving = Math.abs(steerDelta) > 0.0005;

            if (isSteerMoving) {
                if (this.activeHorseIndex === 0) {
                    this.activeHorseIndex = 1;
                    this.horseMirror = steerDelta < 0;
                    this.horseAnimTime = 0;
                }

                const steerFrameTime = this.HORSE_ANIM_SPEED * 3.5;

                this.horseAnimTime += dt;

                while (this.horseAnimTime >= steerFrameTime) {
                    this.horseAnimTime -= steerFrameTime;
                    this.horseMirror = !this.horseMirror;
                }

                this.activeHorseIndex = 1;

            } else {
                this.activeHorseIndex = 0;
                this.horseAnimTime = 0;
                this.horseMirror = false;
            }
        }
    }

    displayAxleCentered(length) {
        this.axleAppearance.apply();

        const r = WAGON.AXLE_RADIUS ?? 0.08;

        this.scene.pushMatrix();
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
        this.scene.rotate(this.direction, 0, 1, 0);

        // Pivot no eixo traseiro (ponto mais estável)
        this.scene.pushMatrix();
        if (this.pitch) {
            this.scene.translate(0, 0, WAGON.REAR_AXLE_Z);   // move para o pivot
            this.scene.rotate(-this.pitch, 1, 0, 0);          // inclina
            this.scene.translate(0, 0, -WAGON.REAR_AXLE_Z);  // volta à origem
        }

        const w = this.wheels;
        const frontRadius = WAGON.WHEEL_RADIUS * WAGON.FRONT_WHEEL_SCALE;
        const rearRadius  = WAGON.WHEEL_RADIUS * WAGON.REAR_WHEEL_SCALE;
        const frontXOffset = WAGON.FRONT_WHEEL_OFFSET_X;
        const rearXOffset  = WAGON.REAR_WHEEL_OFFSET_X;
        const yFront  = frontRadius + 0.02;
        const yRear   = rearRadius  + 0.02;

        // CORPO + EIXO TRASEIRO
        this.body.display();

        if (this.hayBalesCount >= 1) {
            this.scene.pushMatrix();
            this.scene.translate(0, HAY_BALE.HEIGHT - WAGON.BED_HEIGHT, 1.2); 
            this.scene.rotate(Math.PI / 3, 0, 1, 0);
            this.hayBaleModel1.display();
            this.scene.popMatrix();
        }

        if (this.hayBalesCount >= 2) {
            this.scene.pushMatrix();
            this.scene.translate(0, HAY_BALE.HEIGHT - WAGON.BED_HEIGHT, -1.2);
            this.scene.rotate(Math.PI / 3 * 2, 0, 1, 0);
            this.hayBaleModel2.display();
            this.scene.popMatrix();
        }

        this.cover.display();

        // Conjunto traseiro
        this.scene.pushMatrix();
        this.scene.translate(0, yRear, WAGON.REAR_AXLE_Z);
        this.scene.rotate(this.wheelRotation, 1, 0, 0);
        this.displayAxleCentered(WAGON.REAR_AXLE_LENGTH);
        this.scene.pushMatrix();
        this.scene.translate(rearXOffset, 0, 0);
        w.rearLeft.display(WAGON.REAR_WHEEL_SCALE);
        this.scene.popMatrix();
        this.scene.pushMatrix();
        this.scene.translate(-rearXOffset, 0, 0);
        w.rearRight.display(WAGON.REAR_WHEEL_SCALE);
        this.scene.popMatrix();
        this.scene.popMatrix();

        // CONJUNTO DIANTEIRO (pivot no eixo frontal, inclinação relativa)
        this.scene.pushMatrix();
        this.scene.translate(0, yFront, WAGON.FRONT_AXLE_Z);
        this.scene.rotate(this.frontWheelSteering, 0, 1, 0);

        // frontPitch RELATIVO ao pitch do corpo
        if (this.frontPitch) {
            this.scene.rotate(-this.frontPitch, 1, 0, 0);
        }

        // sticks e cavalo
        const stickX = (WAGON.FRONT_AXLE_LENGTH * 0.5) * WAGON.FRONT_STICK_POSITION_RATIO;

        const drawStick = (x) => {
            this.scene.pushMatrix();
            this.scene.translate(x, 0, WAGON.AXLE_RADIUS);
            this.scene.rotate(WAGON.FRONT_STICK_PITCH, 1, 0, 0);
            this.scene.translate(0, 0, WAGON.FRONT_STICK_LENGTH * 0.5);
            this.scene.scale(WAGON.FRONT_STICK_THICKNESS, WAGON.FRONT_STICK_THICKNESS, WAGON.FRONT_STICK_LENGTH);
            this.stickCube.display();
            this.scene.popMatrix();
        };

        this.woodAppearance.apply();
        drawStick(-stickX);
        drawStick(stickX);

        // Front axle cover
        const frontCoverLength = WAGON.BED_WIDTH + WAGON.WALL_FRAME_THICKNESS;

        this.woodAppearance.apply();
        this.scene.pushMatrix();
        this.scene.scale(frontCoverLength, WAGON.AXLE_COVER_SIDE_THICKNESS * (2/3), WAGON.AXLE_COVER_SIDE_THICKNESS);
        this.stickCube.display();
        this.scene.popMatrix();

        // Cilindro Pivot para rodar o eixo
        const pivotTop    = (WAGON.WHEEL_RADIUS * WAGON.FRONT_WHEEL_SCALE + 0.325) - yFront;
        const pivotHeight = pivotTop;

        this.wheelMetalAppearance.apply();
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.scale(WAGON.FRONT_PIVOT_RADIUS, WAGON.FRONT_PIVOT_RADIUS, pivotHeight);
        this.axleCylinder.display();
        this.scene.popMatrix();

        // Cavalo
        this.objectAppearance.apply();
        this.scene.pushMatrix();
        this.scene.translate(
            WAGON.HORSE_OFFSET[0],
            WAGON.HORSE_OFFSET[1] - yFront,
            WAGON.HORSE_OFFSET[2] - WAGON.FRONT_AXLE_Z
        );
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        this.scene.scale(WAGON.HORSE_SCALE[0], WAGON.HORSE_SCALE[1], WAGON.HORSE_SCALE[2] * (this.horseMirror ? -1 : 1));
        this.horses[this.activeHorseIndex].display();
        this.scene.popMatrix();

        // Fios a ligar ao cavalo
        this.updateReinOffsets();
        this.reinAppearance.apply();
        
        const cosPitch = Math.cos(WAGON.FRONT_STICK_PITCH);
        const sinPitch = Math.sin(WAGON.FRONT_STICK_PITCH);

        const stickTipY = -WAGON.FRONT_STICK_LENGTH * sinPitch; 
        const stickTipZ = WAGON.FRONT_STICK_LENGTH * cosPitch;

        const leftStickTip  = [-stickX, stickTipY, stickTipZ];
        const rightStickTip = [ stickX, stickTipY, stickTipZ];

        const horseLocalX = WAGON.HORSE_OFFSET[0];
        const horseLocalY = WAGON.HORSE_OFFSET[1] - yFront;
        const horseLocalZ = WAGON.HORSE_OFFSET[2] - WAGON.FRONT_AXLE_Z;

        const leftNeck  = [horseLocalX - this.reinOffsets.neckX, horseLocalY + this.reinOffsets.neckY, horseLocalZ + this.reinOffsets.neckZ];
        const rightNeck = [horseLocalX + this.reinOffsets.neckX, horseLocalY + this.reinOffsets.neckY, horseLocalZ + this.reinOffsets.neckZ];

        const leftSag  = [(leftStickTip[0] + leftNeck[0]) * 0.5,  ((leftStickTip[1] + leftNeck[1]) * 0.5) + this.reinOffsets.sagY,  (leftStickTip[2] + leftNeck[2]) * 0.5];
        const rightSag = [(rightStickTip[0] + rightNeck[0]) * 0.5, ((rightStickTip[1] + rightNeck[1]) * 0.5) + this.reinOffsets.sagY, (rightStickTip[2] + rightNeck[2]) * 0.5];

        this.drawReinSegment(leftStickTip, leftSag);
        this.drawReinSegment(leftSag, leftNeck);

        this.drawReinSegment(rightStickTip, rightSag);
        this.drawReinSegment(rightSag, rightNeck);

        // Rodas dianteiras (rolamento sem frontPitch)
        this.scene.rotate(this.wheelRotation, 1, 0, 0);
        this.displayAxleCentered(WAGON.FRONT_AXLE_LENGTH);

        // Roda dianteira esquerda
        this.scene.pushMatrix();
        this.scene.translate(frontXOffset, 0, 0);
        this.scene.rotate(-this.turnWheelRotation, 1, 0, 0);
        this.scene.rotate(this.wheelRotation, 1, 0, 0);
        w.frontLeft.display(WAGON.FRONT_WHEEL_SCALE);
        this.scene.popMatrix();

        // Roda dianteira direita
        this.scene.pushMatrix();
        this.scene.translate(-frontXOffset, 0, 0);
        this.scene.rotate(this.turnWheelRotation, 1, 0, 0);
        this.scene.rotate(this.wheelRotation, 1, 0, 0);
        w.frontRight.display(WAGON.FRONT_WHEEL_SCALE);
        this.scene.popMatrix();

        this.scene.popMatrix(); // Fim conjunto dianteiro

        this.scene.popMatrix(); // Fim pitch global

        this.scene.popMatrix(); // Fim matriz global
    }

    reset() {
        this.position = [...WAGON.START_POSITION];
        this.direction = WAGON.START_HEADING ?? 0;
        this.rotation = 0;
        this.speed = 0;
        this.direction = 0;
        this.velocity = 0;
        this.acceleration = 0;
        this.wheelRotation = 0;
        this.steeringAngle = 0;
        this.frontWheelSteering = 0;
    }

    getPosition() {
        return this.position;
    }

    getCollisionRadius() {
        return WAGON.COLLISION_RADIUS;
    }

    getFrontPosition() {
        const localPivotZ     = WAGON.FRONT_HITBOX_LOCAL_PIVOT_Z;
        const assemblyCenterZ = WAGON.FRONT_HITBOX_ASSEMBLY_Z;

        const steering = this.frontWheelSteering;
        const wagonLocalX = Math.sin(steering) * assemblyCenterZ;
        const wagonLocalZ = localPivotZ + Math.cos(steering) * assemblyCenterZ;

        const cosD = Math.cos(this.direction);
        const sinD = Math.sin(this.direction);

        return [
            this.position[0] + wagonLocalX * cosD + wagonLocalZ * sinD,
            this.position[1] + WAGON.FRONT_HITBOX_Y_CENTER,
            this.position[2] - wagonLocalX * sinD + wagonLocalZ * cosD
        ];
    }

    getRearPosition() {
        const wagonLocalZ = WAGON.REAR_HITBOX_LOCAL_Z;

        const cosD = Math.cos(this.direction);
        const sinD = Math.sin(this.direction);

        return [
            this.position[0] + wagonLocalZ * sinD,
            this.position[1] + WAGON.REAR_HITBOX_Y_CENTER,
            this.position[2] + wagonLocalZ * cosD
        ];
    }

    addHayBale() {
        if (this.hayBalesCount < 2) {
            this.hayBalesCount++;
        }
    }

    updateReinOffsets() {
        const horseFrameConfigs = {
            0: { neckX: 0.25, neckY: 3.2, neckZ: 1.0, sagY: 0.0 },  // Parado   (H1)
            1: { neckX: 0.18, neckY: 3.2, neckZ: 1.30, sagY: 0.0 }, // Passo 1  (H2)
            2: { neckX: 0.20, neckY: 2.9, neckZ: 1.50, sagY: 0.0 }, // Passo 2  (H3)
            3: { neckX: 0.18, neckY: 2.8, neckZ: 1.48, sagY: 0.0 }, // Passo 3  (H4)
            4: { neckX: 0.18, neckY: 2.7, neckZ: 1.40, sagY: 0.0 }, // Passo 4  (H5)
            5: { neckX: 0.18, neckY: 3.0, neckZ: 1.40, sagY: 0.0 }, // Passo 5  (H6)
        };

        const currentConfig = horseFrameConfigs[this.activeHorseIndex] || horseFrameConfigs[0];

        this.reinOffsets.neckX = currentConfig.neckX;
        this.reinOffsets.neckY = currentConfig.neckY;
        this.reinOffsets.neckZ = currentConfig.neckZ;
        this.reinOffsets.sagY  = currentConfig.sagY;
    }

    drawReinSegment(p1, p2) {
        const dx = p2[0] - p1[0];
        const dy = p2[1] - p1[1];
        const dz = p2[2] - p1[2];
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        this.scene.pushMatrix();
        this.scene.translate(p1[0], p1[1], p1[2]);
        
        this.scene.rotate(Math.atan2(dx, dz), 0, 1, 0);
        
        this.scene.rotate(-Math.atan2(dy, Math.sqrt(dx * dx + dz * dz)), 1, 0, 0);
        
        this.scene.scale(this.reinOffsets.thickness, this.reinOffsets.thickness, distance);
        
        this.reinCylinder.display();
        this.scene.popMatrix();
    }
}
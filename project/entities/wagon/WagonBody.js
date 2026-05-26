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
        this.transmissionCube = new MyCube(scene);
        this.axleCoverCube = new MyCube(scene);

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
            BED_LENGTH,
            WALL_THICKNESS
        } = WAGON;

        const bedCenterY = WAGON.WHEEL_RADIUS + BED_HEIGHT * 0.5 + 0.325;

        this.woodAppearance.apply();

        this.scene.pushMatrix();
        this.scene.translate(0, bedCenterY, 0);
        this.scene.scale(BED_WIDTH - (WALL_THICKNESS * 2), BED_HEIGHT, BED_LENGTH - (WALL_THICKNESS * 2));
        this.cube.display();
        this.scene.popMatrix();

        this.walls.display(this.woodAppearance, BED_WIDTH, BED_LENGTH, bedCenterY);
        
        // Transmission
        const frontZ = WAGON.FRONT_AXLE_Z - WAGON.AXLE_RADIUS;
        const rearZ  = WAGON.REAR_AXLE_Z  + WAGON.AXLE_RADIUS;
        const transLength  = frontZ - rearZ;
        const transCenterZ = (frontZ + rearZ) * 0.5;

        const transTop     = WAGON.WHEEL_RADIUS + 0.325;
        const transBottom  = WAGON.TRANSMISSION_GROUND_CLEARANCE;
        const transHeight  = transTop - transBottom;
        const transCenterY = transBottom + transHeight * 0.5;

        this.woodAppearance.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, transCenterY, transCenterZ);
        this.scene.scale(WAGON.TRANSMISSION_THICKNESS, transHeight, transLength);
        this.transmissionCube.display();
        this.scene.popMatrix();

        // Rear axle cover
        const coverLength  = WAGON.BED_WIDTH * 0.9;
        const coverTop     = WAGON.WHEEL_RADIUS + 0.325;
        const coverBottom  = WAGON.AXLE_COVER_GROUND_CLEARANCE;
        const coverHeight  = coverTop - coverBottom;
        const coverCenterY = coverBottom + coverHeight * 0.5;

        this.woodAppearance.apply();
        this.scene.pushMatrix();
        this.scene.translate(0, coverCenterY, WAGON.REAR_AXLE_Z);
        this.scene.scale(coverLength, coverHeight, WAGON.AXLE_COVER_SIDE_THICKNESS);
        this.axleCoverCube.display();
        this.scene.popMatrix();
    }
}

class WagonWalls {
    constructor(scene) {
        this.scene = scene;
        this.plank = new MyCube(scene);
    }

    display(appearance, bedWidth, bedLength, bedCenterY) {

        appearance.apply();

        const totalHeight = WAGON.WALL_HEIGHT + WAGON.BED_HEIGHT;
        
        const newCenterY = bedCenterY + (WAGON.WALL_HEIGHT * 0.5);

        // Parede lateral esquerda
        this.scene.pushMatrix();
        this.scene.translate(bedWidth * 0.5 - WAGON.WALL_THICKNESS * 0.5, newCenterY, 0);
        this.scene.rotate(Math.PI / 2, 0, 0, 1);
        this.scene.scale(totalHeight, WAGON.WALL_THICKNESS, bedLength);
        this.plank.display();
        this.scene.popMatrix();

        // Parede lateral direita
        this.scene.pushMatrix();
        this.scene.translate(-bedWidth * 0.5 + WAGON.WALL_THICKNESS * 0.5, newCenterY, 0);
        this.scene.rotate(Math.PI / 2, 0, 0, 1);
        this.scene.scale(totalHeight, WAGON.WALL_THICKNESS, bedLength);
        this.plank.display();
        this.scene.popMatrix();

        // Parede da frente
        this.scene.pushMatrix();
        this.scene.translate(0, newCenterY, bedLength * 0.5 - WAGON.WALL_THICKNESS * 0.5);
        this.scene.rotate(Math.PI / 2, 0, 0, 1);
        this.scene.scale(totalHeight, bedWidth, WAGON.WALL_THICKNESS);
        this.plank.display();
        this.scene.popMatrix();

        // Parede de trás
        this.scene.pushMatrix();
        this.scene.translate(0, newCenterY, -bedLength * 0.5 + WAGON.WALL_THICKNESS * 0.5);
        this.scene.rotate(Math.PI / 2, 0, 0, 1);
        this.scene.scale(totalHeight, bedWidth, WAGON.WALL_THICKNESS);
        this.plank.display();
        this.scene.popMatrix();

        // Frames (fora da carroça)
        appearance.setAmbient(0.95, 0.88, 0.72, 1.0);
        appearance.setDiffuse(1.0,  0.92, 0.75, 1.0);
        appearance.apply();
        
        // Frame lateral esquerdo
        this.scene.pushMatrix();
        this.scene.translate(bedWidth * 0.5 + WAGON.WALL_FRAME_DEPTH * 0.5, newCenterY, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.drawWallFrame(bedLength, totalHeight, WAGON.WALL_FRAME_DEPTH, 4);
        this.scene.popMatrix();

        // Frame lateral direito
        this.scene.pushMatrix();
        this.scene.translate(-bedWidth * 0.5 - WAGON.WALL_FRAME_DEPTH * 0.5, newCenterY, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.drawWallFrame(bedLength, totalHeight, WAGON.WALL_FRAME_DEPTH, 4);
        this.scene.popMatrix();

        // Frame da frente
        this.scene.pushMatrix();
        this.scene.translate(0, newCenterY, bedLength * 0.5 + WAGON.WALL_FRAME_DEPTH * 0.5);
        this.drawWallFrame(bedWidth, totalHeight, WAGON.WALL_FRAME_DEPTH, 2);
        this.scene.popMatrix();

        // Frame de trás
        this.scene.pushMatrix();
        this.scene.translate(0, newCenterY, -bedLength * 0.5 - WAGON.WALL_FRAME_DEPTH * 0.5);
        this.drawWallFrame(bedWidth, totalHeight, WAGON.WALL_FRAME_DEPTH, 2);
        this.scene.popMatrix();

        // Reset da aparência
        appearance.setAmbient(0.7, 0.7, 0.7, 1.0);
        appearance.setDiffuse(0.9, 0.9, 0.9, 1.0);
        appearance.apply();
    }

    drawWallFrame(width, height, depth, numPlanks) {

        const t = WAGON.WALL_FRAME_THICKNESS;

        // vertical esquerda
        this.scene.pushMatrix();
        this.scene.translate(-width * 0.5 + t * 0.5, 0, 0);
        this.scene.scale(t, height - (t + 0.025) * 2, depth);
        this.plank.display();
        this.scene.popMatrix();

        // vertical direita
        this.scene.pushMatrix();
        this.scene.translate(width * 0.5 - t * 0.5, 0, 0);
        this.scene.scale(t, height - (t + 0.025) * 2, depth);
        this.plank.display();
        this.scene.popMatrix();

        // horizontal cima
        this.scene.pushMatrix();
        this.scene.translate(0, height * 0.5 - t * 0.5, 0);
        this.scene.rotate(Math.PI / 2, 0, 0, 1);
        this.scene.scale(t + 0.05, width, depth);
        this.plank.display();
        this.scene.popMatrix();

        // horizontal meio
        this.scene.pushMatrix();
        this.scene.translate(0, 0, 0);
        this.scene.rotate(Math.PI / 2, 0, 0, 1);
        this.scene.scale(t, width - t * 2, depth);
        this.plank.display();
        this.scene.popMatrix();

        // horizontal baixo
        this.scene.pushMatrix();
        this.scene.translate(0, -height * 0.5 + t * 0.5, 0);
        this.scene.rotate(Math.PI / 2, 0, 0, 1);
        this.scene.scale(t + 0.05, width, depth);
        this.plank.display();
        this.scene.popMatrix();

        const yUpper = height * 0.25;
        const yLower = -height * 0.25;

        const plankHeight = height * 0.45;

        for (let i = 0; i < numPlanks; i++) {
            const xPos = -width * 0.5 + (width / (numPlanks + 1)) * (i + 1);

            // Tábua superior
            this.scene.pushMatrix();
            this.scene.translate(xPos, yUpper, 0);
            this.scene.scale(t * 0.8, plankHeight, depth * 0.9);
            this.plank.display();
            this.scene.popMatrix();

            // Tábua inferior
            this.scene.pushMatrix();
            this.scene.translate(xPos, yLower, 0);
            this.scene.scale(t * 0.8, plankHeight, depth * 0.9);
            this.plank.display();
            this.scene.popMatrix();
        }
    }
}
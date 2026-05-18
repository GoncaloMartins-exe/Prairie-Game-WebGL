import { CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyCylinder } from '../../primitives/MyCylinder.js';
import { WAGON, TEXTURES } from '../../core/SceneConstants.js';
import { MyNapaCover } from './MyNapaCover.js';

export class WagonCover {
    constructor(scene) {
        this.scene = scene;

        this.cylinder = new MyCylinder(scene, WAGON.COVER_ARCH_SEGMENTS, 1);

        this.napas = [];

        this.metalAppearance = new CGFappearance(scene);
        this.metalAppearance.setAmbient(0.2, 0.2, 0.2, 1);
        this.metalAppearance.setDiffuse(0.5, 0.5, 0.5, 1);
        this.metalAppearance.setSpecular(0.8, 0.8, 0.8, 1);
        this.metalAppearance.setShininess(80);

        this.canvasTexture = new CGFtexture(scene, TEXTURES.WAGON.CANVAS);

        this.canvasAppearance = new CGFappearance(scene);

        this.canvasAppearance.setAmbient(1.0, 1.0, 1.0, 1);
        this.canvasAppearance.setDiffuse(1.0, 1.0, 1.0, 1);
        this.canvasAppearance.setSpecular(0.05, 0.05, 0.05, 1);
        this.canvasAppearance.setShininess(50);

        this.canvasAppearance.setTexture(this.canvasTexture);
        this.canvasAppearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    update(dt) {}

    displaySegment(length) {
        const r = WAGON.COVER_ARCH_TUBE_RADIUS;
        this.scene.pushMatrix();
        this.scene.scale(r, r, length);
        this.cylinder.display();
        this.scene.popMatrix();
    }

    displayArch() {
        const {
            BED_WIDTH,
            WALL_HEIGHT,
            BED_HEIGHT,
            WHEEL_RADIUS,
            COVER_ARCH_HEIGHT,
            COVER_ARCH_TUBE_RADIUS: r
        } = WAGON;

        const wallTopY  = WHEEL_RADIUS + BED_HEIGHT + WALL_HEIGHT + 0.325;
        const halfSpan  = BED_WIDTH * 0.5;
        const straightH = COVER_ARCH_HEIGHT * 0.25;
        const archRadius = halfSpan;
        const segments  = WAGON.COVER_ARCH_SEGMENTS;

        this.metalAppearance.apply();

        // Segmento reto à esquerda (subindo)
        this.scene.pushMatrix();
        this.scene.translate(-halfSpan, wallTopY, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.displaySegment(straightH);
        this.scene.popMatrix();

        // Segmento reto à direita (subindo)
        this.scene.pushMatrix();
        this.scene.translate(halfSpan, wallTopY, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.displaySegment(straightH);
        this.scene.popMatrix();

        // Arco semicircular
        const arcBaseY = wallTopY + straightH;

        for (let i = 0; i < segments; i++) {
            const t0 = (i       / segments) * Math.PI;
            const t1 = ((i + 1) / segments) * Math.PI;

            const x0 = -archRadius * Math.cos(t0);
            const y0 =  archRadius * Math.sin(t0);
            const x1 = -archRadius * Math.cos(t1);
            const y1 =  archRadius * Math.sin(t1);

            const dx     = x1 - x0;
            const dy     = y1 - y0;
            const segLen = Math.sqrt(dx * dx + dy * dy);

            const angle = Math.atan2(dx, dy);

            this.scene.pushMatrix();
            this.scene.translate(x0, arcBaseY + y0, 0);
            this.scene.rotate(-angle, 0, 0, 1);
            this.scene.rotate(-Math.PI / 2, 1, 0, 0);
            this.displaySegment(segLen);
            this.scene.popMatrix();
        }
    }

    display() {
        const { BED_LENGTH, COVER_ARCH_COUNT, FRONT_AXLE_Z, REAR_AXLE_Z } = WAGON;

        // Limites frontal e traseiro da cobertura
        const zStart = -BED_LENGTH * 0.5;
        const zEnd   =  BED_LENGTH * 0.5;
        
        // Altura do topo das paredes laterais da carroça
        const wallTopY = WAGON.WHEEL_RADIUS + WAGON.BED_HEIGHT + WAGON.WALL_HEIGHT + 0.325;

        // Altura da parte reta vertical dos aros metálicos
        const straightH = WAGON.COVER_ARCH_HEIGHT * 0.25;

        // Base do arco semicircular
        const arcBaseY = wallTopY + straightH;

        const archZPositions = [];

        // Posições dos aros pela carroça
        for (let i = 0; i < COVER_ARCH_COUNT; i++) {
            const z = zStart + (i / (COVER_ARCH_COUNT - 1)) * (zEnd - zStart);
            archZPositions.push(z);
        }

        // Desenho dos aros
        for (let i = 0; i < COVER_ARCH_COUNT; i++) {
            this.scene.pushMatrix();
            this.scene.translate(0, 0, archZPositions[i]);
            this.displayArch();
            this.scene.popMatrix();
        }

        // Desenho das napas
        for (let i = 0; i < COVER_ARCH_COUNT - 1; i++) {

            const z0 = archZPositions[i];
            const z1 = archZPositions[i + 1];

            const sectionLength = z1 - z0;
            const centerZ = (z0 + z1) * 0.5;

            const napa = new MyNapaCover(this.scene, WAGON.BED_WIDTH * 0.5, sectionLength, this.canvasTexture);

            this.scene.pushMatrix();
            this.scene.translate(0, arcBaseY, centerZ);
            this.canvasAppearance.apply();
            napa.display();
            this.scene.popMatrix();
        }
    }
}
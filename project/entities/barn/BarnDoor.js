import { CGFappearance } from '../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { BARN, TEXTURES } from '../../core/SceneConstants.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class BarnDoor {
    constructor(scene) {
        this.scene = scene;
        this.cube = new MyCube(scene);

        this.doorMaterial = new CGFappearance(scene);
        this.doorMaterial.setAmbient(0.18, 0.08, 0.04, 1.0);
        this.doorMaterial.setDiffuse(0.42, 0.16, 0.08, 1.0);
        this.doorMaterial.setSpecular(0.04, 0.03, 0.02, 1.0);
        this.doorMaterial.setShininess(8.0);
        loadTextureIfAvailable(this.doorMaterial, TEXTURES?.BARN?.DOOR ?? TEXTURES?.BARN?.PLANKS);

        this.beamMaterial = new CGFappearance(scene);
        this.beamMaterial.setAmbient(0.10, 0.05, 0.025, 1.0);
        this.beamMaterial.setDiffuse(0.30, 0.13, 0.06, 1.0);
        this.beamMaterial.setSpecular(0.03, 0.02, 0.01, 1.0);
        this.beamMaterial.setShininess(6.0);
        loadTextureIfAvailable(this.beamMaterial, TEXTURES?.BARN?.TRIM ?? TEXTURES?.BARN?.PLANKS);
    }

    display() {
        const s = this.scene;

        const doorWidth = BARN.DOOR_WIDTH;
        const doorHeight = BARN.DOOR_HEIGHT;
        const doorThickness = BARN.DOOR_THICKNESS ?? 0.08;
        const splitGap = BARN.DOOR_SPLIT_GAP ?? 0.08;
        const z = BARN.DEPTH / 2 + (BARN.FRONT_FACADE_DEPTH ?? 0) + 0.07;

        const halfPanelWidth = doorWidth / 2 - splitGap / 2;
        this.drawDoorPanel(-doorWidth / 4 - splitGap / 4, doorHeight / 2, z, halfPanelWidth, doorHeight, doorThickness);
        this.drawDoorPanel( doorWidth / 4 + splitGap / 4, doorHeight / 2, z, halfPanelWidth, doorHeight, doorThickness);

        const beamT = BARN.DOOR_BEAM_THICKNESS ?? 0.16;
        const beamZ = z + (BARN.DOOR_BEAM_DEPTH_OFFSET ?? 0.04);

        this.drawBeam(0, doorHeight / 2, beamZ, beamT, doorHeight, doorThickness, 0);
        this.drawBeam(-doorWidth / 2, doorHeight / 2, beamZ, beamT, doorHeight, doorThickness, 0);
        this.drawBeam( doorWidth / 2, doorHeight / 2, beamZ, beamT, doorHeight, doorThickness, 0);

        this.drawBeam(0, doorHeight - 0.25, beamZ + 0.01, doorWidth + beamT, beamT, doorThickness, 0);
        this.drawBeam(0, 0.25, beamZ + 0.01, doorWidth + beamT, beamT, doorThickness, 0);

        const panelHeight = doorHeight - 0.55;
        const panelWidth = halfPanelWidth;
        const length = Math.sqrt(panelWidth * panelWidth + panelHeight * panelHeight);
        const angle = Math.atan2(panelHeight, panelWidth);
        const leftX = -doorWidth / 4 - splitGap / 4;
        const rightX = doorWidth / 4 + splitGap / 4;
        const centerY = doorHeight / 2;

        this.drawBeam(leftX, centerY, beamZ + 0.03, length, beamT, doorThickness, angle);
        this.drawBeam(leftX, centerY, beamZ + 0.04, length, beamT, doorThickness, -angle);
        this.drawBeam(rightX, centerY, beamZ + 0.03, length, beamT, doorThickness, angle);
        this.drawBeam(rightX, centerY, beamZ + 0.04, length, beamT, doorThickness, -angle);
    }

    drawDoorPanel(x, y, z, sx, sy, sz) {
        const s = this.scene;

        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(sx, sy, sz);
        this.doorMaterial.apply();
        this.cube.display();
        s.popMatrix();
    }

    drawBeam(x, y, z, sx, sy, sz, angleZ) {
        const s = this.scene;

        s.pushMatrix();
        s.translate(x, y, z);
        s.rotate(angleZ, 0, 0, 1);
        s.scale(sx, sy, sz);
        this.beamMaterial.apply();
        this.cube.display();
        s.popMatrix();
    }
}

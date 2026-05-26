import { CGFappearance } from '../../lib/CGF.js';
import { BARN, BARN_PROPS, TEXTURES } from '../../core/SceneConstants.js';
import { Crate } from './props/Crate.js';
import { Barrel } from './props/Barrel.js';
import { Fence } from './props/Fence.js';
import { HayStack } from './props/HayStack.js';
import { WaterTrough } from './props/WaterTrough.js';
import { Lantern } from './props/Lantern.js';

function loadTextureIfAvailable(material, path) {
    if (!path) return;
    material.loadTexture(path);
    material.setTextureWrap('REPEAT', 'REPEAT');
}

export class BarnProps {
    constructor(scene) {
        this.scene = scene;

        this.crate = new Crate(scene);
        this.barrel = new Barrel(scene);
        this.fence = new Fence(scene);
        this.hayStack = new HayStack(scene);
        this.waterTrough = new WaterTrough(scene);
        this.lantern = new Lantern(scene);

        this.rampMaterial = new CGFappearance(scene);
        this.rampMaterial.setAmbient(0.14, 0.075, 0.035, 1.0);
        this.rampMaterial.setDiffuse(0.36, 0.20, 0.09, 1.0);
        this.rampMaterial.setSpecular(0.035, 0.025, 0.015, 1.0);
        this.rampMaterial.setShininess(7.0);
        loadTextureIfAvailable(this.rampMaterial, TEXTURES?.BARN?.PLANKS ?? TEXTURES?.BARN?.DOOR);

        this.trackMaterial = new CGFappearance(scene);
        this.trackMaterial.setAmbient(0.12, 0.08, 0.045, 1.0);
        this.trackMaterial.setDiffuse(0.28, 0.18, 0.10, 1.0);
        this.trackMaterial.setSpecular(0.02, 0.015, 0.01, 1.0);
        this.trackMaterial.setShininess(4.0);
        loadTextureIfAvailable(this.trackMaterial, TEXTURES?.BARN?.MUD_TRACKS ?? TEXTURES?.BARN?.DIRT);

        this.roofVentMaterial = new CGFappearance(scene);
        this.roofVentMaterial.setAmbient(0.12, 0.07, 0.035, 1.0);
        this.roofVentMaterial.setDiffuse(0.32, 0.18, 0.09, 1.0);
        this.roofVentMaterial.setSpecular(0.03, 0.02, 0.01, 1.0);
        this.roofVentMaterial.setShininess(7.0);
        loadTextureIfAvailable(
            this.roofVentMaterial,
            TEXTURES?.BARN?.ROOF_VENT ?? TEXTURES?.BARN?.TRIM ?? TEXTURES?.BARN?.PLANKS
        );

        this.weatherVaneMaterial = new CGFappearance(scene);
        this.weatherVaneMaterial.setAmbient(0.16, 0.16, 0.15, 1.0);
        this.weatherVaneMaterial.setDiffuse(0.36, 0.35, 0.33, 1.0);
        this.weatherVaneMaterial.setSpecular(0.35, 0.34, 0.32, 1.0);
        this.weatherVaneMaterial.setShininess(35.0);
        loadTextureIfAvailable(
            this.weatherVaneMaterial,
            TEXTURES?.BARN?.WEATHER_VANE_METAL ?? TEXTURES?.BARN?.METAL
        );

        this.lanternBracketMaterial = new CGFappearance(scene);
        this.lanternBracketMaterial.setAmbient(0.08, 0.075, 0.065, 1.0);
        this.lanternBracketMaterial.setDiffuse(0.22, 0.20, 0.16, 1.0);
        this.lanternBracketMaterial.setSpecular(0.25, 0.22, 0.18, 1.0);
        this.lanternBracketMaterial.setShininess(25.0);
        loadTextureIfAvailable(this.lanternBracketMaterial, TEXTURES?.BARN?.METAL);
    }

    display() {
        const s = this.scene;

        if (BARN_PROPS.ENABLE_CRATES !== false) {
            this.displayCrates();
        }

        if (BARN_PROPS.ENABLE_BARRELS !== false) {
            this.displayBarrels();
        }

        if (BARN_PROPS.ENABLE_HAY_STACKS !== false) {
            this.displayHayStacks();
        }

        if (BARN_PROPS.ENABLE_WATER_TROUGH !== false) {
            const p = BARN_PROPS.WATER_TROUGH_OFFSET ?? [9.4, 0, 3.2];
            s.pushMatrix();
            s.translate(...p);
            s.rotate(-0.25, 0, 1, 0);
            this.waterTrough.display();
            s.popMatrix();
        }

        if (BARN_PROPS.ENABLE_LANTERNS !== false) {
            this.displayLantern(BARN_PROPS.LANTERN_LEFT_OFFSET ?? [-5.2, 0, 0]);
            this.displayLantern(BARN_PROPS.LANTERN_RIGHT_OFFSET ?? [5.2, 0, 0]);
        }

        if (BARN_PROPS.ENABLE_FRONT_RAMP !== false) {
            this.displayFrontRamp();
        }

        if (BARN_PROPS.ENABLE_WAGON_TRACKS !== false) {
            this.displayWagonTracks();
        }

        if (BARN_PROPS.ENABLE_ROOF_VENT !== false) {
            this.displayRoofVent();
        }

        if (BARN_PROPS.ENABLE_WEATHER_VANE !== false) {
            this.displayWeatherVane();
        }
    }

    getBarnHalfWidth() {
        return (BARN.WIDTH ?? 14) / 2;
    }

    getBarnFrontSurfaceZ() {
        return (BARN.DEPTH ?? 10) / 2 +
            (BARN.FRONT_FACADE_ENABLED === false ? 0 : (BARN.FRONT_FACADE_DEPTH ?? 0.35));
    }

    getRoofRidgeY() {
        return (BARN.WALL_HEIGHT ?? 6.5) + (BARN.ROOF_HEIGHT ?? 3.4);
    }

    getRoofHalfWidth() {
        return ((BARN.WIDTH ?? 14) + (BARN.ROOF_OVERHANG ?? 0.45) * 2) / 2;
    }

    getRoofSurfaceYAtX(x) {
        const halfRoof = this.getRoofHalfWidth();
        const normalized = Math.min(Math.abs(x) / halfRoof, 1.0);
        return (BARN.WALL_HEIGHT ?? 6.5) + (BARN.ROOF_HEIGHT ?? 3.4) * (1.0 - normalized);
    }

    getRoofFrontEaveZ() {
        return (BARN.DEPTH ?? 10) / 2 + (BARN.ROOF_OVERHANG ?? 0.45) + 0.18;
    }

    outsideLeftFrontBase(base, sideClearance = 1.65, frontClearance = 1.35) {
        const halfW = this.getBarnHalfWidth();
        const frontZ = this.getBarnFrontSurfaceZ();

        const x = Math.min(base?.[0] ?? -halfW - sideClearance, -halfW - sideClearance);
        const y = base?.[1] ?? 0;
        const z = Math.max(base?.[2] ?? frontZ + frontClearance, frontZ + frontClearance);

        return [x, y, z];
    }

    outsideLeftSideBase(base, sideClearance = 1.55) {
        const halfW = this.getBarnHalfWidth();

        const x = Math.min(base?.[0] ?? -halfW - sideClearance, -halfW - sideClearance);
        const y = base?.[1] ?? 0;
        const z = base?.[2] ?? -1.8;

        return [x, y, z];
    }

    outsideRightStableBase(base, sideClearance = 1.9) {
        const halfW = this.getBarnHalfWidth();

        const x = Math.max(base?.[0] ?? halfW + sideClearance, halfW + sideClearance);
        const y = base?.[1] ?? 0;
        const z = base?.[2] ?? -1.5;

        return [x, y, z];
    }

    getRoofVentCenter() {
        const raw = BARN_PROPS.ROOF_VENT_OFFSET ?? [0, 0, -0.8];

        const ventH = BARN_PROPS.ROOF_VENT_HEIGHT ?? 0.7;
        const y = this.getRoofRidgeY() + ventH / 2 - 0.04;

        return [
            raw[0] ?? 0,
            y,
            raw[2] ?? -0.8
        ];
    }

    getWeatherVaneBase() {
        const ventCenter = this.getRoofVentCenter();
        const ventH = BARN_PROPS.ROOF_VENT_HEIGHT ?? 0.7;

        return [
            ventCenter[0],
            ventCenter[1] + ventH / 2 + 0.015,
            ventCenter[2]
        ];
    }

    displayCrates() {
        const s = this.scene;
        const base = this.outsideLeftFrontBase(BARN_PROPS.CRATE_AREA_OFFSET ?? [-8.6, 0, 6.9]);

        const transforms = [
            [0.0, 0.0, 0.0, 1.15, 0.0],
            [-1.2, 0.0, 0.7, 0.9, 0.25],
            [0.9, 0.0, 0.9, 0.75, -0.18],
            [-0.25, 1.02, 0.15, 0.72, 0.12]
        ];

        for (let i = 0; i < Math.min(BARN_PROPS.CRATE_COUNT ?? 4, transforms.length); i++) {
            const [x, y, z, size, rot] = transforms[i];

            s.pushMatrix();
            s.translate(base[0] + x, base[1] + y, base[2] + z);
            s.rotate(rot, 0, 1, 0);
            this.crate.display(size);
            s.popMatrix();
        }
    }

    displayBarrels() {
        const s = this.scene;
        const base = this.outsideLeftSideBase(BARN_PROPS.BARREL_AREA_OFFSET ?? [-8.6, 0, -1.8]);

        const transforms = [
            [0.0, 0.0, 0.0, 1.0, 0.0],
            [-1.1, 0.0, 0.7, 0.85, 0.35],
            [0.95, 0.0, 0.85, 0.75, -0.2]
        ];

        for (let i = 0; i < Math.min(BARN_PROPS.BARREL_COUNT ?? 3, transforms.length); i++) {
            const [x, y, z, scale, rot] = transforms[i];

            s.pushMatrix();
            s.translate(base[0] + x, base[1] + y, base[2] + z);
            s.rotate(rot, 0, 1, 0);
            s.scale(scale, scale, scale);
            this.barrel.display();
            s.popMatrix();
        }
    }

    displayHayStacks() {
        const s = this.scene;
        const base = this.outsideRightStableBase(BARN_PROPS.HAY_STACK_AREA_OFFSET ?? [9.0, 0, -1.5]);

        const transforms = [
            [0.0, 0.0, 0.0, 1.0, 0.0],
            [1.35, 0.0, 0.65, 0.85, 0.2],
            [-0.9, 0.0, 0.8, 0.78, -0.18],
            [0.2, 0.85, 0.3, 0.72, 0.06],
            [1.05, 0.72, 0.15, 0.65, -0.15]
        ];

        for (let i = 0; i < Math.min(BARN_PROPS.HAY_STACK_COUNT ?? 5, transforms.length); i++) {
            const [x, y, z, scale, rot] = transforms[i];

            s.pushMatrix();
            s.translate(base[0] + x, base[1] + y, base[2] + z);
            s.rotate(rot, 0, 1, 0);
            s.scale(scale, scale, scale);
            this.hayStack.display();
            s.popMatrix();
        }
    }

    displayLantern(offset) {
        const s = this.scene;

        // Lanterns hang from the front roof/eaves,
        // above the doors/windows instead of blocking them.
        const x = offset?.[0] ?? 0;
        const roofSurfaceY = this.getRoofSurfaceYAtX(x);
        const eaveZ = this.getRoofFrontEaveZ();

        const scale = BARN_PROPS.LANTERN_SCALE ?? 1.55;
        const hangerTopY = roofSurfaceY - 0.12;
        const lanternCenterY = hangerTopY - 0.82;
        const lanternZ = eaveZ + 0.12;

        this.drawBox(
            x,
            hangerTopY,
            lanternZ - 0.20,
            0.10,
            0.10,
            0.55,
            this.lanternBracketMaterial
        );

        this.drawBox(
            x,
            (hangerTopY + lanternCenterY) / 2 + 0.18,
            lanternZ + 0.02,
            0.055,
            0.55,
            0.055,
            this.lanternBracketMaterial
        );

        s.pushMatrix();
        s.translate(x, lanternCenterY, lanternZ + 0.06);
        s.scale(scale, scale, scale);
        this.lantern.display();
        s.popMatrix();
    }

    displayFrontRamp() {
        const s = this.scene;

        const offset = BARN_PROPS.RAMP_OFFSET ?? [0, 0.03, 6.2];
        const width = BARN_PROPS.RAMP_WIDTH ?? 4.7;
        const length = BARN_PROPS.RAMP_LENGTH ?? 2.4;
        const height = BARN_PROPS.RAMP_HEIGHT ?? 0.35;

        s.pushMatrix();
        s.translate(...offset);
        s.rotate(-0.08, 1, 0, 0);
        s.scale(width, height, length);
        this.rampMaterial.apply();
        this.crate.cube.display();
        s.popMatrix();
    }

    displayWagonTracks() {
        const s = this.scene;

        const offset = BARN_PROPS.TRACK_OFFSET ?? [0, 0.026, 10.5];
        const length = BARN_PROPS.TRACK_LENGTH ?? 14;
        const width = BARN_PROPS.TRACK_WIDTH ?? 0.28;
        const gap = BARN_PROPS.TRACK_GAP ?? 2.4;

        for (const x of [-gap / 2, gap / 2]) {
            s.pushMatrix();
            s.translate(offset[0] + x, offset[1], offset[2]);
            s.scale(width, 0.025, length);
            this.trackMaterial.apply();
            this.crate.cube.display();
            s.popMatrix();
        }
    }

    displayRoofVent() {
        const s = this.scene;
        const p = this.getRoofVentCenter();

        s.pushMatrix();
        s.translate(...p);
        s.scale(
            BARN_PROPS.ROOF_VENT_WIDTH ?? 1.2,
            BARN_PROPS.ROOF_VENT_HEIGHT ?? 0.7,
            BARN_PROPS.ROOF_VENT_DEPTH ?? 0.8
        );
        this.roofVentMaterial.apply();
        this.crate.cube.display();
        s.popMatrix();
    }

    displayWeatherVane() {
        const s = this.scene;

        const p = this.getWeatherVaneBase();
        const h = BARN_PROPS.WEATHER_VANE_HEIGHT ?? 1.1;

        s.pushMatrix();
        s.translate(p[0], p[1] + 0.025, p[2]);
        s.scale(0.38, 0.05, 0.38);
        this.weatherVaneMaterial.apply();
        this.barrel.cube.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(p[0], p[1] + h / 2, p[2]);
        s.scale(0.06, h, 0.06);
        this.weatherVaneMaterial.apply();
        this.barrel.cube.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(p[0], p[1] + h, p[2]);
        s.scale(1.0, 0.06, 0.06);
        this.weatherVaneMaterial.apply();
        this.barrel.cube.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(p[0] - 0.55, p[1] + h, p[2]);
        s.scale(0.22, 0.18, 0.04);
        this.weatherVaneMaterial.apply();
        this.barrel.cube.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(p[0] + 0.55, p[1] + h, p[2]);
        s.scale(0.22, 0.18, 0.04);
        this.weatherVaneMaterial.apply();
        this.barrel.cube.display();
        s.popMatrix();
    }

    drawBox(x, y, z, sx, sy, sz, material) {
        const s = this.scene;

        s.pushMatrix();
        s.translate(x, y, z);
        s.scale(sx, sy, sz);
        material.apply();
        this.crate.cube.display();
        s.popMatrix();
    }
}

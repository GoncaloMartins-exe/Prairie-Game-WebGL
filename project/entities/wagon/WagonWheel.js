import { CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyCylinder } from '../../primitives/MyCylinder.js';
import { MyRing } from '../../primitives/MyRing.js';
import { TEXTURES, WAGON } from '../../core/SceneConstants.js';

export class WagonWheel {
    constructor(scene) {
        this.scene = scene;

        this.cylinder = new MyCylinder(scene, 32, 1);
        this.spokeCylinder = new MyCylinder(scene, 8, 1);      
        
        // Texturas
        this.metalTexture = new CGFtexture(scene, TEXTURES.WAGON.WHEELS_METAL);
        this.woodTexture = new CGFtexture(scene, TEXTURES.WAGON.WHEELS_WOOD);
        
        // Aro exterior (ferro)
        this.rimAppearance = new CGFappearance(scene);
        this.rimAppearance.setAmbient(0.9, 0.9, 0.9, 1);
        this.rimAppearance.setDiffuse(1.0, 1.0, 1.0, 1);
        this.rimAppearance.setSpecular(1.0, 1.0, 1.0, 1);

        this.rimAppearance.setShininess(120);
        this.rimAppearance.setTexture(this.metalTexture);
        this.rimAppearance.setTextureWrap('REPEAT', 'REPEAT');

        // Raios e cubo (madeira)
        this.woodAppearance = new CGFappearance(scene);
        this.woodAppearance.setAmbient(0.35, 0.22, 0.1, 1);
        this.woodAppearance.setDiffuse(0.55, 0.35, 0.15, 1);
        this.woodAppearance.setSpecular(0.05, 0.05, 0.05, 1);
        this.woodAppearance.setShininess(5);
        this.woodAppearance.setTexture(this.woodTexture);
        this.woodAppearance.setTextureWrap('REPEAT', 'REPEAT');

        this.rimFaces = new Map();
    }

    update(dt) {}

    display(scale = 1.0) {
        const r = WAGON.WHEEL_RADIUS * scale;
        const wheelWidth = WAGON.WHEEL_WIDTH * scale;
        const innerR = r - (WAGON.RIM_THICKNESS * scale) + WAGON.SPOKE_LENGTH_OFFSET;
        const rimFace = this.getRimFace(innerR, r);

        // Aro exterior
        this.rimAppearance.apply();
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.scale(r, r, wheelWidth);
        this.scene.translate(0, 0, -0.5);
        this.cylinder.display();
        this.scene.popMatrix();

        this.woodAppearance.apply();
        
        // Superfície interior do aro
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.scale(innerR, innerR, wheelWidth);
        this.scene.translate(0, 0, -0.5);
        this.cylinder.display();
        this.scene.popMatrix();
        
        // Face lateral esquerda do aro
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.translate(0, 0, wheelWidth / 2);
        rimFace.display();
        this.scene.popMatrix();

        // Face lateral direita do aro
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        this.scene.translate(0, 0, wheelWidth / 2);
        rimFace.display();
        this.scene.popMatrix();

        // Raios
        this.woodAppearance.apply();
        for (let i = 0; i < WAGON.N_SPOKES; i++) {
            const angle = (2 * Math.PI * i) / WAGON.N_SPOKES;
            this.scene.pushMatrix();
            this.scene.rotate(angle, 1, 0, 0);
            this.scene.scale(WAGON.SPOKE_RADIUS * scale, WAGON.SPOKE_RADIUS * scale, innerR * WAGON.SPOKE_DEPTH_SCALE);
            this.spokeCylinder.display();
            this.scene.popMatrix();
        }

        // Hub central
        this.rimAppearance.apply();
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.scale(WAGON.HUB_RADIUS, WAGON.HUB_RADIUS, wheelWidth + WAGON.HUB_WIDTH_EXTRA);
        this.scene.translate(0, 0, -0.5);

        this.cylinder.display();

        this.scene.popMatrix();
    }

    getRimFace(innerR, outerR) {
        const key = `${innerR}_${outerR}`;

        if (!this.rimFaces.has(key)) {
            this.rimFaces.set(
                key,
                new MyRing(this.scene, innerR, outerR, 32)
            );
        }

        return this.rimFaces.get(key);
    }
}
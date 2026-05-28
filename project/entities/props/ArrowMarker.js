import { CGFappearance, CGFobject, CGFshader } from '../../lib/CGF.js';
import { HAY_BALE, SHADERS } from '../../core/SceneConstants.js';

/** Flat arrow silhouette made from a shaft rectangle and a triangular head. */
class ArrowMarkerMesh extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        const shaftHalfWidth = 0.24;
        const shaftTop = 0.92;
        const neckY = -0.12;
        const headHalfWidth = 0.66;
        const tipY = -0.92;

        this.vertices = [
            -shaftHalfWidth, shaftTop, 0,
             shaftHalfWidth, shaftTop, 0,
             shaftHalfWidth, neckY, 0,
            -shaftHalfWidth, neckY, 0,
            -headHalfWidth, neckY, 0,
             headHalfWidth, neckY, 0,
             0, tipY, 0
        ];

        this.indices = [
            0, 1, 2,
            0, 2, 3,
            4, 5, 6
        ];

        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1
        ];

        this.texCoords = [
            0.32, 1.0,
            0.68, 1.0,
            0.68, 0.42,
            0.32, 0.42,
            0.0, 0.42,
            1.0, 0.42,
            0.5, 0.0
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

/**
 * Animated marker that points to a hay bale until it is collected.
 *
 * The marker uses a dark enlarged silhouette as an outline, then renders a blue
 * shader pass and a larger additive pass for a soft glow-style effect.
 */
export class ArrowMarker extends CGFobject {
    constructor(scene, target = null) {
        super(scene);
        this.target = target;
        this.elapsed = 0;
        this.visible = true;

        this.mesh = new ArrowMarkerMesh(scene);
        this.shader = new CGFshader(
            scene.gl,
            SHADERS?.ARROW_GLOW_VERT ?? 'assets/shaders/arrowGlow.vert?v=1',
            SHADERS?.ARROW_GLOW_FRAG ?? 'assets/shaders/arrowGlow.frag?v=1'
        );

        this.outlineAppearance = new CGFappearance(scene);
        this.outlineAppearance.setAmbient(0.00, 0.04, 0.12, 1.0);
        this.outlineAppearance.setDiffuse(0.00, 0.08, 0.24, 1.0);
        this.outlineAppearance.setSpecular(0.08, 0.18, 0.35, 1.0);
        this.outlineAppearance.setEmission(0.00, 0.03, 0.12, 1.0);
        this.outlineAppearance.setShininess(16);
    }

    update(dt) {
        this.elapsed += dt ?? 0;
    }

    display() {
        if (!this.visible || !this.target || this.target.pickedUp) return;

        const [x, y, z] = this.target.position;
        const bob = Math.sin(this.elapsed * (HAY_BALE.ARROW_BOB_SPEED ?? 2.5)) * (HAY_BALE.ARROW_BOB_AMPLITUDE ?? 0.75);
        const baseY = y + (HAY_BALE.ARROW_HEIGHT ?? 7.0) + bob;
        const scale = HAY_BALE.ARROW_SCALE ?? [2.4, 2.4, 2.4];

        const s = this.scene;
        const gl = s.gl;
        const yaw = this._billboardYaw(x, z);

        s.pushMatrix();
        s.translate(x, baseY, z);
        s.rotate(yaw, 0, 1, 0);
        s.scale(scale[0], scale[1], scale[2]);

        this._displayOutline();
        this._displayGlowPass(gl, HAY_BALE.ARROW_GLOW_SCALE ?? 1.42, 0.30, 1.15);
        this._displayCorePass(1.0, 0.92);

        s.popMatrix();
    }

    _displayOutline() {
        const outlineScale = HAY_BALE.ARROW_OUTLINE_SCALE ?? 1.18;

        this.scene.setActiveShader(this.scene.defaultShader);
        this.outlineAppearance.apply();

        this.scene.pushMatrix();
        this.scene.scale(outlineScale, outlineScale, outlineScale);
        this.mesh.display();
        this.scene.popMatrix();
    }

    _displayCorePass(scale, alpha) {
        this.scene.setActiveShader(this.shader);
        this.shader.setUniformsValues({
            uTime: this.elapsed,
            uAlpha: alpha,
            uGlowStrength: 0.7,
            uCoreColor: [0.05, 0.45, 1.0],
            uRimColor: [0.50, 0.90, 1.0]
        });

        this.scene.pushMatrix();
        this.scene.scale(scale, scale, scale);
        this.mesh.display();
        this.scene.popMatrix();
        this.scene.setActiveShader(this.scene.defaultShader);
    }

    _displayGlowPass(gl, scale, alpha, strength) {
        const previousBlendState = gl.isEnabled(gl.BLEND);
        const previousDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.depthMask(false);

        this.scene.setActiveShader(this.shader);
        this.shader.setUniformsValues({
            uTime: this.elapsed,
            uAlpha: alpha,
            uGlowStrength: strength,
            uCoreColor: [0.02, 0.28, 1.0],
            uRimColor: [0.42, 0.88, 1.0]
        });

        this.scene.pushMatrix();
        this.scene.scale(scale, scale, scale);
        this.mesh.display();
        this.scene.popMatrix();

        this.scene.setActiveShader(this.scene.defaultShader);
        gl.depthMask(previousDepthMask);
        if (!previousBlendState) gl.disable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }

    _billboardYaw(x, z) {
        if (HAY_BALE.ARROW_FACE_CAMERA === false) {
            return this.elapsed * 0.7;
        }

        const cameraPosition = this.scene.camera?.position;
        if (!cameraPosition) return this.elapsed * 0.7;

        return Math.atan2(cameraPosition[0] - x, cameraPosition[2] - z);
    }
}

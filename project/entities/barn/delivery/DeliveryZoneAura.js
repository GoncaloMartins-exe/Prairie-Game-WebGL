import { CGFshader } from '../../../lib/CGF.js';
import { DELIVERY_ZONE, SHADERS } from '../../../core/SceneConstants.js';
import { AuraCylinderMesh } from './meshes/AuraCylinderMesh.js';

export class DeliveryZoneAura {
    constructor(scene, radius) {
        this.scene = scene;
        this.radius = radius;
        this.mesh = new AuraCylinderMesh(scene, 192);

        const vertPath = SHADERS?.DELIVERY_AURA_VERT ?? 'assets/shaders/deliveryAura.vert?v=4';
        const fragPath = SHADERS?.DELIVERY_AURA_FRAG ?? 'assets/shaders/deliveryAura.frag?v=4';
        this.shader = new CGFshader(scene.gl, vertPath, fragPath);
    }

    display({ elapsed, active, deliveryFlash }) {
        if (DELIVERY_ZONE.AURA_ENABLED === false || !this.shader) return;

        const gl = this.scene.gl;
        const isGreenFeedback = active || deliveryFlash > 0;
        const baseRadius = this.radius + (DELIVERY_ZONE.AURA_RADIUS_OFFSET ?? 0.45);
        const maxHeight = isGreenFeedback
            ? (DELIVERY_ZONE.AURA_ACTIVE_HEIGHT ?? 8.8)
            : (DELIVERY_ZONE.AURA_HEIGHT ?? 7.2);
        const baseAlpha = isGreenFeedback
            ? (DELIVERY_ZONE.AURA_ACTIVE_ALPHA ?? 0.42)
            : (DELIVERY_ZONE.AURA_ALPHA ?? 0.22);

        const previousBlendState = gl.isEnabled(gl.BLEND);
        const previousDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);

        // Additive blending lets overlapping transparent shells accumulate into a soft glow.
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.depthMask(false);

        this.scene.setActiveShader(this.shader);

        this.drawShell({
            radius: baseRadius * (1.0 + deliveryFlash * 0.28),
            height: maxHeight * (1.0 + deliveryFlash * 0.28),
            alpha: baseAlpha * (1.0 + deliveryFlash * 0.85),
            shellIndex: 0.0,
            activeAmount: isGreenFeedback ? 1.0 : 0.0,
            deliveryFlash,
            elapsed
        });

        this.drawShell({
            radius: baseRadius * (1.12 + deliveryFlash * 0.34),
            height: maxHeight * 0.92 * (1.0 + deliveryFlash * 0.22),
            alpha: baseAlpha * 0.62 * (1.0 + deliveryFlash * 0.75),
            shellIndex: 1.0,
            activeAmount: isGreenFeedback ? 1.0 : 0.0,
            deliveryFlash,
            elapsed
        });

        this.drawShell({
            radius: baseRadius * (1.28 + deliveryFlash * 0.42),
            height: maxHeight * 0.78 * (1.0 + deliveryFlash * 0.16),
            alpha: baseAlpha * 0.35 * (1.0 + deliveryFlash * 0.65),
            shellIndex: 2.0,
            activeAmount: isGreenFeedback ? 1.0 : 0.0,
            deliveryFlash,
            elapsed
        });

        this.scene.setActiveShader(this.scene.defaultShader);
        gl.depthMask(previousDepthMask);
        if (!previousBlendState) gl.disable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }

    drawShell({ radius, height, alpha, shellIndex, activeAmount, deliveryFlash, elapsed }) {
        this.shader.setUniformsValues({
            uTime: elapsed,
            uActive: activeAmount,
            uFlash: deliveryFlash,
            uAlpha: alpha,
            uBandCount: DELIVERY_ZONE.AURA_SHADER_BAND_COUNT ?? 9.0,
            uSurgeSpeed: DELIVERY_ZONE.AURA_SHADER_SURGE_SPEED ?? 0.85,
            uHeightFadePower: DELIVERY_ZONE.AURA_SHADER_HEIGHT_FADE_POWER ?? 0.82,
            uShellIndex: shellIndex,
            uYellowColor: DELIVERY_ZONE.AURA_YELLOW_COLOR ?? [1.0, 0.70, 0.10],
            uGreenColor: DELIVERY_ZONE.AURA_GREEN_COLOR ?? [0.15, 1.0, 0.30]
        });

        this.scene.pushMatrix();
        this.scene.translate(0, DELIVERY_ZONE.AURA_BASE_Y ?? 0.04, 0);
        this.scene.scale(radius, height, radius);
        this.mesh.display();
        this.scene.popMatrix();
    }
}

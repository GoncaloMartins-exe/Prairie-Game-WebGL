import { CGFappearance, CGFshader, CGFtexture } from '../../lib/CGF.js';
import { MyHalfSphere } from '../../primitives/MyHalfSphere.js';

export class CloudLayer {
    constructor(scene) {
        this.scene = scene;
        this.mesh = new MyHalfSphere(scene, 64, 32, true);
        this.time = 0;

        this.appearance = new CGFappearance(scene);
        this.appearance.setAmbient(1.0, 1.0, 1.0, 1.0);
        this.appearance.setDiffuse(0.0, 0.0, 0.0, 1.0);
        this.appearance.setSpecular(0.0, 0.0, 0.0, 1.0);
        this.appearance.setEmission(1.0, 1.0, 1.0, 1.0);
        this.appearance.setShininess(1.0);

        this.cloudTexture = new CGFtexture(scene, 'assets/textures/clouds.png');
        this.appearance.setTexture(this.cloudTexture);
        this.appearance.setTextureWrap('REPEAT', 'REPEAT');

        this.shader = new CGFshader(
            scene.gl,
            'assets/shaders/cloud.vert?v=3',
            'assets/shaders/cloud.frag?v=3'
        );

        this.shader.setUniformsValues({
            uSampler: 0,
            uAlpha: 0.55,
            uTime: 0.0,
            uCloudSpeed: 0.01,
            uCloudScale: 4.0
        });
    }

    update(dt) {
        this.time += dt;
    }

    display() {
        const gl = this.scene.gl;

        this.scene.setActiveShader(this.shader);
        this.shader.setUniformsValues({
            uTime: this.time
        });

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        this.scene.pushMatrix();
        this.scene.scale(99, 59, 99);
        this.appearance.apply();
        this.mesh.display();
        this.scene.popMatrix();

        gl.disable(gl.BLEND);
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}
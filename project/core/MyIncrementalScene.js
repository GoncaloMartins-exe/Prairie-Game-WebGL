import { CGFscene, CGFcamera } from '../lib/CGF.js';
import { SkyDome } from '../world/sky/SkyDome.js';
import { CloudLayer } from '../world/sky/CloudLayer.js';

export class MyIncrementalScene extends CGFscene {
    constructor() {
        super();
        this.skyDome = null;
        this.cloudLayer = null;
    }

    init(application) {
        super.init(application);

        this.initCameras();
        this.initLights();

        this.gl.clearColor(0.55, 0.75, 0.95, 1.0);
        this.gl.clearDepth(100.0);
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.disable(this.gl.CULL_FACE);
        this.gl.depthFunc(this.gl.LEQUAL);

        this.enableTextures(true);

        this.skyDome = new SkyDome(this);
        this.cloudLayer = new CloudLayer(this);

        this.setUpdatePeriod(16);
        return true;
    }

    initCameras() {
        this.camera = new CGFcamera(
            0.4,
            0.1,
            500,
            [0, 5, 15],
            [0, 5, 0]
        );
    }

    initLights() {
        this.lights[0].setPosition(15, 20, 5, 1);
        this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.lights[0].setAmbient(0.5, 0.5, 0.5, 1.0);
        this.lights[0].enable();
        this.lights[0].update();
    }

    update(t) {
        const dt = this.lastTime === undefined ? 0 : (t - this.lastTime) / 1000.0;
        this.lastTime = t;

        this.skyDome.update(dt);
        this.cloudLayer.update(dt);
    }

    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();

        this.skyDome.display();
        this.cloudLayer.display();
    }
}
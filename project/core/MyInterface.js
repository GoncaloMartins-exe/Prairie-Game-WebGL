import { CGFinterface, dat } from '../lib/CGF.js';

export class MyInterface extends CGFinterface {
    constructor() {
        super();
        this.keys = {};
        this.initialized = false;
        this.datGui = null;
    }

    init(application) {
        if (this.initialized) return true;

        super.init(application);

        this.keys = {};
        this.datGui = this.gui && typeof this.gui.addFolder === 'function'
            ? this.gui
            : new dat.GUI({ width: 340 });

        const scene = this.scene ?? application.scene;
        if (!scene) {
            console.error('MyInterface: scene is undefined during initialization.');
            return true;
        }

        scene.gui = this;
        scene.inputInterface = this;
        scene.interface = this;

        let guiVisible = false;
        if (typeof scene.initGui === 'function') {
            guiVisible = scene.initGui(this.datGui) !== false;
        }

        if (!guiVisible && this.datGui?.domElement?.style) {
            this.datGui.domElement.style.display = 'none';
        }

        this.initialized = true;
        return true;
    }

    processKeyDown(event) {
        this.keys[event.code] = true;
        if (this.isGameplayKey(event.code)) event.preventDefault();
    }

    processKeyUp(event) {
        this.keys[event.code] = false;
        if (this.isGameplayKey(event.code)) event.preventDefault();
    }

    isKeyPressed(code) {
        return this.keys[code] === true;
    }

    isGameplayKey(code) {
        return [
            'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyP', 'KeyL', 'KeyR',
            'KeyC', 'KeyY', 'Enter', 'Space',
            'Digit0', 'Digit1', 'Digit2', 'Digit3'
        ].includes(code);
    }
}

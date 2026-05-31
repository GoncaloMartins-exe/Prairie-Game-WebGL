/**
 * Browser entry point for the WebCGF prairie survival scene.
 */
import { CGFapplication } from './lib/CGF.js';
import { MyInterface } from './core/MyInterface.js';
import { MyIncrementalScene } from './core/MyIncrementalScene.js';

function main() {
    const app = new CGFapplication(document.body);
    const scene = new MyIncrementalScene();
    const ui = new MyInterface();

    app.init();

    // setScene/setInterface own initialization order for scene and input handlers.
    app.setScene(scene);
    app.setInterface(ui);

    ui.setActiveCamera(scene.camera);
    app.run();
}

main();
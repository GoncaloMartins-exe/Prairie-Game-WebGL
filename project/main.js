import { CGFapplication } from './lib/CGF.js';
import { MyInterface } from './core/MyInterface.js';
import { MyIncrementalScene } from './core/MyIncrementalScene.js';

function main() {
    const app = new CGFapplication(document.body);
    const myInterface = new MyInterface();
    const myScene = new MyIncrementalScene();

    app.init();

    myScene.init(app);
    myInterface.init(app);

    app.setScene(myScene);
    app.setInterface(myInterface);
    myInterface.setActiveCamera(myScene.camera);

    app.run();
}

main();
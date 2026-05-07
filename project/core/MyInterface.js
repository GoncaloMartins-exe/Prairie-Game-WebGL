import { CGFinterface } from '../lib/CGF.js';

export class MyInterface extends CGFinterface {
    init(application) {
        super.init(application);
        return true;
    }
}
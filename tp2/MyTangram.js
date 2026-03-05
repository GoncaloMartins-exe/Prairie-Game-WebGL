import {CGFobject} from '../lib/CGF.js';
import {MyDiamond} from './MyDiamond.js';
import {MyTriangle} from './MyTriangle.js';

/**
 * MyTangram
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTangram extends CGFobject{
    constructor(scene) {
        super(scene);
        this.initBuffers();
        this.PinkTriangle = new MyTriangle (this.scene);
    }

    display(){
        this.scene.pushMatrix();
        this.scene.translate(1,1,0);
        this.PinkTriangle.display();
        this.scene.popMatrix();
    }
}


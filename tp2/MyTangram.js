import {CGFobject} from '../lib/CGF.js';
import {MyDiamond} from './MyDiamond.js';
import {MyTriangle} from './MyTriangle.js';
import { MyTriangleBig } from './MyTriangleBig.js';

/**
 * MyTangram
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTangram extends CGFobject{
    constructor(scene) {
        super(scene);
        this.PinkTriangle = new MyTriangle (this.scene);
        this.OrangeTriangle = new MyTriangleBig (this.scene);
    }

    display(){
        //Pink______________________________________
        this.scene.pushMatrix();

        this.scene.translate(1,1,0);
        this.scene.rotate(Math.PI * 3/2, 0, 0, 1);
        this.PinkTriangle.display();

        this.scene.popMatrix();

        //Orange____________________________________
        this.scene.pushMatrix();

        this.scene.translate(2 - Math.sqrt(2), 2 + Math.sqrt(2), 0);
        this.scene.rotate(Math.PI / 4 * 3, 0, 0, 1);
        this.OrangeTriangle.display();

        this.scene.popMatrix();

        //Blue______________________________________
        this.scene.pushMatrix();

        this.scene.translate(2 - Math.sqrt(2), 2 - Math.sqrt(2), 0);
        this.scene.rotate(Math.PI / 4*5, 0, 0, 1);
        this.OrangeTriangle.display();

        this.scene.popMatrix();

    }
}


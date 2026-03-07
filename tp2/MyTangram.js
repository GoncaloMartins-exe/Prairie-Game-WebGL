import {CGFobject} from '../lib/CGF.js';
import {MyDiamond} from './MyDiamond.js';
import {MyTriangle} from './MyTriangle.js';
import { MyTriangleBig } from './MyTriangleBig.js';
import { MyTriangleSmall } from './MyTriangleSmall.js';
import { MyParallelogram } from './MyParallelogram.js';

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
        this.RedTriangle = new MyTriangleSmall(this.scene);
        this.GreenDiamond = new MyDiamond(this.scene);
        this.YellowParallelogram = new MyParallelogram(this.scene);
        this.PurpleTriangle = new MyTriangleSmall(this.scene);
    }

    display(){
        // MATRIZ TRANSLATION (2,2,0)
        // var m = [
        //     1.0, 0.0, 0.0, 0.0,
        //     0.0, 1.0, 0.0, 0.0,
        //     0.0, 0.0, 1.0, 0.0,
        //     2.0, 2.0, 0.0, 1.0,
        // ];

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

        //Red_______________________________________
        this.scene.pushMatrix();

        this.scene.translate(-Math.sqrt(8) + 2, Math.sqrt(8) + 2, 0);
        this.scene.rotate(Math.PI / 4*2, 0, 0, 1);
        this.RedTriangle.display();

        this.scene.popMatrix();

        //Green______________________________________
        this.scene.pushMatrix();

        this.scene.translate(-Math.sqrt(8) + Math.sqrt(2), (2 - Math.sqrt(2)) - 1, 0);
        this.scene.rotate(0, 0, 0, 1);
        this.GreenDiamond.display();

        this.scene.popMatrix();

        //Yellow______________________________________
        this.scene.pushMatrix();

        this.scene.scale(-1, 1, 1);
        this.scene.translate(2*Math.sqrt(2)-2, -(Math.sqrt(8)-2 + Math.sqrt(2)), 0);
        this.scene.rotate((Math.PI / 4*3), 0, 0, 1);
        this.YellowParallelogram.display();

        this.scene.popMatrix();

        //Purple______________________________________
        this.scene.pushMatrix();

        this.scene.translate(Math.sqrt(8)-Math.sqrt(2)-(Math.sqrt(2)/2), -Math.sqrt(2)-(Math.sqrt(2)/2), 0);
        this.scene.rotate((Math.PI / 4)*5, 0, 0, 1);
        this.PurpleTriangle.display();

        this.scene.popMatrix();
    }
}


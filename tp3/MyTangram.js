import {CGFobject, CGFappearance} from '../lib/CGF.js';
import { MyDiamond } from '../tp2/MyDiamond.js';
import { MyTriangle } from '../tp2/MyTriangle.js';
import { MyTriangleBig } from '../tp2/MyTriangleBig.js';
import { MyTriangleSmall } from '../tp2/MyTriangleSmall.js';
import { MyParallelogram } from '../tp2/MyParallelogram.js';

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

        this.initMaterials();
    }

    initMaterials() {
        this.materialPink = new CGFappearance(this.scene);
        this.materialPink.setAmbient(1, 0.3, 0.9, 1.0);
        this.materialPink.setDiffuse(0, 0, 0, 1);
        this.materialPink.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialPink.setShininess(1.0);

        this.materialOrange = new CGFappearance(this.scene);
        this.materialOrange.setAmbient(1, 0.6, 0.1, 1.0);
        this.materialOrange.setDiffuse(0, 0, 0, 1);
        this.materialOrange.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialOrange.setShininess(1.0);

        this.materialBlue = new CGFappearance(this.scene);
        this.materialBlue.setAmbient(0, 0, 1, 1.0);
        this.materialBlue.setDiffuse(0, 0, 0, 1);
        this.materialBlue.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialBlue.setShininess(1.0);

        this.materialRed = new CGFappearance(this.scene);
        this.materialRed.setAmbient(1, 0, 0, 1.0);
        this.materialRed.setDiffuse(0, 0, 0, 1);
        this.materialRed.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialRed.setShininess(1.0);

        this.materialGreen = new CGFappearance(this.scene);
        this.materialGreen.setAmbient(0, 1, 0, 1.0);
        this.materialGreen.setDiffuse(0, 0, 0, 1);
        this.materialGreen.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialGreen.setShininess(1.0);

        this.materialYellow = new CGFappearance(this.scene);
        this.materialYellow.setAmbient(1, 1, 0.3, 1.0);
        this.materialYellow.setDiffuse(0, 0, 0, 1);
        this.materialYellow.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialYellow.setShininess(1.0);

        this.materialPurple = new CGFappearance(this.scene);
        this.materialPurple.setAmbient(0.6, 0, 1, 1.0);
        this.materialPurple.setDiffuse(0, 0, 0, 1);
        this.materialPurple.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialPurple.setShininess(1.0);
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
        this.materialPink.apply();
        this.scene.pushMatrix();

        this.scene.translate(1,1,0);
        this.scene.rotate(Math.PI * 3/2, 0, 0, 1);
        this.PinkTriangle.display();

        this.scene.popMatrix();

        //Orange____________________________________
        this.materialOrange.apply();
        this.scene.pushMatrix();

        this.scene.translate(2 - Math.sqrt(2), 2 + Math.sqrt(2), 0);
        this.scene.rotate(Math.PI / 4 * 3, 0, 0, 1);
        this.OrangeTriangle.display();

        this.scene.popMatrix();

        //Blue______________________________________
        this.materialBlue.apply();
        this.scene.pushMatrix();

        this.scene.translate(2 - Math.sqrt(2), 2 - Math.sqrt(2), 0);
        this.scene.rotate(Math.PI / 4*5, 0, 0, 1);
        this.OrangeTriangle.display();

        this.scene.popMatrix();

        //Red_______________________________________
        this.materialRed.apply();
        this.scene.pushMatrix();

        this.scene.translate(-Math.sqrt(8) + 2, Math.sqrt(8) + 2, 0);
        this.scene.rotate(Math.PI / 4*2, 0, 0, 1);
        this.RedTriangle.display();

        this.scene.popMatrix();

        //Green______________________________________
        this.scene.materials[4].apply();
        this.scene.pushMatrix();

        this.scene.translate(-Math.sqrt(8) + Math.sqrt(2), (2 - Math.sqrt(2)) - 1, 0);
        this.scene.rotate(0, 0, 0, 1);
        this.GreenDiamond.display();

        this.scene.popMatrix();

        //Yellow______________________________________
        this.materialYellow.apply();
        this.scene.pushMatrix();

        this.scene.scale(-1, 1, 1);
        this.scene.translate(2*Math.sqrt(2)-2, -(Math.sqrt(8)-2 + Math.sqrt(2)), 0);
        this.scene.rotate((Math.PI / 4*3), 0, 0, 1);
        this.YellowParallelogram.display();

        this.scene.popMatrix();

        //Purple______________________________________
        this.materialPurple.apply();
        this.scene.pushMatrix();

        this.scene.translate(Math.sqrt(8)-Math.sqrt(2)-(Math.sqrt(2)/2), -Math.sqrt(2)-(Math.sqrt(2)/2), 0);
        this.scene.rotate((Math.PI / 4)*5, 0, 0, 1);
        this.PurpleTriangle.display();

        this.scene.popMatrix();
    }
}


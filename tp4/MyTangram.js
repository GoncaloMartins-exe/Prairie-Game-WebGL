import {CGFobject, CGFappearance} from '../lib/CGF.js';
import { MyDiamond } from './MyDiamond.js';
import { MyTriangle } from './MyTriangle.js';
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
        this.BlueTriangle = new MyTriangleBig (this.scene);
        this.RedTriangle = new MyTriangleSmall(this.scene);
        this.GreenDiamond = new MyDiamond(this.scene);
        this.YellowParallelogram = new MyParallelogram(this.scene);
        this.PurpleTriangle = new MyTriangleSmall(this.scene);

        this.initMaterials();
    }

    initMaterials() {
        this.materialPink = new CGFappearance(this.scene);
        this.materialPink.setAmbient(1, 1, 1, 1.0);
        this.materialPink.setDiffuse(0, 0, 0, 1);
        this.materialPink.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialPink.setShininess(1.0);
        this.materialPink.loadTexture('images/tangram.png');
        this.materialPink.setTextureWrap('REPEAT', 'REPEAT');

        this.materialOrange = new CGFappearance(this.scene);
        this.materialOrange.setAmbient(1, 1, 1, 1.0);
        this.materialOrange.setDiffuse(0, 0, 0, 1);
        this.materialOrange.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialOrange.setShininess(1.0);
        this.materialOrange.loadTexture('images/tangram.png');
        this.materialOrange.setTextureWrap('REPEAT', 'REPEAT');

        this.materialBlue = new CGFappearance(this.scene);
        this.materialBlue.setAmbient(1, 1, 1, 1.0);
        this.materialBlue.setDiffuse(0, 0, 0, 1);
        this.materialBlue.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialBlue.setShininess(1.0);
        this.materialBlue.loadTexture('images/tangram.png');
        this.materialBlue.setTextureWrap('REPEAT', 'REPEAT');

        this.materialRed = new CGFappearance(this.scene);
        this.materialRed.setAmbient(1, 1, 1, 1.0);
        this.materialRed.setDiffuse(0, 0, 0, 1);
        this.materialRed.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialRed.setShininess(1.0);
        this.materialRed.loadTexture('images/tangram.png');
        this.materialRed.setTextureWrap('REPEAT', 'REPEAT');

        this.materialGreen = new CGFappearance(this.scene);
        this.materialGreen.setAmbient(1, 1, 1, 1.0);
        this.materialGreen.setDiffuse(0, 0, 0, 1);
        this.materialGreen.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialGreen.setShininess(1.0);
        this.materialGreen.loadTexture('images/tangram.png');
        this.materialGreen.setTextureWrap('REPEAT', 'REPEAT');

        this.materialYellow = new CGFappearance(this.scene);
        this.materialYellow.setAmbient(1, 1, 1, 1.0);
        this.materialYellow.setDiffuse(0, 0, 0, 1);
        this.materialYellow.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialYellow.setShininess(1.0);
        this.materialYellow.loadTexture('images/tangram.png');
        this.materialYellow.setTextureWrap('REPEAT', 'REPEAT');

        this.materialPurple = new CGFappearance(this.scene);
        this.materialPurple.setAmbient(1, 1, 1, 1.0);
        this.materialPurple.setDiffuse(0, 0, 0, 1);
        this.materialPurple.setSpecular(0.5, 0.5, 0.5, 1);
        this.materialPurple.setShininess(1.0);
        this.materialPurple.loadTexture('images/tangram.png');
        this.materialPurple.setTextureWrap('REPEAT', 'REPEAT');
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
        this.BlueTriangle.updateTexCoords([
            1, 0,
            0.5, 0.5,
            0, 0,
        ]);
        this.materialBlue.apply();
        this.scene.pushMatrix();

        this.scene.translate(2 - Math.sqrt(2), 2 - Math.sqrt(2), 0);
        this.scene.rotate(Math.PI / 4*5, 0, 0, 1);
        this.BlueTriangle.display();

        this.scene.popMatrix();

        //Red_______________________________________
        this.materialRed.apply();
        this.scene.pushMatrix();

        this.scene.translate(-Math.sqrt(8) + 2, Math.sqrt(8) + 2, 0);
        this.scene.rotate(Math.PI / 4*2, 0, 0, 1);
        this.RedTriangle.display();

        this.scene.popMatrix();

        //Green______________________________________
        this.materialGreen.apply();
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
        this.PurpleTriangle.updateTexCoords([
            0, 0,
            0.25, 0.25,
            0, 0.5,
        ]);
        this.materialPurple.apply();
        this.scene.pushMatrix();

        this.scene.translate(Math.sqrt(8)-Math.sqrt(2)-(Math.sqrt(2)/2), -Math.sqrt(2)-(Math.sqrt(2)/2), 0);
        this.scene.rotate((Math.PI / 4)*5, 0, 0, 1);
        this.PurpleTriangle.display();

        this.scene.popMatrix();
    }
}


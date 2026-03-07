import {CGFobject} from '../lib/CGF.js';
/**
 * MyDiamond
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCube extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            0.5, 0.5, 0.5, // 0
            0.5, -0.5, 0.5, // 1
            -0.5, 0.5, 0.5, // 2
            -0.5, -0.5, 0.5, // 3

            0.5, 0.5, -0.5, // 4
            0.5, -0.5, -0.5, // 5
            -0.5, 0.5, -0.5, // 6
            -0.5, -0.5, -0.5, // 7 
        ];

        //Counter-clockwise reference of vertices
        this.indices = [
            //Face XY Z=0.5
            3, 1, 2,
            1, 0, 2,

            //Face XY Z=-0.5
            5, 7, 4,
            7, 6, 4,

            //Face YZ X=0.5
            1, 5, 0,
            5, 4, 0,

            //Face YZ X=-0.5
            7, 3, 6,
            3, 2, 6,

            //Face XZ Y=0.5
            6, 2, 4,
            2, 0, 4,

            //Face XZ Y=-0.5
            7, 5, 3,
            5, 1, 3,
        ];

        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}


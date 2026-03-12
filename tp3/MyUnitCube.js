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
            // VERTICES PARA XY
            0.5, 0.5, 0.5, // 0
            0.5, -0.5, 0.5, // 1
            -0.5, 0.5, 0.5, // 2
            -0.5, -0.5, 0.5, // 3

            0.5, 0.5, -0.5, // 4
            0.5, -0.5, -0.5, // 5
            -0.5, 0.5, -0.5, // 6
            -0.5, -0.5, -0.5, // 7

            // VERTICES PARA YZ
            0.5, 0.5, 0.5, // 8
            0.5, -0.5, 0.5, // 9
            -0.5, 0.5, 0.5, // 10
            -0.5, -0.5, 0.5, // 11

            0.5, 0.5, -0.5, // 12
            0.5, -0.5, -0.5, // 13
            -0.5, 0.5, -0.5, // 14
            -0.5, -0.5, -0.5, // 15 

            // VERTICES PARA XZ
            0.5, 0.5, 0.5, // 16
            0.5, -0.5, 0.5, // 17
            -0.5, 0.5, 0.5, // 18
            -0.5, -0.5, 0.5, // 19

            0.5, 0.5, -0.5, // 20
            0.5, -0.5, -0.5, // 21
            -0.5, 0.5, -0.5, // 22
            -0.5, -0.5, -0.5, // 23 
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
            9, 13, 8,
            13, 12, 8,

            //Face YZ X=-0.5
            15, 11, 14,
            11, 10, 14,

            //Face XZ Y=0.5
            22, 18, 20,
            18, 16, 20,

            //Face XZ Y=-0.5
            23, 21, 19,
            21, 17, 19,
        ];

        this.normals = [
            0,0,1,
            0,0,1,
            0,0,1,
            0,0,1,

            0,0,-1,
            0,0,-1,
            0,0,-1,
            0,0,-1,

            1,0,0,
            1,0,0,
            -1,0,0,
            -1,0,0,

            1,0,0,
            1,0,0,
            -1,0,0,
            -1,0,0,

            0,1,0,
            0,-1,0,
            0,1,0,
            0,-1,0,

            0,1,0,
            0,-1,0,
            0,1,0,
            0,-1,0,

        ];
        // for(var i = 0; i<5; i++){
        //     this.normals.push(0,0,1);
        // }

        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}


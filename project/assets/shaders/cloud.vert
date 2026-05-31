/* Vertex shader for the rotating cloud dome layer. */
precision highp float;

attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

varying vec3 vLocalPosition;
varying vec2 vTexCoord;

void main() {
    vLocalPosition = aVertexPosition;
    vTexCoord = aTextureCoord;

    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
}
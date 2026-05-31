/* Vertex shader for the transparent delivery-zone aura. */
#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

varying vec2 vTextureCoord;
varying float vHeight;
varying float vAngle;
varying vec3 vNormal;

void main() {
    vTextureCoord = aTextureCoord;
    vHeight = clamp(aVertexPosition.y, 0.0, 1.0);
    vAngle = atan(aVertexPosition.z, aVertexPosition.x);
    vNormal = normalize((uNMatrix * vec4(aVertexNormal, 0.0)).xyz);

    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
}
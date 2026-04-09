#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

varying vec4 position;


void main() {
	vec4 vertex=vec4(aVertexPosition, 1.0);

	position =  uMVMatrix * vertex;

	gl_Position = uPMatrix * position;
}
attribute vec3 aVertexPosition;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

uniform float timeFactor;

uniform float normScale;

void main() {
	vec3 offsetPos = vec3(0.0,0.0,0.0);

	offsetPos = vec3(1.0,0.0,0.0) * normScale * sin(timeFactor*normScale);

	gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition+offsetPos, 1.0);
}


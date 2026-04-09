attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float timeFactor;

varying vec2 vTextureCoord;

uniform sampler2D uSampler2;

void main() {
    vTextureCoord = aTextureCoord;

    vec4 texColor = texture2D(uSampler2, vTextureCoord + vec2(0.0, timeFactor * 0.02));

    float height = texColor.r;
    height = height - 0.5;
    float wave = sin(timeFactor + height * 10.0);

    vec3 offset = aVertexNormal * height * 0.05 * wave;

    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition + offset, 1.0);
}
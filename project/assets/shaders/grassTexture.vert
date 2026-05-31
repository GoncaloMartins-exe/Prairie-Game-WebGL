/* Vertex shader for wind animation on grass and flower billboards. */
attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

uniform sampler2D uSampler2;
uniform sampler2D uSampler3;
uniform float terrainSize;
uniform float time; 

varying vec2 vTexCoord;
varying vec3 vWorldPos;

void main() {

    vTexCoord = aTextureCoord;
    vWorldPos = aVertexPosition;
    float windStrength = 2.0;
    float heightScale = 50.0;

    vec2 worldToUV = (vWorldPos.xz + terrainSize * 0.5) / terrainSize;

    vec2 windUV = worldToUV + vec2(time, time) * 0.02;
    float noise = texture2D(uSampler2, windUV).r;

    vec2 heightMapUV = worldToUV;
    float height = texture2D(uSampler3, heightMapUV).r;

    vec3 offset = vec3((noise - 0.4) * windStrength, 0.0, (noise - 0.4) * windStrength);

    float heightFactor = aVertexPosition.y; 
    offset *= heightFactor;

    offset.y = height * heightScale;

    vec3 displaced = aVertexPosition + offset;
    gl_Position = uPMatrix * uMVMatrix * vec4(displaced, 1.0);
}
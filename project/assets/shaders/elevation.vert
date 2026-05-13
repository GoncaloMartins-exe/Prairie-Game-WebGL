attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

// Heightmap texture
uniform sampler2D uSampler2;

// Controls
uniform float heightScale;
uniform float texelSize;

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {

    vTextureCoord = aTextureCoord;

    // Altura
    float height = texture2D(uSampler2, vTextureCoord).r;

    // Texeis vizinhos para calcular nova normal
    float heightL = texture2D(uSampler2, vTextureCoord + vec2(-texelSize, 0.0)).r;
    float heightR = texture2D(uSampler2, vTextureCoord + vec2(texelSize, 0.0)).r;
    float heightD = texture2D(uSampler2, vTextureCoord + vec2(0.0, -texelSize)).r;
    float heightU = texture2D(uSampler2, vTextureCoord + vec2(0.0, texelSize)).r;

    vec3 tangentX = vec3(2.0, (heightR - heightL) * heightScale, 0.0);
    vec3 tangentZ = vec3(0.0, (heightU - heightD) * heightScale, 2.0);

    // Alterar normal com base no height map
    vec3 terrainNormal = normalize(cross(tangentZ, tangentX));
    vNormal = terrainNormal;

    // Alterar altura com base no height map
    vec3 displacedPosition = aVertexPosition;
    displacedPosition.y += height * heightScale - 45.0;

    vPosition = displacedPosition;

    gl_Position = uPMatrix * uMVMatrix * vec4(displacedPosition, 1.0);
}
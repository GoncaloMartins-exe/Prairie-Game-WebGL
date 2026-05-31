/* Fragment shader for vegetation texture alpha and color output. */
#ifdef GL_ES
precision highp float;
#endif

uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform sampler2D uSampler4;
uniform float terrainSize;
uniform float time;

varying vec2 vTexCoord;
varying vec3 vWorldPos;

void main() {

    vec4 color = texture2D(uSampler, vTexCoord);

    vec2 worldToUV = (vWorldPos.xz + terrainSize * 0.5) / terrainSize;

    vec2 windUV = worldToUV + vec2(time, time) * 0.02;
    float wind = texture2D(uSampler2, windUV).r;
    vec4 pathMap = texture2D(uSampler4, worldToUV);

    if(color.a < 1.0) {discard;}
    if(pathMap.r > 0.0) {discard;}

    float windLight = wind + 0.3;
    color.rgb *= windLight;

    gl_FragColor = color;
}
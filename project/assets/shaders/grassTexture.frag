#ifdef GL_ES
precision highp float;
#endif

uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform float time;

varying vec2 vTexCoord;
varying vec3 vWorldPos;

void main() {

    vec4 color = texture2D(uSampler, vTexCoord);

    vec2 worldToUV = (vWorldPos.xz + 500.0) / 1000.0;

    vec2 windUV = worldToUV + vec2(sin(time), cos(time)) * 0.2;
    float wind = texture2D(uSampler2, windUV).r;

    if(color.a < 1.0) {discard;}
    
    color.g *= 0.8;
    color.rb *= 1.3;

    float windLight = wind * 1.5;
    color.rgb *= windLight;

    gl_FragColor = color;
}
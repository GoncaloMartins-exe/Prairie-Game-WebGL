precision mediump float;

uniform sampler2D uSampler;
uniform float uAlpha;
uniform float uTime;
uniform float uCloudSpeed;
uniform float uCloudScale;

varying vec2 vTexCoord;

void main() {
    vec2 uv = vTexCoord;

    uv *= uCloudScale;
    uv.x += uTime * uCloudSpeed;
    uv.y += 0.03 * sin(uv.x * 2.0 + uTime * 0.15);

    vec4 tex = texture2D(uSampler, uv);

    if (tex.a < 0.05) discard;

    gl_FragColor = vec4(tex.rgb, tex.a * uAlpha);
}
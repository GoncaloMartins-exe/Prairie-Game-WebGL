/* Fragment shader for the animated hay-bale arrow marker glow. */
#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vLocalPosition;

uniform float uTime;
uniform float uAlpha;
uniform float uGlowStrength;
uniform vec3 uCoreColor;
uniform vec3 uRimColor;

void main() {
    float y = clamp(vTextureCoord.y, 0.0, 1.0);
    float x = abs(vTextureCoord.x - 0.5) * 2.0;

    float pulse = 0.76 + 0.24 * sin(uTime * 4.2 + y * 8.0);
    float scan = smoothstep(0.34, 0.0, abs(fract(y * 2.4 - uTime * 0.65) - 0.5));
    float rim = smoothstep(0.20, 1.0, x);

    vec3 color = mix(uCoreColor, uRimColor, rim * 0.55);
    color += uRimColor * scan * 0.35 * uGlowStrength;
    color *= 1.0 + pulse * 0.42 * uGlowStrength;

    float alpha = uAlpha * (0.72 + pulse * 0.28 + scan * 0.22);
    gl_FragColor = vec4(color, alpha);
}

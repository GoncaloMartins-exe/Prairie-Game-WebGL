/* Fragment shader for the animated delivery-zone aura feedback. */
#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying float vHeight;
varying float vAngle;
varying vec3 vNormal;

uniform float uTime;
uniform float uActive;
uniform float uFlash;
uniform float uAlpha;
uniform float uBandCount;
uniform float uSurgeSpeed;
uniform float uHeightFadePower;
uniform float uShellIndex;

uniform vec3 uYellowColor;
uniform vec3 uGreenColor;

float softBand(float x, float center, float width) {
    float d = abs(x - center);
    return smoothstep(width, 0.0, d);
}

void main() {
    float h = clamp(vHeight, 0.0, 1.0);

    // Bottom fade prevents harsh contact with ground.
    float bottomFade = smoothstep(0.00, 0.10, h);

    // Top fade makes the aura disappear softly.
    float topFade = pow(1.0 - h, uHeightFadePower);

    // Multiple rising bands.
    float moving = fract(h * uBandCount - uTime * uSurgeSpeed - uShellIndex * 0.17);

    float bandA = softBand(moving, 0.18, 0.18);
    float bandB = softBand(moving, 0.50, 0.16);
    float bandC = softBand(moving, 0.82, 0.13);

    float bands = bandA * 0.85 + bandB * 0.65 + bandC * 0.45;

    // Vertical shimmer/noise, cheap but useful.
    float angularNoise =
        sin(vAngle * 14.0 + uTime * 2.1 + uShellIndex * 1.8) * 0.5 + 0.5;

    float fineNoise =
        sin(vAngle * 37.0 - uTime * 4.5 + h * 12.0) * 0.5 + 0.5;

    float shimmer = mix(0.78, 1.22, angularNoise) * mix(0.86, 1.16, fineNoise);

    // Soft permanent glow so it is not only bands.
    float baseGlow = 0.18 + 0.20 * sin(h * 3.14159);

    // Delivery burst expands brightness temporarily.
    float flashGlow = uFlash * (0.55 + 0.45 * sin(h * 3.14159));

    float alpha =
        uAlpha *
        bottomFade *
        topFade *
        shimmer *
        (baseGlow + bands * 1.55 + flashGlow);

    // Outer shells should be softer.
    alpha *= mix(1.0, 0.62, clamp(uShellIndex / 2.0, 0.0, 1.0));

    // Active and delivery flash make the aura green.
    float greenMix = clamp(max(uActive, uFlash), 0.0, 1.0);
    vec3 color = mix(uYellowColor, uGreenColor, greenMix);

    // Flash is brighter and greener.
    color += uFlash * vec3(0.05, 0.42, 0.10);

    // Extra warm core when inactive.
    color += (1.0 - greenMix) * vec3(0.18, 0.08, 0.00) * bands;

    if (alpha < 0.015) discard;

    gl_FragColor = vec4(color, alpha);
}
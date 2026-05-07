precision mediump float;

uniform sampler2D uSampler;
uniform float uTime;
uniform float uAlpha;

varying vec3 vLocalPosition;

vec2 rotateUV(vec2 uv, float angle) {
    float c = cos(angle);
    float s = sin(angle);

    uv -= 0.5;
    uv = mat2(c, -s, s, c) * uv;
    uv += 0.5;

    return uv;
}

void main() {
    float h = clamp(vLocalPosition.y, 0.0, 1.0);

    float heightMask = smoothstep(0.42, 0.75, h);
    float horizonFade = smoothstep(0.35, 0.72, h);

    float radial = length(vLocalPosition.xz);
    float poleFade = smoothstep(0.03, 0.18, radial);

    vec2 baseUV = vLocalPosition.xz * 0.5 + 0.5;

    // Smaller and slower cloud layers.
    vec2 uv1 = baseUV * 2.35;
    uv1.x += uTime * 0.0012;
    uv1.y += uTime * 0.00020;

    vec2 uv2 = baseUV * 3.60;
    uv2 = rotateUV(uv2, 0.28);
    uv2.x -= uTime * 0.00065;
    uv2.y += uTime * 0.00030;

    vec2 uv3 = baseUV * 5.40;
    uv3 = rotateUV(uv3, -0.18);
    uv3.x += uTime * 0.00030;
    uv3.y -= uTime * 0.00020;

    float a1 = texture2D(uSampler, uv1).a;
    float a2 = texture2D(uSampler, uv2).a;
    float a3 = texture2D(uSampler, uv3).a;

    float density = a1 * 0.90 + a2 * 0.12 + a3 * 0.04;

    float alpha = smoothstep(0.10, 0.50, density);
    alpha = pow(alpha, 0.82);

    alpha *= heightMask;
    alpha *= horizonFade;
    alpha *= poleFade;
    alpha *= uAlpha;

    if (alpha < 0.012) discard;

    // Softer cloud color, less pure white.
    vec3 shadowColor = vec3(0.70, 0.78, 0.86);
    vec3 midColor    = vec3(0.82, 0.88, 0.94);
    vec3 lightColor  = vec3(0.90, 0.94, 0.98);

    float shade = smoothstep(0.15, 0.85, density);

    vec3 cloudColor = mix(shadowColor, midColor, shade);
    cloudColor = mix(cloudColor, lightColor, shade * 0.45);

    gl_FragColor = vec4(cloudColor, alpha);
}
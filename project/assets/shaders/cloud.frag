/* Fragment shader for the low, drifting cloud band. */
precision mediump float;

uniform sampler2D uSampler;
uniform float uTime;
uniform float uAlpha;

varying vec3 vLocalPosition;
varying vec2 vTexCoord;

void main() {
    float h = clamp(vLocalPosition.y, 0.0, 1.0);

    // Extra low cloud band, close to horizon.
    float heightMask = smoothstep(0.00, 0.28, h);
    float horizonFade = smoothstep(0.00, 0.24, h);

    // Avoid sampling artifacts exactly at the top pole.
    float radial = length(vLocalPosition.xz);
    float poleFade = smoothstep(0.04, 0.18, radial);

    // Use the sphere's real horizontal UVs.
    // x wraps around the full dome, y goes from top to horizon.
    vec2 baseUV = vTexCoord;

    // Flip vertical mapping so the cloud texture sits naturally near the horizon.
    baseUV.y = 1.0 - baseUV.y;

    // Slow horizontal drift around the whole dome.
    vec2 uv1 = baseUV;
    uv1.x += uTime * 0.0010;

    vec2 uv2 = baseUV * vec2(1.7, 1.15);
    uv2.x -= uTime * 0.00045;

    vec2 uv3 = baseUV * vec2(2.4, 1.25);
    uv3.x += uTime * 0.00025;

    float a1 = texture2D(uSampler, uv1).a;
    float a2 = texture2D(uSampler, uv2).a;
    float a3 = texture2D(uSampler, uv3).a;

    float density = a1 * 0.95 + a2 * 0.18 + a3 * 0.08;

    float alpha = smoothstep(0.08, 0.45, density);
    alpha = pow(alpha, 0.85);

    alpha *= heightMask;
    alpha *= horizonFade;
    alpha *= poleFade;
    alpha *= uAlpha;

    if (alpha < 0.012) discard;

    vec3 shadowColor = vec3(0.70, 0.78, 0.86);
    vec3 midColor    = vec3(0.82, 0.88, 0.94);
    vec3 lightColor  = vec3(0.92, 0.95, 0.98);

    float shade = smoothstep(0.15, 0.85, density);

    vec3 cloudColor = mix(shadowColor, midColor, shade);
    cloudColor = mix(cloudColor, lightColor, shade * 0.45);

    gl_FragColor = vec4(cloudColor, alpha);
}
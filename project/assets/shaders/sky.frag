/* Fragment shader for the sky dome gradient. */
precision mediump float;

varying vec3 vLocalPosition;

void main() {
    float h = clamp(vLocalPosition.y, 0.0, 1.0);

    vec3 zenithColor  = vec3(0.22, 0.48, 0.86);
    vec3 upperColor   = vec3(0.42, 0.68, 0.93);
    vec3 horizonColor = vec3(0.70, 0.84, 0.94);

    vec3 color = mix(horizonColor, upperColor, smoothstep(0.0, 0.55, h));
    color = mix(color, zenithColor, smoothstep(0.45, 1.0, h));

    // Very subtle atmospheric variation so the sky is not perfectly flat.
    float variation =
        0.012 * sin(vLocalPosition.x * 4.0 + vLocalPosition.z * 2.0) +
        0.008 * sin(vLocalPosition.z * 5.5);

    color += variation;

    gl_FragColor = vec4(color, 1.0);
}
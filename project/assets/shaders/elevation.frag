/* Fragment shader for terrain texture and path-map blending. */
#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

uniform sampler2D groundTexture;
uniform sampler2D pathMap;
uniform float terrainRepeat;
uniform float terrainSize;

void main() {

    vec2 tiledUV = (vPosition.xz + terrainSize * 0.5) / terrainSize;
    vec4 texColor = texture2D(groundTexture, tiledUV * terrainRepeat);
    vec4 pathMapTexture = texture2D(pathMap, tiledUV);

    if (pathMapTexture.r > 0.5) {
        texColor.r *= 0.9;
        texColor.g *= 0.5;
        texColor.b *= 0.5; 
    }

    // Luz
    vec3 lightPos = vec3(80.0, 400.0, 60.0);
    vec3 lightDir = normalize(lightPos - vPosition);
    vec3 normal = normalize(vNormal);

    // Componentes
	vec3 viewDir = normalize(-vPosition);
    vec3 reflectDir = reflect(-lightDir, normal);

    float ambient = 0.25;
    float diffuse = max(dot(normal, lightDir), 0.0);
    float specular = pow(max(dot(viewDir, reflectDir), 0.0), 32.0);

    float lighting = ambient + diffuse + specular * 0.3;

    gl_FragColor = vec4(texColor.rgb * lighting, texColor.a);
}
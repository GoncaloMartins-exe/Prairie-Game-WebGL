#ifdef GL_ES
precision highp float;
#endif

uniform sampler2D uSampler;

varying vec2 vTexCoord;

void main() {

    vec4 color = texture2D(uSampler, vTexCoord);

    if(color.a < 1.0) {discard;}
    
    color.g = color.g * 0.8;
    color.rb = color.rb * vec2(1.3, 1.3);

    gl_FragColor = color;
}
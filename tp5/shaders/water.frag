#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uSampler;
uniform sampler2D uSampler2;

uniform float timeFactor;

void main() {
	vec4 color = texture2D(uSampler, vTextureCoord);
	vec4 colorOffset = texture2D(uSampler2, vTextureCoord + vec2(0.0, timeFactor * 0.02));

	color.r = color.r + colorOffset.r/2.0;
	color.g = color.g + colorOffset.g/2.0;
	color.b = color.b + colorOffset.b/2.0;

	gl_FragColor = color;
}
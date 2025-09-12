uniform float time;
varying vec3 vColor;

void main() {
    float r = 0.0, delta = 0.0, alpha = 1.0;
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    r = dot(cxy, cxy);
    
    if (r > 1.0) {
        discard;
    }
    
    // Create glowing effect
    alpha = 1.0 - smoothstep(0.0, 1.0, r);
    
    // Add pulsing effect
    float pulse = sin(time * 3.0) * 0.3 + 0.7;
    alpha *= pulse;
    
    // Enhanced color mixing
    vec3 finalColor = vColor * (1.0 + alpha * 0.5);
    
    gl_FragColor = vec4(finalColor, alpha);
}
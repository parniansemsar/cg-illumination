#version 300 es
precision mediump float;

// Input
in vec2 model_uv;
in vec3 diffuse_illum;
in vec3 specular_illum;

// Uniforms
// material
uniform vec3 mat_color;
uniform vec3 mat_specular;
uniform sampler2D mat_texture;
// light from environment
uniform vec3 ambient; // Ia

// Output
out vec4 FragColor;

void main() {
    // Parnian: material color = object color * texture color (sampled per fragment)
    vec3 model_color = mat_color * texture(mat_texture, model_uv).rgb;
    
    // Parnian: I = Ia*Ka + Ip*Kd*(N.L) + Ip*Ks(R.V)^n
    // (diffuse_illum and specular_illum were calculated in the vertex shader)
    vec3 color = (ambient * model_color) + (diffuse_illum * model_color) + (specular_illum * mat_specular);
    
    // Color
    FragColor = vec4(color, 1.0);
}

#version 300 es
precision highp float;

// Attributes
in vec3 position;
in vec3 normal;
in vec2 uv;

// Uniforms
// projection 3D to 2D
uniform mat4 world;
uniform mat4 view;
uniform mat4 projection;
// material
uniform vec2 texture_scale;
uniform float mat_shininess;
// camera
uniform vec3 camera_position;
// lights
uniform int num_lights;
uniform vec3 light_positions[8];
uniform vec3 light_colors[8]; // Ip

// Output
out vec2 model_uv;
out vec3 diffuse_illum;
out vec3 specular_illum;

void main() {
    // Parnian: Gouraud shading - illumination is calculated per vertex

    // Vertex position and normal in world space
    vec3 world_position = (world * vec4(position, 1.0)).xyz;
    vec3 N = normalize(transpose(inverse(mat3(world))) * normal);
    // V: direction from vertex to camera
    vec3 V = normalize(camera_position - world_position);


    // Pass diffuse and specular illumination onto the fragment shader
    diffuse_illum = vec3(0.0, 0.0, 0.0);
    specular_illum = vec3(0.0, 0.0, 0.0);

    // Parnian: add up the light from each point light (max 8)
    for (int i = 0; i < num_lights; i++) {
        // L: direction from vertex to light
        vec3 L = normalize(light_positions[i] - world_position);
        // R: L reflected about the normal
        vec3 R = normalize(reflect(-L, N));

        // diffure: Ip * (N . L)
        diffuse_illum += light_colors[i] * max(dot(N, L), 0.0);
        // specular: Ip * (R . V)^n
        specular_illum += light_colors[i] * pow(max(dot(R, V), 0.0), mat_shininess);
    }

    // Parnian: pass vertex texcoord onto the fragment shader
    model_uv = uv * texture_scale;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * world * vec4(position, 1.0);
}

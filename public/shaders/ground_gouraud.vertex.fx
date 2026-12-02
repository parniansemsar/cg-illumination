#version 300 es
precision highp float;

// Attributes
in vec3 position;
in vec2 uv;

// Uniforms
// projection 3D to 2D
uniform mat4 world;
uniform mat4 view;
uniform mat4 projection;
// height displacement
uniform vec2 ground_size;
uniform float height_scalar;
uniform sampler2D heightmap;
// material
uniform float mat_shininess;
uniform vec2 texture_scale;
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
    // Get initial position of vertex (prior to height displacement)
    vec4 world_pos = world * vec4(position, 1.0);

    // Parnian: height displacement
    // gray value in heightmap: black (0.0) -> down "scale",50% gray -> no change, white (1,0) -> up "scale"
    float ground_y = world_pos.y;
    float gray = texture(heightmap, uv).r;
    world_pos.y = ground_y + 2.0 * height_scalar * (gray - 0.5);

    // Parnian: normal from 2 nearby points (neighbor 1: slinghtly right, neighbor 2: slightly above)
    vec2 offset = vec2(0.01, 0.01);
    float gray1 = texture(heightmap, uv + vec2(offset.x, 0.0)).r;
    float gray2 = texture(heightmap, uv + vec2(0.0, offset.y)).r;
    vec3 neighbor1 = vec3(world_pos.x + offset.x * ground_size.x, 
                          ground_y + 2.0 * height_scalar * (gray1 - 0.5),
                          world_pos.z);
    vec3 neighbor2 = vec3(world_pos.x,
                          ground_y + 2.0 * height_scalar * (gray2 - 0.5),
                          world_pos.z + offset.y * ground_size.y);
    vec3 tangent = neighbor1 - world_pos.xyz;
    vec3 bitangent = neighbor2 - world_pos.xyz;
    vec3 N = normalize(cross(bitangent, tangent)); // points up (+y) for flat ground

    // Parnian: Gouraud shading - illumination per vertex (same as illum_gouraud)
    vec3 V = normalize(camera_position - world_pos.xyz);

    // Pass diffuse and specular illumination onto the fragment shader
    diffuse_illum = vec3(0.0, 0.0, 0.0);
    specular_illum = vec3(0.0, 0.0, 0.0);
    for (int i = 0; i < num_lights; i++) {
        vec3 L = normalize(light_positions[i] - world_pos.xyz);
        vec3 R = normalize(reflect(-L, N));
        diffuse_illum += light_colors[i] * max(dot(N, L), 0.0);
        specular_illum += light_colors[i] * pow(max(dot(R, V), 0.0), mat_shininess);
    }

    // Pass vertex texcoord onto the fragment shader
    model_uv = uv * texture_scale;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * world_pos;
}

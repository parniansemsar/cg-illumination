
// Nikhil:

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
uniform vec2 texture_scale;

// Output
out vec3 model_position;
out vec3 model_normal;
out vec2 model_uv;

void main() {
    // Get initial position of vertex (prior to height displacement)
    vec4 world_pos = world * vec4(position, 1.0);

    float base_y = world_pos.y;
    float gray = texture(heightmap, uv).r;

    world_pos.y = base_y + 2.0 * height_scalar * (gray - 0.5);

    vec2 offset = vec2(0.01, 0.01);
    float gray_right = texture(heightmap, uv + vec2(offset.x, 0.0)).r;
    float gray_above = texture(heightmap, uv + vec2(0.0, offset.y)).r;

    vec3 neighbor_right = vec3( world_pos.x + offset.x * ground_size.x, base_y + 2.0 * height_scalar * (gray_right - 0.5), world_pos.z);
    vec3 neighbor_above = vec3(world_pos.x, base_y + 2.0 * height_scalar * (gray_above - 0.5), world_pos.z + offset.y * ground_size.y);

    vec3 tangent = neighbor_right - world_pos.xyz;
    vec3 bitangent = neighbor_above - world_pos.xyz;

    // Pass vertex position onto the fragment shader
    model_position = world_pos.xyz;
    // Pass vertex normal onto the fragment shader
    model_normal = normalize(cross(bitangent, tangent));
    // Pass vertex texcoord onto the fragment shader
    model_uv = uv * texture_scale;;

    // Transform and project vertex from 3D world-space to 2D screen-space
    gl_Position = projection * view * world_pos;
}

import { Scene } from '@babylonjs/core/scene';
import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector2, Vector3 } from '@babylonjs/core/Maths/math.vector';

import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder';
// import { textureSizeIsObject } from '@babylonjs/core';

const BASE_URL = import.meta.env.BASE_URL || '/';

class Renderer {
    constructor(canvas, engine, material_callback, ground_mesh_callback) {
        this.canvas = canvas;
        this.engine = engine;
        this.scenes = [
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.1, 0.1, 0.1, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.2, 0.2, 0.2),
                lights: [],
                models: []
            },

            // Parnian: scene 1 - binary star system
            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.0, 0.0, 0.0, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.15, 0.15, 0.15),
                lights: [],
                models: []
            }

            // Nikhil: add scene 2 and scene 3 here (same format as scene 0 above)

        ];
        this.active_scene = 0;
        this.active_light = 0;
        this.shading_alg = 'gouraud';

        this.scenes.forEach((scene, idx) => {
            scene.materials = material_callback(scene.scene);
            scene.ground_mesh = ground_mesh_callback(scene.scene, scene.ground_subdivisions);
            this['createScene'+ idx](idx);
        });
    }

    createScene0(scene_idx) {
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        // Set scene-wide / environment values
        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        // Create camera
        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 1.8, 10.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 1.8, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // Create point light sources
        let light0 = new PointLight('light0', new Vector3(1.0, 1.0, 5.0), scene);
        light0.diffuse = new Color3(1.0, 1.0, 1.0);
        light0.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light0);

        let light1 = new PointLight('light1', new Vector3(0.0, 3.0, 0.0), scene);
        light1.diffuse = new Color3(1.0, 1.0, 1.0);
        light1.specular = new Color3(1.0, 1.0, 1.0);
        current_scene.lights.push(light1);

        // Create ground mesh
        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(0.10, 0.65, 0.15),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];
        
        // Create other models
        let sphere = CreateSphere('sphere', {segments: 32}, scene);
        sphere.position = new Vector3(1.0, 0.5, 3.0);
        sphere.metadata = {
            mat_color: new Color3(0.10, 0.35, 0.88),
            mat_texture: white_texture,
            mat_specular: new Color3(0.8, 0.8, 0.8),
            mat_shininess: 16,
            texture_scale: new Vector2(1.0, 1.0)
        }
        sphere.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sphere);

        let box = CreateBox('box', {width: 2, height: 1, depth: 1}, scene);
        box.position = new Vector3(-1.0, 0.5, 2.0);
        box.metadata = {
            mat_color: new Color3(0.75, 0.15, 0.05),
            mat_texture: white_texture,
            mat_specular: new Color3(0.4, 0.4, 0.4),
            mat_shininess: 4,
            texture_scale: new Vector2(1.0, 1.0)
        }
        box.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(box);

        // Parnian: custom model (crystal)
        let crystal = createCustomModel('crystal', scene);
        crystal.position = new Vector3(-3.0, 1.5, 1.0);
        crystal.scaling = new Vector3(0.6, 1.2, 0.6);
        crystal.metadata = {
            mat_color: new Color3(0.60, 0.20, 0.85),
            mat_texture: white_texture,
            mat_specular: new Color3(0.9, 0.9, 0.9),
            mat_shininess: 32, 
            texture_scale: new Vector2(1.0, 1.0)
        }
        crystal.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(crystal);

        // scaling (0.6, 1.2, 0.6), taller that it is wide - non-uniform scaling.


        // Animation function - called before each frame gets rendered
        scene.onBeforeRenderObservable.add(() => {
            // update models and lights here (if needed)
            // ...

            // update uniforms in shader programs
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
    }

    updateShaderUniforms(scene_idx, shader) {
        let current_scene = this.scenes[scene_idx];
        shader.setVector3('camera_position', current_scene.camera.position);
        shader.setColor3('ambient', current_scene.scene.ambientColor);
        shader.setInt('num_lights', current_scene.lights.length);
        let light_positions = [];
        let light_colors = [];
        current_scene.lights.forEach((light) => {
            light_positions.push(light.position.x, light.position.y, light.position.z);
            light_colors.push(light.diffuse);
        });
        shader.setArray3('light_positions', light_positions);
        shader.setColor3Array('light_colors', light_colors);
    }
    
    // Parnian: scene 1 - binary star system seen from an icy moon
    createScene1(scene_idx) {
        let current_scene = this.scenes[scene_idx];
        let scene = current_scene.scene;
        let materials = current_scene.materials;
        let ground_mesh = current_scene.ground_mesh;

        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        current_scene.camera = new UniversalCamera('camera', new Vector3(0.0, 2.0, 12.0), scene);
        current_scene.camera.setTarget(new Vector3(0.0, 3.0, 0.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 100.0;

        // light 0: dim fill light from the front (so the stars are not black)
        let light0 = new PointLight('light0', new Vector3(0.0, 4.0, 8.0), scene);
        light0.diffuse = new Color3(0.6, 0.6, 0.6);
        light0.specular = new Color3(0.6, 0.6, 0.6);
        current_scene.lights.push(light0);

        // light 1: inside the big blue-white star
        let light1 = new PointLight('light1', new Vector3(-1.2, 4.0, 0.0), scene);
        light1.diffuse = new Color3(0.75, 0.85, 1.0);
        light1.specular = new Color3(0.75, 0.85, 1.0);
        current_scene.lights.push(light1);

        // light 2: inside the small orange star
        let light2 = new PointLight('light2', new Vector3(2.8, 4.0, 0.0), scene);
        light2.diffuse = new Color3(1.0, 0.55, 0.2);
        light2.specular = new Color3(1.0, 0.55, 0.2);
        current_scene.lights.push(light2);

        let white_texture = RawTexture.CreateRGBTexture(new Uint8Array([255, 255, 255]), 1, 1, scene);

        // star field texture: black image with random white dots
        let size = 512;
        let pixels = new Uint8Array(size * size * 3);
        for (let i = 0; i < size * size; i++) {
            if (Math.random() < 0.004) {
                let brightness = 100 + Math.random() * 155;
                pixels[i * 3] = brightness;
                pixels[i * 3 + 1] = brightness;
                pixels[i * 3 + 2] = brightness;
            }
        }
        let star_texture = RawTexture.CreateRGBTexture(pixels, size, size, scene, false, false, Texture.NEAREST_SAMPLINGMODE);

        // big plane far behind everything with the star field on it
        let sky = CreatePlane('sky', {width: 120, height: 70}, scene);
        sky.position = new Vector3(0.0, 10.0, -40.0);
        sky.metadata = {
            mat_color: new Color3(1.0, 1.0, 1.0),
            mat_texture: star_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0)
        }
        sky.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(sky);

        // ground: gray rocky moon
        let ground_heightmap = new Texture(BASE_URL + 'heightmaps/default.png', scene);
        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        ground_mesh.metadata = {
            mat_color: new Color3(0.35, 0.35, 0.38),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: ground_heightmap
        }
        ground_mesh.material = materials['ground_' + this.shading_alg];

        // big hot star: blue-white
        let star1 = CreateSphere('star1', {segments: 32, diameter: 2.4}, scene);
        star1.position = new Vector3(-1.2, 4.0, 0.0);
        star1.metadata = {
            mat_color: new Color3(0.75, 0.85, 1.0),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0)
        }
        star1.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(star1);

        // small cool star: orange
        let star2 = CreateSphere('star2', {segments: 32, diameter: 1.3}, scene);
        star2.position = new Vector3(2.8, 4.0, 0.0);
        star2.metadata = {
            mat_color: new Color3(1.0, 0.55, 0.2),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0)
        }
        star2.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(star2);

        // distant galaxies: flattened, titled spheres [x, y, z, tilt]
        let galaxy_spots = [[-13.0, 11.0, -20.0, 0.5], [12.0, 8.0, -25.0, -0.4]];
        galaxy_spots.forEach((spot, i) => {
            let galaxy = CreateSphere('galaxy' + i, {segments: 32, diameter: 4.0}, scene);
            galaxy.position = new Vector3(spot[0], spot[1], spot[2]);
            galaxy.scaling = new Vector3(1.0, 0.08, 1.0);
            galaxy.rotation = new Vector3(0.9, 0.0, spot[3]);
            galaxy.metadata = {
                mat_color: new Color3(0.45, 0.40, 0.65),
                mat_texture: white_texture,
                mat_specular: new Color3(0.0, 0.0, 0.0),
                mat_shininess: 1,
                texture_scale: new Vector2(1.0, 1.0)
            }
            galaxy.material = materials['illum_' + this.shading_alg];
            current_scene.models.push(galaxy);

            // bright core in the middle of the galaxy
            let core = CreateSphere('core' + i, {segments: 16, diameter: 0.8}, scene);
            core.position = galaxy.position;
            core.scaling = new Vector3(1.0, 0.7, 1.0);
            core.rotation = galaxy.rotation;
            core.metadata = {
                mat_color: new Color3(1.0, 0.95, 0.8),
                mat_texture: white_texture,
                mat_specular: new Color3(0.0, 0.0, 0.0),
                mat_shininess: 1,
                texture_scale: new Vector2(1.0, 1.0)
            }
            core.material = materials['illum_' + this.shading_alg];
            current_scene.models.push(core);
        });

        // ice crystals on the ground (custom model): [x, z, height]
        let crystal_spots = [[-4.0, 4.0, 1.0], [-3.2, 5.0, 0.6], [3.5, 3.0, 1.2], [4.3, 4.2, 0.7], [0.5, 6.0, 0.5]];
        crystal_spots.forEach((spot, i) => {
            let crystal = createCustomModel('crystal' + i, scene);
            crystal.position = new Vector3(spot[0], spot[2], spot[1]);
            crystal.scaling = new Vector3(0.4, spot[2], 0.4);
            crystal.metadata = {
                mat_color: new Color3(0.55, 0.75, 0.90),
                mat_texture: white_texture,
                mat_specular: new Color3(1.0, 1.0, 1.0),
                mat_shininess: 64,
                texture_scale: new Vector2(1.0, 1.0)
            }
            crystal.material = materials['illum_' + this.shading_alg];
            current_scene.models.push(crystal);
        });

        // orbit: both stars go around the center of mass 
        // the small star is lighter, so its orbit is bigger
        let center = new Vector3(0.0, 4.0, 0.0);
        let r1 = 1.2;       // big star's orbit radius
        let r2 = 2.8;       // small star's orbit radius
        let speed = 0.6;    // radians per second
        let start_time = performance.now();

        scene.onBeforeRenderObservable.add(() => {
            // animate the binary orbit (absolute time)
            let t = (performance.now() - start_time) / 1000.0;
            let angle = speed * t;
            let dir = new Vector3(Math.cos(angle), 0.0, Math.sin(angle));

            star1.position = center.subtract(dir.scale(r1));
            star2.position = center.add(dir.scale(r2));

            // the lights stay inside the stars
            light1.position = star1.position;
            light2.position = star2.position;

            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });

    }


    // Nikhil: createScene2(scene_idx) and createScene3(scene_idx)


    getActiveScene() {
        return this.scenes[this.active_scene].scene;
    }
    
    setActiveScene(idx) {
        this.active_scene = idx;
    }

    setShadingAlgorithm(algorithm) {
        this.shading_alg = algorithm;

        this.scenes.forEach((scene) => {
            let materials = scene.materials;
            let ground_mesh = scene.ground_mesh;

            ground_mesh.material = materials['ground_' + this.shading_alg];
            scene.models.forEach((model) => {
                model.material = materials['illum_' + this.shading_alg];
            });
        });
    }

    setHeightScale(scale) {
        this.scenes.forEach((scene) => {
            let ground_mesh = scene.ground_mesh;
            ground_mesh.metadata.height_scalar = scale;
        });
    }

    // Nikhil: move the selected light with the keyboard (A/D: x, F/R: y, W/S: z)
    setActiveLight(idx) {
        console.log(idx);
        this.active_light = idx;
    }
}

// Parnian: custom model - a "crystal" (8-sided: top pyramid + middle band + bottom pyramid)
// 8 + 16 + 8 = 32 triangles
// each triangle gets its own 3 vertices, so every face has its own flat normal
function createCustomModel(name, scene) {
    let sides = 8;
    let top = [0.0, 1.0, 0.0];      // tip of top pyramid
    let bottom = [0.0, -1.0, 0.0];  // tip of bottom pyramid
    let upper_ring = [];            // ring of points at y = 0.4
    let lower_ring = [];            // ring of points at y = -0.4
    for (let i = 0; i < sides; i++) {
        let angle = (2.0 * Math.PI * i) / sides;
        upper_ring.push([0.6 * Math.cos(angle), 0.4, 0.6 * Math.sin(angle)]);
        lower_ring.push([0.6 * Math.cos(angle), -0.4, 0.6 * Math.sin(angle)]);
    }

    // list of triangles (3 points each)
    let triangles = [];
    for (let i = 0; i < sides; i++) {
        let next = (i + 1) % sides;
        triangles.push([top, upper_ring[i], upper_ring[next]]);
        triangles.push([upper_ring[i], lower_ring[i], lower_ring[next]]);
        triangles.push([upper_ring[i], lower_ring[next], upper_ring[next]]);
        triangles.push([bottom, lower_ring[next], lower_ring[i]]);
    }

    let vertex_positions = [];
    let vertex_normals = [];
    let vertex_texcoords = [];
    let triangle_indices = [];
    let uvs = [[0.0, 0.0], [1.0, 0.0], [0.5, 1.0]];
    triangles.forEach((tri, t) => {
        // flat normal = cross product of 2 edges. flipped if it points into the model
        let a = new Vector3(...tri[0]);
        let b = new Vector3(...tri[1]);
        let c = new Vector3(...tri[2]);
        let normal = Vector3.Cross(b.subtract(a), c.subtract(a)).normalize();
        let center = a.add(b).add(c).scale(1.0 / 3.0);
        if (Vector3.Dot(normal, center) < 0.0) {
            normal = normal.scale(-1.0);
        }
        for (let k = 0; k < 3; k++) {
            vertex_positions.push(...tri[k]);
            vertex_normals.push(normal.x, normal.y, normal.z);
            vertex_texcoords.push(...uvs[k]);
            triangle_indices.push(3 * t + k);
        }
    });

    let model = new Mesh(name, scene);
    let vertex_data = new VertexData();
    vertex_data.positions = vertex_positions;
    vertex_data.normals = vertex_normals;
    vertex_data.uvs = vertex_texcoords;
    vertex_data.indices = triangle_indices;
    vertex_data.applyToMesh(model);
    return model;
}

// Points: a tip at the top, a tip at the bottom, and two rings of 8 points around the middle, placed with cos/sin like the circle in Assignment 1.
// Triangles: each of the 8 sides gets 4 triangles: 1 on the top pyramid, 2 on the middle band, and 1 on the bottom pyramid. (8 x 4 = 32 triangles, more. than required 20).
// Normals: each triangle's normal is the cross product of two of its edges, the same idea as the height map. If the normal points inward, it's flipped. Every triangle gets its own copies of its 3 corners, so each face has one flat normal, which gives the crystal its sharp, faceted look.
// VertexData + Mesh: these package the positions, normals, uvs, and triangle indices into a model for Babylon to draw.

export { Renderer }

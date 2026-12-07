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
import { CreateTorus } from '@babylonjs/core';

const BASE_URL = import.meta.env.BASE_URL || '/';

// func to generate starfield texture without needing another image asset
function createStarFieldTexture(scene) {
    const size = 512;
    const pixels = new Uint8Array(size * size * 3);

    for (let i = 0; i < size * size; i++) {
        if (Math.random() < 0.004) {
            const brightness = 100 + Math.random() * 155;
            pixels[i * 3] = brightness;
            pixels[i * 3 + 1] = brightness;
            pixels[i * 3 + 2] = brightness;
        }
    }

    return RawTexture.CreateRGBTexture(
        pixels,
        size,
        size,
        scene,
        false,
        false,
        Texture.NEAREST_SAMPLINGMODE
    );
}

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
            },

            // Nikhil: add scene 2 and scene 3 here (same format as scene 0 above)

            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.005, 0.005, 0.03, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.16, 0.16, 0.20),
                lights: [],
                models: []
            },

            {
                scene: new Scene(this.engine),
                background_color: new Color4(0.015, 0.0, 0.025, 1.0),
                materials: null,
                ground_subdivisions: [50, 50],
                ground_mesh: null,
                camera: null,
                ambient: new Color3(0.18, 0.13, 0.20),
                lights: [],
                models: []
            }

        ];
        this.active_scene = 0;
        this.active_light = 0;

        // adding the keybord listener
        window.addEventListener('keydown', (event) => {
            this.moveActiveLight(event);
        })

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
        const current_scene = this.scenes[scene_idx];
        const lights = current_scene.lights.slice(0, 8);

        shader.setVector3(
            'camera_position',
            current_scene.camera.position
        );

        shader.setColor3(
            'ambient',
            current_scene.scene.ambientColor
        );

        shader.setInt('num_lights', lights.length);

        const light_positions = [];
        const light_colors = [];

        for (const light of lights) {
            light_positions.push(
                light.position.x,
                light.position.y,
                light.position.z
            );

            light_colors.push(light.diffuse);
        }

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

        // Nikhil: keep keyboard offsets separate so the star animation does not reset them
        light1.metadata = { ...light1.metadata, keyboardOffset: new Vector3(0.0, 0.0, 0.0) };
        light2.metadata = { ...light2.metadata, keyboardOffset: new Vector3(0.0, 0.0, 0.0) };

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


        // a satellite floating in space, with shiny solar panels
        // a flat panel face has only 4 corner vertices, so Gouraud misses the highlight in
        // the middle of it, while Phong (per pixel) shows it
        let satellite = CreateBox('satellite', {width: 0.5, height: 0.5, depth: 0.7}, scene);
        satellite.position = new Vector3(3.4, 5.2, 2.0);
        satellite.scaling = new Vector3(0.75, 0.75, 0.75);
        satellite.rotation = new Vector3(0.23, -0.46, 0.15);   // turned so light0 reflects toward the camera
        satellite.metadata = {
            mat_color: new Color3(0.85, 0.65, 0.25),           // gold foil body
            mat_texture: white_texture,
            mat_specular: new Color3(1.0, 0.9, 0.6),
            mat_shininess: 32,
            texture_scale: new Vector2(1.0, 1.0)
        }
        satellite.material = materials['illum_' + this.shading_alg];
        current_scene.models.push(satellite);

        // two solar panel wings, attached to the body (they move and turn with it)
        [-1.0, 1.0].forEach((side, i) => {
            let wing = CreateBox('wing' + i, {width: 1.4, height: 0.6, depth: 0.04}, scene);
            wing.parent = satellite;
            wing.position = new Vector3(side * 0.95, 0.0, 0.0);
            wing.metadata = {
                mat_color: new Color3(0.05, 0.10, 0.30),       // deep blue solar cells
                mat_texture: white_texture,
                mat_specular: new Color3(1.0, 1.0, 1.0),
                mat_shininess: 300,                            // very shiny = small, sharp highlight
                texture_scale: new Vector2(1.0, 1.0)
            }
            wing.material = materials['illum_' + this.shading_alg];
            current_scene.models.push(wing);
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

            // Nikhil: lights follow the stars plus a persistent keyboard offset (initially zero)
            light1.position = star1.position.add(light1.metadata.keyboardOffset);
            light2.position = star2.position.add(light2.metadata.keyboardOffset);

            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });

    }


    // Nikhil: createScene2(scene_idx) and createScene3(scene_idx)

    createScene2(scene_idx) {
        const current_scene = this.scenes[scene_idx];
        const scene = current_scene.scene;
        const materials = current_scene.materials;
        const ground_mesh = current_scene.ground_mesh;

        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        current_scene.camera = new UniversalCamera(
            'camera',
            new Vector3(0.0, 4.0, 14.0),
            scene
        );
        current_scene.camera.setTarget(new Vector3(0.0, 4.0, -2.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 150.0;

        const light0 = new PointLight('light0', new Vector3(0.0, 6.0, 8.0), scene);
        light0.diffuse = new Color3(0.65, 0.70, 0.85);
        light0.specular = new Color3(0.65, 0.70, 0.85);
        current_scene.lights.push(light0);

        const light1 = new PointLight('light1', new Vector3(-4.0, 7.0, -7.0), scene);
        light1.diffuse = new Color3(1.0, 0.78, 0.42);
        light1.specular = new Color3(1.0, 0.78, 0.42);
        current_scene.lights.push(light1);

        const light2 = new PointLight('light2', new Vector3(3.0, 5.0, -3.0), scene);
        light2.diffuse = new Color3(0.25, 0.55, 1.0);
        light2.specular = new Color3(0.25, 0.55, 1.0);
        current_scene.lights.push(light2);

        const white_texture = RawTexture.CreateRGBTexture(
            new Uint8Array([255, 255, 255]),
            1,
            1,
            scene
        );
        const star_texture = createStarFieldTexture(scene);
        const surface_texture = new Texture(BASE_URL + 'heightmaps/default.png', scene);

        const addModel = (
            mesh,
            position,
            color,
            texture = white_texture,
            specular = new Color3(0.5, 0.5, 0.5),
            shininess = 16
        ) => {
            mesh.position = position;
            mesh.metadata = {
                mat_color: color,
                mat_texture: texture,
                mat_specular: specular,
                mat_shininess: shininess,
                texture_scale: new Vector2(1.0, 1.0)
            };
            mesh.material = materials['illum_' + this.shading_alg];
            current_scene.models.push(mesh);
            return mesh;
        };

        const sky = addModel(
            CreatePlane('scene2-sky', { width: 120, height: 70 }, scene),
            new Vector3(0.0, 10.0, -40.0),
            new Color3(1.0, 1.0, 1.0),
            star_texture,
            new Color3(0.0, 0.0, 0.0),
            1
        );

        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        // Nikhil: solid Neptune-blue ground, using Scene 1's untextured matte material.
        ground_mesh.metadata = {
            mat_color: new Color3(0.12, 0.32, 0.80),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: surface_texture
        };
        ground_mesh.material = materials['ground_' + this.shading_alg];

        const star = addModel(
            CreateSphere('scene2-star', { segments: 32, diameter: 2.4 }, scene),
            new Vector3(-4.0, 7.0, -7.0),
            new Color3(1.0, 0.78, 0.42),
            white_texture,
            new Color3(0.0, 0.0, 0.0),
            1
        );

        const planet_position = new Vector3(2.0, 3.5, -3.0);
        const planet = addModel(
            CreateSphere('scene2-planet', { segments: 8, diameter: 2.8 }, scene),
            planet_position,
            new Color3(0.42, 0.62, 0.90),
            surface_texture,
            new Color3(1.0, 1.0, 1.0),
            64
        );

        const planet_ring = addModel(
            CreateTorus(
                'scene2-planet-ring',
                { diameter: 4.8, thickness: 0.14, tessellation: 64 },
                scene
            ),
            planet_position.clone(),
            new Color3(0.85, 0.70, 0.48),
            white_texture,
            new Color3(0.35, 0.30, 0.25),
            8
        );
        planet_ring.rotation.z = 0.35;

        const ufo_position = new Vector3(-0.5, 5.0, 2.5);
        const ufo_body = addModel(
            CreateSphere('scene2-ufo-body', { segments: 32, diameter: 1.0 }, scene),
            ufo_position,
            new Color3(0.55, 0.62, 0.68),
            white_texture,
            new Color3(0.8, 0.8, 0.8),
            32
        );
        ufo_body.scaling = new Vector3(1.5, 0.28, 1.0);

        const ufo_lights = addModel(
            CreateTorus(
                'scene2-ufo-lights',
                { diameter: 2.1, thickness: 0.10, tessellation: 48 },
                scene
            ),
            new Vector3(ufo_position.x, ufo_position.y - 0.02, ufo_position.z),
            new Color3(0.25, 0.9, 1.0),
            white_texture,
            new Color3(0.8, 0.9, 1.0),
            16
        );

        const ufo_dome = addModel(
            CreateSphere('scene2-ufo-dome', { segments: 24, diameter: 0.8 }, scene),
            new Vector3(ufo_position.x, ufo_position.y + 0.30, ufo_position.z),
            new Color3(0.25, 0.75, 0.85),
            white_texture,
            new Color3(0.9, 0.9, 0.9),
            32
        );
        ufo_dome.scaling = new Vector3(1.0, 0.7, 1.0);

        const crystal = addModel(
            createCustomModel('scene2-crystal', scene),
            new Vector3(-3.5, 1.0, 4.0),
            new Color3(0.45, 0.8, 0.95),
            white_texture,
            new Color3(0.9, 0.9, 1.0),
            48
        );
        crystal.scaling = new Vector3(0.45, 1.0, 0.45);

        scene.onBeforeRenderObservable.add(() => {
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
    }

    createScene3(scene_idx) {
        const current_scene = this.scenes[scene_idx];
        const scene = current_scene.scene;
        const materials = current_scene.materials;
        const ground_mesh = current_scene.ground_mesh;

        scene.clearColor = current_scene.background_color;
        scene.ambientColor = current_scene.ambient;
        scene.useRightHandedSystem = true;

        current_scene.camera = new UniversalCamera(
            'camera',
            new Vector3(0.0, 4.0, 15.0),
            scene
        );
        current_scene.camera.setTarget(new Vector3(0.0, 4.0, -2.0));
        current_scene.camera.upVector = new Vector3(0.0, 1.0, 0.0);
        current_scene.camera.attachControl(this.canvas, true);
        current_scene.camera.fov = 35.0 * (Math.PI / 180);
        current_scene.camera.minZ = 0.1;
        current_scene.camera.maxZ = 150.0;

        const light0 = new PointLight('light0', new Vector3(0.0, 6.0, 8.0), scene);
        light0.diffuse = new Color3(0.65, 0.60, 0.75);
        light0.specular = new Color3(0.65, 0.60, 0.75);
        current_scene.lights.push(light0);

        const light1 = new PointLight('light1', new Vector3(4.0, 7.0, -8.0), scene);
        light1.diffuse = new Color3(1.0, 0.32, 0.22);
        light1.specular = new Color3(1.0, 0.32, 0.22);
        current_scene.lights.push(light1);

        const light2 = new PointLight('light2', new Vector3(-2.5, 3.5, -4.0), scene);
        light2.diffuse = new Color3(0.22, 0.65, 1.0);
        light2.specular = new Color3(0.22, 0.65, 1.0);
        current_scene.lights.push(light2);

        const white_texture = RawTexture.CreateRGBTexture(
            new Uint8Array([255, 255, 255]),
            1,
            1,
            scene
        );
        const star_texture = createStarFieldTexture(scene);
        const surface_texture = new Texture(BASE_URL + 'heightmaps/default.png', scene);

        const addModel = (
            mesh,
            position,
            color,
            texture = white_texture,
            specular = new Color3(0.5, 0.5, 0.5),
            shininess = 16
        ) => {
            mesh.position = position;
            mesh.metadata = {
                mat_color: color,
                mat_texture: texture,
                mat_specular: specular,
                mat_shininess: shininess,
                texture_scale: new Vector2(1.0, 1.0)
            };
            mesh.material = materials['illum_' + this.shading_alg];
            current_scene.models.push(mesh);
            return mesh;
        };

        addModel(
            CreatePlane('scene3-sky', { width: 120, height: 70 }, scene),
            new Vector3(0.0, 10.0, -40.0),
            new Color3(1.0, 1.0, 1.0),
            star_texture,
            new Color3(0.0, 0.0, 0.0),
            1
        );

        ground_mesh.scaling = new Vector3(20.0, 1.0, 20.0);
        // Nikhil: solid Mars-red ground, using Scene 1's untextured matte material.
        ground_mesh.metadata = {
            mat_color: new Color3(0.65, 0.25, 0.12),
            mat_texture: white_texture,
            mat_specular: new Color3(0.0, 0.0, 0.0),
            mat_shininess: 1,
            texture_scale: new Vector2(1.0, 1.0),
            height_scalar: 1.0,
            heightmap: surface_texture
        };
        ground_mesh.material = materials['ground_' + this.shading_alg];

        addModel(
            CreateSphere('scene3-star', { segments: 32, diameter: 2.6 }, scene),
            new Vector3(4.0, 7.0, -8.0),
            new Color3(1.0, 0.32, 0.22),
            white_texture,
            new Color3(0.0, 0.0, 0.0),
            1
        );

        const planet_position = new Vector3(-2.5, 3.5, -4.0);
        addModel(
            CreateSphere('scene3-planet', { segments: 8, diameter: 2.6 }, scene),
            planet_position,
            new Color3(0.35, 0.75, 0.72),
            surface_texture,
            new Color3(1.0, 1.0, 1.0),
            64
        );

        const planet_ring = addModel(
            CreateTorus(
                'scene3-planet-ring',
                { diameter: 4.6, thickness: 0.16, tessellation: 64 },
                scene
            ),
            planet_position.clone(),
            new Color3(0.72, 0.48, 0.78),
            white_texture,
            new Color3(0.5, 0.4, 0.6),
            12
        );
        planet_ring.rotation.z = -0.45;

        const moon = addModel(
            CreateSphere('scene3-moon', { segments: 24, diameter: 1.0 }, scene),
            new Vector3(-5.0, 2.0, -1.0),
            new Color3(0.62, 0.55, 0.72),
            surface_texture,
            new Color3(0.3, 0.3, 0.35),
            8
        );

        const ufo_position = new Vector3(3.0, 5.0, 2.0);
        const ufo_body = addModel(
            CreateSphere('scene3-ufo-body', { segments: 32, diameter: 1.0 }, scene),
            ufo_position,
            new Color3(0.72, 0.72, 0.78),
            white_texture,
            new Color3(0.9, 0.9, 0.9),
            32
        );
        ufo_body.scaling = new Vector3(1.5, 0.28, 1.0);

        addModel(
            CreateTorus(
                'scene3-ufo-lights',
                { diameter: 2.1, thickness: 0.10, tessellation: 48 },
                scene
            ),
            new Vector3(ufo_position.x, ufo_position.y - 0.02, ufo_position.z),
            new Color3(1.0, 0.35, 0.55),
            white_texture,
            new Color3(0.9, 0.6, 0.7),
            16
        );

        const crystal = addModel(
            createCustomModel('scene3-crystal', scene),
            new Vector3(3.5, 1.2, 4.0),
            new Color3(0.85, 0.45, 0.9),
            white_texture,
            new Color3(0.9, 0.9, 1.0),
            48
        );
        crystal.scaling = new Vector3(0.5, 1.2, 0.5);

        scene.onBeforeRenderObservable.add(() => {
            this.updateShaderUniforms(scene_idx, materials['illum_' + this.shading_alg]);
            this.updateShaderUniforms(scene_idx, materials['ground_' + this.shading_alg]);
        });
    }




    getActiveScene() {
        return this.scenes[this.active_scene].scene;
    }
    
    setActiveScene(idx) {
        if (!Number.isInteger(idx) || idx < 0 || idx >= this.scenes.length) {
            return;
        }

        this.active_scene = idx;
        this.active_light = 0;
    }

    moveActiveLight(event) {
        if (
            event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement || (event.target instanceof HTMLElement && event.target.isContentEditable)
        ) {
            return;
        }

        const step = 0.25;
        let delta;

        switch (event.key.toLowerCase()) {
            case 'a':
                delta = new Vector3(-step, 0.0, 0.0);
                break;
            case 'd':
                delta = new Vector3(step, 0.0, 0.0);
                break;
            case 'f':
                delta = new Vector3(0.0, -step, 0.0);
                break;
            case 'r':
                delta = new Vector3(0.0, step, 0.0);
                break;
            case 'w':
                delta = new Vector3(0.0, 0.0, -step);
                break;
            case 's':
                delta = new Vector3(0.0, 0.0, step);
                break;
            default:
                return;
        }

        const lights = this.scenes[this.active_scene].lights;
        const light = lights[this.active_light];

        if (!light) {
            return;
        }

        event.preventDefault();
        // Nikhil: orbiting lights retain keyboard movement through their stored offset.
        if (light.metadata?.keyboardOffset) {
            light.metadata.keyboardOffset.addInPlace(delta);
        } else {
            light.position.addInPlace(delta);
        }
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
        const lights = this.scenes[this.active_scene].lights;

        if (Number.isInteger(idx) && idx >= 0 && idx < lights.length) {
            this.active_light = idx;
        }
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

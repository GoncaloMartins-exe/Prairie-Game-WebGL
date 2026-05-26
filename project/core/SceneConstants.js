export const SCALE = {
    // World-space values are expressed in meter-like units.
    UNIT: 1.0
};

export const TEXTURES = {
    SKY: 'assets/textures/world/sky/sky_gradient.png',
    CLOUDS: 'assets/textures/world/sky/sky_clouds_4k.png',
    HORIZON: 'assets/textures/world/sky/sky_horizon.png',

    BARN: {
        WALL: 'assets/textures/barn/barn_wall_wood.jpg',
        ROOF: 'assets/textures/barn/barn_roof_dark.jpg',
        PLANKS: 'assets/textures/barn/barn_planks_wood.jpg',
        DOOR: 'assets/textures/barn/barn_door_wood.jpg',
        TRIM: 'assets/textures/barn/barn_trim_dark_wood.jpg',
        FENCE: 'assets/textures/barn/barn_fence_wood.jpg',
        STRAW: 'assets/textures/barn/barn_straw.jpg',
        HAY: 'assets/textures/barn/barn_hay_bale.jpg',
        DIRT: 'assets/textures/barn/barn_dirt_ground.jpg',
        MUD_TRACKS: 'assets/textures/barn/barn_mud_tracks.jpg',
        GRAVEL: 'assets/textures/barn/barn_gravel_stones.jpg',
        METAL: 'assets/textures/barn/barn_rusty_metal.jpg',
        WEATHER_VANE_METAL: 'assets/textures/barn/barn_weather_vane_metal.jpg',
        ROPE: 'assets/textures/barn/barn_rope.jpg',
        GLASS: 'assets/textures/barn/barn_window_glass.jpg',
        LANTERN_GLASS: 'assets/textures/barn/barn_lantern_glass.jpg',
        WATER: 'assets/textures/barn/barn_water_dark.jpg',
        CRATE: 'assets/textures/barn/barn_crate_wood.jpg',
        BARREL: 'assets/textures/barn/barn_barrel_wood.jpg',
        WATER_TROUGH: 'assets/textures/barn/barn_water_trough_wood.jpg',
        SIGN: 'assets/textures/barn/barn_sign_wood.jpg',
        ROOF_VENT: 'assets/textures/barn/barn_roof_vent_wood.jpg'
    },

    WAGON: {
        BODY: 'assets/textures/wagon/wagon_dark_wood.jpg',
        WHEELS_METAL: 'assets/textures/wagon/wagon_rusty_metal.jpg',
        WHEELS_WOOD: 'assets/textures/wagon/wagon_wheel_wood.jpg',
        HORSE_COAT: 'assets/textures/wagon/horse_coat_brown.jpg',
        AXLE: 'assets/textures/wagon/wagon_axle_wood.jpg',
        CANVAS: 'assets/textures/wagon/wagon_canvas_cloth.jpg',
        DARK_WOOD: 'assets/textures/wagon/wagon_dark_wood.jpg',
        WEATHERED_WOOD: 'assets/textures/wagon/wagon_weathered_wood.jpg',
    },
    
    TERRAIN: {
        GROUND: "assets/textures/world/terrain/prairie_ground.jpg",
        HEIGHT_MAP: 'assets/textures/world/terrain/terrain_heightmap.png',
        GRASS: 'assets/textures/world/flora/grass.png',
        GRASS_WIND: 'assets/textures/world/terrain/terrain_heightmap_subtle.png',
        PATH_MAP: 'assets/textures/world/terrain/path_map.png',
        FLOWERS: {
            BLUE: 'assets/textures/world/flora/blue_flower.png',
            ORANGE: 'assets/textures/world/flora/orange_flower.png',
            PINK: 'assets/textures/world/flora/pink_flower.png',
            PURPLE: 'assets/textures/world/flora/purple_flower.png',
            WHITE: 'assets/textures/world/flora/white_flower.png'

        }
    }
};

export const SHADERS = {
    SKY_VERT: 'assets/shaders/sky.vert?v=1',
    SKY_FRAG: 'assets/shaders/sky.frag?v=1',

    CLOUD_VERT: 'assets/shaders/cloud.vert?v=82',
    CLOUD_FRAG: 'assets/shaders/cloud.frag?v=82',

    DELIVERY_AURA_VERT: 'assets/shaders/deliveryAura.vert?v=4',
    DELIVERY_AURA_FRAG: 'assets/shaders/deliveryAura.frag?v=4',

    GROUND_PLANE_VERT: 'assets/shaders/elevation.vert?v=2',
    GROUND_PLANE_FRAG: 'assets/shaders/elevation.frag?v=2',

    GRASS_TEXTURE_VERT: 'assets/shaders/grassTexture.vert?v=3', 
    GRASS_TEXTURE_FRAG: 'assets/shaders/grassTexture.frag?v=3'
};

export const MODELS = {
    HORSE1: 'assets/models/H1.obj',
    HORSE2: 'assets/models/H2.obj',
    HORSE3: 'assets/models/H3.obj',
    HORSE4: 'assets/models/H4.obj',
    HORSE5: 'assets/models/H5.obj',
    HORSE6: 'assets/models/H6.obj',
};

export const WORLD = {
    GROUND_Y: 0,

    TERRAIN_SIZE: 300,
    PLAYABLE_RADIUS: 120,

    SKY_SCALE: [500, 250, 500],
    CLOUD_SCALE: [485, 240, 485],

    HORIZON_RADIUS: 620,
    HORIZON_HEIGHT: 90,
    HORIZON_Y_OFFSET: -22
};

export const CAMERA = {
    INITIAL_POSITION: [0, 6, -50],
    INITIAL_TARGET: [0, 2.5, -67],
    NEAR: 0.1,
    FAR: 1000,
    FOV: 0.6
};

export const LIGHTING = {
    SUN_POSITION: [80, 120, 60, 1],
    SUN_DIFFUSE: [1.0, 0.96, 0.88, 1.0],
    SUN_AMBIENT: [0.42, 0.42, 0.42, 1.0]
};

export const TERRAIN = {
    SIZE: 1000,
    PLACEHOLDER_TEXTURE_REPEAT: 80,

    MAX_HEIGHT: 4.0,
    MIN_HEIGHT: -0.3,
    SUBDIVISIONS: 128,

    PATH_WIDTH: 8,
    PATH_TEXTURE_REPEAT: 20,
    GROUND_TEXTURE_REPEAT: 35
};

export const BARN = {
    POSITION: [0, 0.035, -40],

    // Main barn body
    WIDTH: 14,
    DEPTH: 10,
    WALL_HEIGHT: 6.5,
    ROOF_HEIGHT: 3.4,

    // Front facade geometry
    FRONT_FACADE_ENABLED: true,
    FRONT_FACADE_DEPTH: 0.35,
    FRONT_FACADE_WIDTH_EXTRA: 0.8,
    FRONT_FACADE_HEIGHT_EXTRA: 0.25,

    // Main double doors
    DOOR_WIDTH: 4.2,
    DOOR_HEIGHT: 4.8,
    DOOR_THICKNESS: 0.08,
    DOOR_SPLIT_GAP: 0.08,

    // Door decorative X beams
    DOOR_BEAM_THICKNESS: 0.16,
    DOOR_BEAM_DEPTH_OFFSET: 0.04,

    // Hay loft window above the door
    HAY_LOFT_ENABLED: true,
    HAY_LOFT_WIDTH: 2.1,
    HAY_LOFT_HEIGHT: 1.25,
    HAY_LOFT_Y: 5.25,

    // Side windows
    WINDOW_WIDTH: 1.5,
    WINDOW_HEIGHT: 1.5,
    WINDOW_FRAME_THICKNESS: 0.12,

    // Sign
    SIGN_WIDTH: 4.2,
    SIGN_HEIGHT: 0.9,
    SIGN_Y: 4.15,
    SIGN_TEXT: 'HAY DELIVERY',

    // Exterior wooden trims
    TRIM_THICKNESS: 0.18,
    CORNER_BEAM_WIDTH: 0.28,
    ROOF_OVERHANG: 0.45,

    // Lean-to side stable
    STABLE_ENABLED: true,
    STABLE_SIDE: 'RIGHT', // RIGHT = positive X side of barn
    STABLE_WIDTH: 7.5,
    STABLE_DEPTH: 9.2,
    STABLE_BACK_OFFSET: 0.2,

    STABLE_POST_COUNT: 4,
    STABLE_POST_THICKNESS: 0.22,
    STABLE_POST_HEIGHT: 3.0,

    STABLE_ROOF_HIGH_Y: 4.15,
    STABLE_ROOF_LOW_Y: 2.65,
    STABLE_ROOF_THICKNESS: 0.16,
    STABLE_ROOF_OVERHANG: 0.5,

    STABLE_FENCE_HEIGHT: 1.25,
    STABLE_FENCE_RAIL_THICKNESS: 0.14,
    STABLE_FENCE_RAIL_LEVELS: [0.65, 1.15],

    STABLE_STRAW_FLOOR_Y: 0.025,
    STABLE_STRAW_FLOOR_THICKNESS: 0.04,

    // Texture repeat values
    WALL_TEXTURE_REPEAT: [4, 2],
    ROOF_TEXTURE_REPEAT: [3, 2],
    DOOR_TEXTURE_REPEAT: [2, 2],
    TRIM_TEXTURE_REPEAT: [1, 1],
    STABLE_ROOF_TEXTURE_REPEAT: [3, 1],
    STABLE_STRAW_TEXTURE_REPEAT: [4, 3],

    PROP_AREA_RADIUS: 15,

    FRONT_DIRECTION: [0, 0, 1],

    HITBOX_BODY_W: 14,
    HITBOX_BODY_H: 9.9,
    HITBOX_BODY_D: 10,
    HITBOX_BODY_Y: 4.95,

    HITBOX_STABLE_W: 7.5,
    HITBOX_STABLE_H: 4.15,
    HITBOX_STABLE_D: 9.2,
    HITBOX_STABLE_Y: 2.075
};

export const BARN_PROPS = {
    // Generic prop dimensions
    CRATE_SIZE: 1.0,

    BARREL_RADIUS: 0.42,
    BARREL_HEIGHT: 1.25,

    HAY_STACK_WIDTH: 1.4,
    HAY_STACK_HEIGHT: 0.9,
    HAY_STACK_DEPTH: 0.9,

    FENCE_SECTION_LENGTH: 1.4,
    FENCE_HEIGHT: 1.15,

    WATER_TROUGH_WIDTH: 2.4,
    WATER_TROUGH_HEIGHT: 0.7,
    WATER_TROUGH_DEPTH: 0.75,

    LANTERN_WIDTH: 0.35,
    LANTERN_HEIGHT: 0.6,

    // Barn prop layout
    ENABLE_HAY_STACKS: true,
    HAY_STACK_COUNT: 5,
    HAY_STACK_AREA_OFFSET: [9.0, 0, -1.5],

    ENABLE_CRATES: true,
    CRATE_COUNT: 4,
    CRATE_AREA_OFFSET: [-8.6, 0, 6.9],

    ENABLE_BARRELS: true,
    BARREL_COUNT: 3,
    BARREL_AREA_OFFSET: [-8.6, 0, -1.8],

    ENABLE_WATER_TROUGH: true,
    WATER_TROUGH_OFFSET: [9.4, 0, 3.2],

    ENABLE_LANTERNS: true,
    LANTERN_LEFT_OFFSET: [-5.2, 0, 0],
    LANTERN_RIGHT_OFFSET: [5.2, 0, 0],
    LANTERN_SCALE: 1.55,
    LANTERN_LIGHT_COLOR: [1.0, 0.72, 0.35, 1.0],

    ENABLE_FRONT_RAMP: true,
    RAMP_WIDTH: 4.7,
    RAMP_LENGTH: 2.4,
    RAMP_HEIGHT: 0.35,
    RAMP_OFFSET: [0, 0.03, 6.2],

    ENABLE_WAGON_TRACKS: true,
    TRACK_LENGTH: 14,
    TRACK_WIDTH: 0.28,
    TRACK_GAP: 2.4,
    TRACK_OFFSET: [0, 0.026, 10.5],

    ENABLE_ROOF_VENT: true,
    ROOF_VENT_WIDTH: 1.2,
    ROOF_VENT_HEIGHT: 0.7,
    ROOF_VENT_DEPTH: 0.8,
    // X/Z offset from the roof ridge; Y is derived from the roof geometry.
    ROOF_VENT_OFFSET: [0, 0, -0.8],

    ENABLE_WEATHER_VANE: true,
    WEATHER_VANE_HEIGHT: 1.1,
    WEATHER_VANE_OFFSET: [0, 0, 0.2]
};


export const DELIVERY_ZONE = {
    POSITION: [0, 0.035, -27],

    RADIUS: 8.5,
    INNER_RADIUS: 7.65,

    LINE_WIDTH: 0.16,

    NORMAL_COLOR: [1.0, 0.68, 0.16, 1.0],
    ACTIVE_COLOR: [0.25, 1.0, 0.28, 1.0],

    DIRT_PATCH_ENABLED: true,
    DIRT_PATCH_RADIUS: 9.4,
    DIRT_PATCH_Y: 0.018,
    DIRT_PATCH_TEXTURE_REPEAT: [4, 4],

    STONE_RING_ENABLED: true,
    STONE_COUNT: 40,
    STONE_RING_RADIUS: 8.45,
    STONE_RADIUS_MIN: 0.16,
    STONE_RADIUS_MAX: 0.32,
    STONE_HEIGHT_MIN: 0.08,
    STONE_HEIGHT_MAX: 0.22,

    POST_RING_ENABLED: true,
    POST_COUNT: 16,
    POST_RING_RADIUS: 8.9,
    POST_WIDTH: 0.18,
    POST_HEIGHT: 0.75,

    SIGN_ENABLED: false,
    FLAG_ENABLED: false,

    PULSE_ENABLED: true,
    PULSE_SPEED: 3.0,
    PULSE_AMPLITUDE: 0.08,

    ACTIVE_SCALE: 1.035,
    ACTIVE_EMISSION: [0.15, 0.65, 0.15, 1.0],
    NORMAL_EMISSION: [0.35, 0.18, 0.02, 1.0],

    AURA_ENABLED: true,
    AURA_RADIUS_OFFSET: 0.45,
    AURA_BASE_Y: 0.04,

    AURA_HEIGHT: 7.2,
    AURA_ACTIVE_HEIGHT: 8.8,

    AURA_ALPHA: 0.22,
    AURA_ACTIVE_ALPHA: 0.42,

    AURA_SHADER_BAND_COUNT: 9.0,
    AURA_SHADER_SURGE_SPEED: 0.85,
    AURA_SHADER_HEIGHT_FADE_POWER: 0.82,

    AURA_YELLOW_COLOR: [1.0, 0.70, 0.10],
    AURA_GREEN_COLOR: [0.15, 1.0, 0.30],

    DELIVERY_FLASH_DURATION: 1.25
};


export const WAGON = {
    START_POSITION: [0, 0, -15],
    START_HEADING: 0,

    LENGTH: 7.0,
    WIDTH: 3.0,
    HEIGHT: 2.8,

    BED_LENGTH: 4.8,
    BED_WIDTH: 2.6,
    BED_HEIGHT: 0.2,
    WALL_HEIGHT: 1.2,
    WALL_THICKNESS: 0.08,

    WALL_FRAME_THICKNESS: 0.1,
    WALL_FRAME_DEPTH: 0.05,

    COVER_LENGTH: 2.7,
    COVER_HEIGHT: 1.7,

    COVER_ARCH_COUNT: 5,
    COVER_ARCH_HEIGHT: 2,
    COVER_ARCH_TUBE_RADIUS: 0.04,
    COVER_ARCH_SEGMENTS: 40,

    TONGUE_LENGTH: 2.7,
    TONGUE_WIDTH: 0.18,

    WHEEL_RADIUS: 0.65,
    WHEEL_WIDTH: 0.20,

    RIM_THICKNESS: 0.13,
    RIM_DEPTH: 0.06,

    HUB_RADIUS: 0.08,
    HUB_WIDTH_EXTRA: 0.12,

    N_SPOKES: 10,
    SPOKE_RADIUS: 0.04,
    SPOKE_LENGTH_OFFSET: 0.04,
    SPOKE_DEPTH_SCALE: 1.0,

    FRONT_AXLE_Z: 1.9,
    REAR_AXLE_Z: -1.9,

    FRONT_AXLE_LENGTH: 4,
    REAR_AXLE_LENGTH: 3.3,

    AXLE_RADIUS: 0.08,
    TRANSMISSION_THICKNESS: 0.40,
    TRANSMISSION_GROUND_CLEARANCE: 0.80,
    AXLE_COVER_SIDE_THICKNESS: 0.40,
    AXLE_COVER_GROUND_CLEARANCE: 0.65,

    FRONT_STICK_THICKNESS: 0.15,
    FRONT_STICK_LENGTH: 4,
    FRONT_STICK_POSITION_RATIO: 0.635,
    FRONT_STICK_PITCH: -0.20,
    
    FRONT_PIVOT_RADIUS: 0.25,

    FRONT_WHEEL_SCALE: 1.0,
    REAR_WHEEL_SCALE: 1.3,

    get FRONT_WHEEL_OFFSET_X() {
        return (
            this.FRONT_AXLE_LENGTH * 0.5
            - (this.WHEEL_WIDTH * this.FRONT_WHEEL_SCALE * 0.5)
        );
    },

    get REAR_WHEEL_OFFSET_X() {
        return (
            this.REAR_AXLE_LENGTH * 0.5
            - (this.WHEEL_WIDTH * this.REAR_WHEEL_SCALE * 0.5)
        );
    },

    HORSE_SCALE: [5, 5, 5],
    HORSE_OFFSET: [0, 0, 7],

    COLLISION_RADIUS: 3.2,

    MAX_CARRIED_BALES: 2,

    INITIAL_SPEED: 0,
    MAX_SPEED: 6,

    ACCELERATION: 3,
    BRAKE_FACTOR: 3,
    FRICTION: 0.8,

    TURN_RATE: 1.0,
    MAX_STEERING_ANGLE: 0.4,

    WHEEL_ROTATION_SPEED: 1.0,

    // Hitbox dianteira
    FRONT_HITBOX_LOCAL_PIVOT_Z: 1.9,
    FRONT_HITBOX_ASSEMBLY_Z:    3.8,
    FRONT_HITBOX_Y_CENTER:      1.35,
    FRONT_HITBOX_W:             4.4,
    FRONT_HITBOX_H:             4.0,
    FRONT_HITBOX_D:             9.0,

    // Hitbox traseira
    REAR_HITBOX_LOCAL_Z:  -0.2,
    REAR_HITBOX_Y_CENTER: 1.6,
    REAR_HITBOX_W:        3.8,
    REAR_HITBOX_H:        3.2,
    REAR_HITBOX_D:        5.2,

    // Raios de colisão por hitbox
    FRONT_COLLISION_RADIUS: 4.2,
    REAR_COLLISION_RADIUS:  3.0,
};

export const WAGON_MOVEMENT = {
    MAX_SPEED: 5.0,
    ACCELERATION: 2.0,
    BRAKE_DECELERATION: 3.5,
    NATURAL_DECELERATION: 0.35,

    MAX_STEERING_ANGLE: 0.4,
    STEERING_SPEED: 2.0,
    STEERING_RETURN_SPEED: 1.8,

    WHEEL_BASE: 3.8,
    WHEEL_SPIN_FACTOR: 1.0 / WAGON.WHEEL_RADIUS
};

export const HAY_BALE = {
    RADIUS: 0.55,
    LENGTH: 1.2,
    HEIGHT: 0.9,

    HP_VALUE: 50,
    PICKUP_RADIUS: 3.2,

    SPAWN_COUNT: 4,
    MIN_SPAWN_DISTANCE_FROM_BARN: 18,
    MIN_SPAWN_DISTANCE_FROM_OTHER_BALES: 12,

    ARROW_HEIGHT: 5.5,
    ARROW_SCALE: [1.0, 1.0, 1.0],
    ARROW_BOB_AMPLITUDE: 0.5,
    ARROW_BOB_SPEED: 2.5
};

export const ROCK = {
    MIN_RADIUS: 0.6,
    MAX_RADIUS: 1.8,

    MIN_HEIGHT: 0.4,
    MAX_HEIGHT: 1.4,

    COUNT: 25,

    DAMAGE_MIN: 5,
    DAMAGE_MAX: 15,
    DAMAGE_COOLDOWN: 1.0,

    MIN_DISTANCE_FROM_BARN: 15,
    MIN_DISTANCE_FROM_PATH: 3,
    MIN_DISTANCE_FROM_OTHER_ROCKS: 4
};

export const FLOWERS = {
    PATCH_COUNT: 18,
    FLOWERS_PER_PATCH_MIN: 8,
    FLOWERS_PER_PATCH_MAX: 22,

    STEM_HEIGHT_MIN: 0.25,
    STEM_HEIGHT_MAX: 0.65,

    PETAL_RADIUS_MIN: 0.08,
    PETAL_RADIUS_MAX: 0.18,

    SCALE_MIN: 0.7,
    SCALE_MAX: 1.3,

    PATCH_RADIUS_MIN: 2.0,
    PATCH_RADIUS_MAX: 5.0
};

export const GRASS = {
    PATCH_COUNT: 35,

    PATCH_RADIUS_MIN: 3,
    PATCH_RADIUS_MAX: 8,

    BLADE_HEIGHT_MIN: 0.25,
    BLADE_HEIGHT_MAX: 0.9,

    BLADE_WIDTH: 0.04,

    DENSE_GRASS_PER_PATCH: 60,
    DEAD_GRASS_PER_PATCH: 35,

    WIND_AMPLITUDE: 0.15,
    WIND_SPEED: 1.5
};

export const GAMEPLAY = {
    INITIAL_HP: 100,
    HP_LOSS_PER_SECOND: 1,

    GAME_OVER_HP: 0,

    SCORE_POINTS_PER_SECOND: 1
};

export const SPAWN = {
    RANDOM_SEED: 12345,

    SPAWN_RADIUS: 105,
    SAFE_ZONE_RADIUS_AROUND_BARN: 18
};

export const DEBUG = {
    SHOW_AXIS: true,
    AXIS_SIZE: 10,

    SHOW_CLOUDS: true,
    SHOW_HORIZON: true,

    SHOW_COLLISION_RADII: false,
    SHOW_SPAWN_POINTS: false
};

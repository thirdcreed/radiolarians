export const GameConfig = {
    // Camera settings
    CAMERA_ZOOM: 0.5,
    CAMERA_PAN_SPEED: 0.1,
    CAMERA_ZOOM_SPEED: 0.1,
    CAMERA_ZOOM_MIN: 0.3,
    CAMERA_ZOOM_MAX: 1.5,
    
    // Energy settings
    INITIAL_ENERGY: 20,
    PASSIVE_ENERGY_RATE: 1,
    PASSIVE_ENERGY_INTERVAL: 5000,
    MAX_ENERGY: 100000,
    ENERGY_GENERATION: 1,
    
    // Unit costs
    FOODBB_COST: 2,
    HONKER_COST: 100,
    BEHOLDER_COST: 100000,
    SPIKO_COST: 500,
    CONSUMER_COST: 2000,
    FEELER_COST: 1000,
    
    // Upgrade costs
    UPGRADE_COSTS: {
        ENHANCED_REGENERATION: 500,
        REINFORCED_STRUCTURE: 1000,
        ENHANCED_SPIKES: 300,
        REINFORCED_ARMOR: 400,
        ENHANCED_COLLECTION: 250,
        EXPANDED_FIELD: 350
    },
    
    // Emergency shield settings
    EMERGENCY_SHIELD_COST: 200,
    EMERGENCY_SHIELD_DURATION: 10000,
    EMERGENCY_SHIELD_COOLDOWN: 30000,
    
    // Unit limits
    MAX_HONKERS: 5,
    
    // Spawn settings
    BEHOLDER_SPAWN_DISTANCE: {
        MIN: 300,
        MAX: 400
    },
    FOODBOI_SPAWN_DISTANCE: {
        MIN: 10,
        MAX: 100
    },
    
    // Unit properties
    HONKER: {
        SCALE: 0.4,
        ORBIT_RADIUS: 150,
        ORBIT_SPEED: {
            MIN: 0.1,
            MAX: 0.25
        },
        ROTATION_SPEED: {
            MIN: -0.1,
            MAX: 0.1
        },
        FOODBB_INTERVAL: 2000,
        MAX_FOODBBS_PER_HONKER: 50
    },
    
    BEHOLDER: {
        SCALE: 0.35,
        ORBIT_RADIUS: 800,
        ORBIT_SPEED: {
            MIN: 0.05,
            MAX: 0.1
        },
        ROTATION_SPEED: {
            MIN: -0.05,
            MAX: 0.05
        },
        FOODBOI_INTERVAL: 5000
    },
    
    FOODBOI: {
        SCALE: {
            MIN: 0.25,
            MAX: 0.35
        },
        SPEED: 20,
        BASE_ENERGY: 40
    },
    
    NUCLEGG: {
        SCALE: 0.5,
        ROTATION_SPEED: 0.1,
        MOTHER_RADIO: {
            REQUIRED_HONKERS: 5,
            REQUIRED_BEHOLDERS: 1,
            EVOLUTION_EFFECTS: {
                HEALTH_MULTIPLIER: 2.0,
                ENERGY_GENERATION_MULTIPLIER: 2.0,
                HEALING_RATE_MULTIPLIER: 2.0
            }
        }
    },
    
    SPIKO: {
        SCALE: 0.1,
        HEALTH: 100,
        DAMAGE: 20,
        SPEED: 50,
        BASE_ATTACK: 20,
        BASE_ATTACK_SPEED: 1
    },
    
    CONSUMER: {
        BASE_COLLECTION_RATE: 10,
        BASE_ATTRACTION_RADIUS: 500
    },

    FEELER: {
        SCALE: 0.3,
        ORBIT_RADIUS: {
            MIN: 200,
            MAX: 400
        },
        ORBIT_SPEED: {
            MIN: 0.08,
            MAX: 0.15
        },
        ROTATION_SPEED: {
            MIN: -0.05,
            MAX: 0.05
        },
        SUCK_RADIUS: 300,
        SUCK_FORCE: 2.0,
        BASE_COST: 100
    }
}; 
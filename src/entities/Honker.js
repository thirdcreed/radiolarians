import { BaseEntity } from './BaseEntity';
import { GameConfig } from '../config/gameConfig';

export class Honker extends BaseEntity {
    constructor(scene, x, y) {
        // Randomly select a honker type (1-10)
        const honkerType = Math.floor(Math.random() * 10) + 1;
        super(scene, x, y, `honker${honkerType}`, { SCALE: GameConfig.HONKER.SCALE });
        
        // Set up rotation
        this.sprite.rotationSpeed = Phaser.Math.FloatBetween(
            GameConfig.HONKER.ROTATION_SPEED.MIN,
            GameConfig.HONKER.ROTATION_SPEED.MAX
        );
        
        // Set up orbital properties
        this.orbitRadius = GameConfig.HONKER.ORBIT_RADIUS;
        this.orbitSpeed = Phaser.Math.FloatBetween(
            GameConfig.HONKER.ORBIT_SPEED.MIN,
            GameConfig.HONKER.ORBIT_SPEED.MAX
        );
        // Randomly choose orbit direction
        this.orbitSpeed *= Math.random() < 0.5 ? 1 : -1;
        // Start at random position on orbit
        this.orbitAngle = Math.random() * Math.PI * 2;
        
        // Track foodbbs created by this honker
        this.createdFoodbbs = new Set();
        
        // Set up foodbb creation timer
        this.foodbbTimer = scene.time.addEvent({
            delay: GameConfig.HONKER.FOODBB_INTERVAL,
            callback: this.createFoodbb,
            callbackScope: this,
            loop: true
        });
    }

    createFoodbb() {
        // Check if we've reached the limit
        if (this.createdFoodbbs.size >= GameConfig.HONKER.MAX_FOODBBS_PER_HONKER) {
            return; // Don't create more foodbbs if we're at the limit
        }

        // Calculate spawn position
        const spawnAngle = Math.random() * Math.PI * 2;
        const distance = Phaser.Math.FloatBetween(
            GameConfig.FOODBOI_SPAWN_DISTANCE.MIN,
            GameConfig.FOODBOI_SPAWN_DISTANCE.MAX
        );
        const x = this.sprite.x + Math.cos(spawnAngle) * distance;
        const y = this.sprite.y + Math.sin(spawnAngle) * distance;
        
        // Create foodbb
        const foodbb = this.scene.add.sprite(x, y, 'foodbb');
        foodbb.setScale(0.6);
        
        // Add to scene's foodbbs array
        this.scene.foodbbs.push(foodbb);
        
        // Track this foodbb
        this.createdFoodbbs.add(foodbb);
        
        // Add destroy listener to remove from tracking when destroyed
        foodbb.on('destroy', () => {
            this.createdFoodbbs.delete(foodbb);
        });
        
        // Add to physics
        this.scene.physics.add.existing(foodbb);
        
        // Add random velocity
        const speed = 50;
        const velocityAngle = Math.random() * Math.PI * 2;
        foodbb.body.setVelocity(
            Math.cos(velocityAngle) * speed,
            Math.sin(velocityAngle) * speed
        );
        
        // Add glow effect
        const glow = this.scene.add.sprite(x, y, 'foodbb');
        glow.setScale(0.7);  // Slightly larger than the foodbb for the glow effect
        glow.setAlpha(0.3);
        glow.setTint(0x00ff00);
        
        // Add pulsing animation
        this.scene.tweens.add({
            targets: glow,
            scale: 0.4,
            alpha: 0.2,
            duration: 1000,
            yoyo: true,
            repeat: -1
        });
        
        // Update glow position
        this.scene.time.addEvent({
            delay: 16,
            callback: () => {
                if (glow.active) {
                    glow.x = foodbb.x;
                    glow.y = foodbb.y;
                }
            },
            loop: true
        });
    }

    update(nuclegg) {
        super.update();
        
        // Update rotation
        this.sprite.rotation += this.sprite.rotationSpeed * (1/60);
        
        // Update orbital position
        this.orbitAngle += this.orbitSpeed * (1/60);
        this.sprite.x = nuclegg.sprite.x + Math.cos(this.orbitAngle) * this.orbitRadius;
        this.sprite.y = nuclegg.sprite.y + Math.sin(this.orbitAngle) * this.orbitRadius;
    }

    destroy() {
        // Clean up the foodbb timer
        if (this.foodbbTimer) {
            this.foodbbTimer.destroy();
        }
        
        // Clean up any remaining foodbbs
        this.createdFoodbbs.forEach(foodbb => {
            if (foodbb && foodbb.active) {
                foodbb.destroy();
            }
        });
        this.createdFoodbbs.clear();
        
        super.destroy();
    }
} 
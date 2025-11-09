import { BaseEntity } from './BaseEntity';
import { GameConfig } from '../config/gameConfig';

export class Spiko extends BaseEntity {
    constructor(scene, x, y) {
        super(scene, x, y, 'enemy', GameConfig.SPIKO);
        this.defendTarget = null;
        this.orbitRadius = 100; // Orbit radius around defended target
        this.orbitSpeed = 0.03; // Speed of orbit
        this.orbitAngle = Math.random() * Math.PI * 2; // Random starting angle
        
        // Set up properties from config
        this.health = GameConfig.SPIKO.HEALTH;
        this.maxHealth = GameConfig.SPIKO.HEALTH;
        this.damage = GameConfig.SPIKO.DAMAGE;
        this.speed = GameConfig.SPIKO.SPEED;

        // Add drift and rotation properties
        this.driftSpeed = 10; // Pixels per second
        this.driftAngle = Math.random() * Math.PI * 2; // Random initial drift direction
        this.rotationSpeed = Phaser.Math.FloatBetween(-0.02, 0.02); // Random rotation speed
        this.driftChangeTimer = 0;
        this.driftChangeInterval = Phaser.Math.Between(2000, 5000); // Change direction every 2-5 seconds
    }

    setDefendTarget(target) {
        this.defendTarget = target;
        this.orbitAngle = Math.random() * Math.PI * 2; // Reset orbit angle when target changes
    }

    update() {
        super.update();

        if (this.defendTarget && this.defendTarget.sprite && this.defendTarget.sprite.active) {
            // Update orbit angle
            this.orbitAngle += this.orbitSpeed;
            
            // Calculate orbit position
            const orbitX = this.defendTarget.sprite.x + Math.cos(this.orbitAngle) * this.orbitRadius;
            const orbitY = this.defendTarget.sprite.y + Math.sin(this.orbitAngle) * this.orbitRadius;
            
            // Move towards orbit position
            this.sprite.x += (orbitX - this.sprite.x) * 0.1;
            this.sprite.y += (orbitY - this.sprite.y) * 0.1;
            
            // Face the target
            const angle = Phaser.Math.Angle.Between(
                this.sprite.x, this.sprite.y,
                this.defendTarget.sprite.x, this.defendTarget.sprite.y
            );
            this.sprite.rotation = angle;
        } else {
            // If no target, drift and rotate
            this.sprite.rotation += this.rotationSpeed;

            // Update drift
            this.sprite.x += Math.cos(this.driftAngle) * this.driftSpeed * (1/60);
            this.sprite.y += Math.sin(this.driftAngle) * this.driftSpeed * (1/60);

            // Change drift direction occasionally
            this.driftChangeTimer += 16; // Assuming 60 FPS
            if (this.driftChangeTimer >= this.driftChangeInterval) {
                this.driftChangeTimer = 0;
                this.driftChangeInterval = Phaser.Math.Between(2000, 5000);
                this.driftAngle = Math.random() * Math.PI * 2;
            }

            // Keep within world bounds
            const padding = 100;
            if (this.sprite.x < padding) this.sprite.x = padding;
            if (this.sprite.x > 16000 - padding) this.sprite.x = 16000 - padding;
            if (this.sprite.y < padding) this.sprite.y = padding;
            if (this.sprite.y > 16000 - padding) this.sprite.y = 16000 - padding;
        }
    }

    createExplosion(x, y, color) {
        const particles = this.scene.add.particles(x, y, 'particle', {
            speed: { min: 50, max: 100 },
            scale: { start: 0.4, end: 0 },
            lifespan: 500,
            quantity: 10,
            tint: color,
            blendMode: 'ADD'
        });

        // Auto-destroy the particle emitter after animation
        this.scene.time.delayedCall(500, () => {
            particles.destroy();
        });
    }
} 
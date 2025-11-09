import { BaseEntity } from './BaseEntity';
import { GameConfig } from '../config/gameConfig';

export class Beholder extends BaseEntity {
    constructor(scene, x, y) {
        super(scene, x, y, 'beholder', GameConfig.BEHOLDER);
        
        // Set up rotation
        this.sprite.rotationSpeed = Phaser.Math.FloatBetween(
            GameConfig.BEHOLDER.ROTATION_SPEED.MIN,
            GameConfig.BEHOLDER.ROTATION_SPEED.MAX
        );
        
        // Set up movement properties
        this.direction = Phaser.Math.Between(0, 360);
        this.speed = 30; // Slightly slower than foodbois
        
        // Set up direction change timer
        this.directionTimer = scene.time.addEvent({
            delay: 3000, // Change direction every 3 seconds
            callback: this.changeDirection,
            callbackScope: this,
            loop: true
        });
        
        // Set up foodboi generation timer
        this.timer = scene.time.addEvent({
            delay: GameConfig.BEHOLDER.FOODBOI_INTERVAL,
            callback: this.generateFoodboi,
            callbackScope: this,
            loop: true
        });

        // Capture properties
        this.isBeingCaptured = false;
        this.capturingUltrabbs = new Set();
        this.orbitRadius = 400; // Wide orbit radius when captured
        this.orbitSpeed = 0.2; // Orbit speed when captured
        this.orbitAngle = 0;
    }

    update() {
        super.update();
        
        // Update rotation
        this.sprite.rotation += this.sprite.rotationSpeed * (1/60);
        
        if (this.isBeingCaptured) {
            // Orbit around nuclegg when captured
            this.orbitAngle += this.orbitSpeed * (1/60);
            const nucleggX = this.scene.nuclegg.sprite.x;
            const nucleggY = this.scene.nuclegg.sprite.y;
            
            this.sprite.x = nucleggX + Math.cos(this.orbitAngle) * this.orbitRadius;
            this.sprite.y = nucleggY + Math.sin(this.orbitAngle) * this.orbitRadius;
        } else {
            // Normal random movement when not captured
            const angle = Phaser.Math.DegToRad(this.direction);
            const newX = this.sprite.x + Math.cos(angle) * this.speed * (1/60);
            const newY = this.sprite.y + Math.sin(angle) * this.speed * (1/60);
            
            // Keep within world bounds with padding
            const padding = 100;
            if (newX > padding && newX < 16000 - padding && 
                newY > padding && newY < 16000 - padding) {
                this.sprite.x = newX;
                this.sprite.y = newY;
            } else {
                // If hitting a boundary, change direction to move away from it
                if (newX <= padding || newX >= 16000 - padding) {
                    this.direction = 180 - this.direction;
                }
                if (newY <= padding || newY >= 16000 - padding) {
                    this.direction = 360 - this.direction;
                }
            }
        }
    }

    changeDirection() {
        if (!this.isBeingCaptured) {
            // Change direction with some randomness
            const currentAngle = this.direction;
            const angleChange = Phaser.Math.Between(-45, 45); // Change by up to 45 degrees
            this.direction = (currentAngle + angleChange + 360) % 360;
        }
    }

    generateFoodboi() {
        if (this.sprite.active) {
            // Calculate spawn position
            const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
            const distance = Phaser.Math.Between(
                GameConfig.FOODBOI_SPAWN_DISTANCE.MIN,
                GameConfig.FOODBOI_SPAWN_DISTANCE.MAX
            );
            const x = this.sprite.x + Math.cos(angle) * distance;
            const y = this.sprite.y + Math.sin(angle) * distance;
            
            // When captured, spawn at double the rate
            const spawnCount = this.isBeingCaptured ? 2 : 1;
            
            for (let i = 0; i < spawnCount; i++) {
                // 1 in 20 chance to spawn a Bigboi instead of a regular foodboi
                if (Math.random() < 0.05) { // 5% chance = 1/20
                    this.scene.createBigboi(x, y, true);
                    this.triggerGlow(0xff0000); // Red glow for Bigboi spawn
                } else {
                    this.scene.createFoodboi(x, y, true);
                    this.triggerGlow(0xff00ff); // Purple glow for regular foodboi
                }
            }
        }
    }

    addCapturingUltrabb(ultrabb) {
        this.capturingUltrabbs.add(ultrabb);
        if (this.capturingUltrabbs.size >= 10) {
            this.isBeingCaptured = true;
            // Reset orbit angle when captured
            this.orbitAngle = Phaser.Math.Angle.Between(
                this.scene.nuclegg.sprite.x, this.scene.nuclegg.sprite.y,
                this.sprite.x, this.sprite.y
            );
        }
    }

    removeCapturingUltrabb(ultrabb) {
        this.capturingUltrabbs.delete(ultrabb);
        if (this.capturingUltrabbs.size < 10) {
            this.isBeingCaptured = false;
        }
    }

    destroy() {
        if (this.timer) {
            this.timer.destroy();
        }
        if (this.directionTimer) {
            this.directionTimer.destroy();
        }
        // Notify capturing ultrabbs
        this.capturingUltrabbs.forEach(ultrabb => {
            if (ultrabb && ultrabb.active) {
                ultrabb.targetLost();
            }
        });
        this.capturingUltrabbs.clear();
        super.destroy();
    }
} 
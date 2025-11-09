import { GameConfig } from '../config/gameConfig';

export class Consumer {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'consumer');
        this.sprite.setScale(0.3);
        
        // Mission properties
        this.energyCollected = 0;
        this.energyTarget = 1500;
        this.isReturning = false;
        this.searchSpeed = 200;
        this.returnSpeed = 300;
        this.attractionRadius = 800;
        this.attractionForce = 2000;
        this.currentTarget = null;
        
        // Movement properties
        this.velocity = { x: 0, y: 0 };
        this.maxSpeed = this.searchSpeed;
        this.acceleration = 0.2;
        this.deceleration = 0.1;
        this.turnSpeed = 0.1; // How quickly it can change direction
        
        // Add glow effect
        this.glow = scene.add.sprite(x, y, 'consumer');
        this.glow.setScale(0.35);
        this.glow.setAlpha(0.3);
        this.glow.setTint(0x00ff00);
        
        // Add pulsing animation
        scene.tweens.add({
            targets: this.glow,
            scale: 0.4,
            alpha: 0.2,
            duration: 1000,
            yoyo: true,
            repeat: -1
        });
    }

    update() {
        // Update glow position
        this.glow.x = this.sprite.x;
        this.glow.y = this.sprite.y;
        
        if (this.isReturning) {
            // Return to nuclegg
            const angle = Phaser.Math.Angle.Between(
                this.sprite.x, this.sprite.y,
                this.scene.nuclegg.sprite.x, this.scene.nuclegg.sprite.y
            );
            
            // Calculate target velocity
            const targetVelocity = {
                x: Math.cos(angle) * this.returnSpeed,
                y: Math.sin(angle) * this.returnSpeed
            };
            
            // Gradually adjust velocity towards target
            this.velocity.x += (targetVelocity.x - this.velocity.x) * this.acceleration;
            this.velocity.y += (targetVelocity.y - this.velocity.y) * this.acceleration;
            
            // Apply velocity
            this.sprite.x += this.velocity.x * (1/60);
            this.sprite.y += this.velocity.y * (1/60);
            
            // Face movement direction
            this.sprite.rotation = Math.atan2(this.velocity.y, this.velocity.x);
            
            // Check if reached nuclegg
            const distanceToNuclegg = Phaser.Math.Distance.Between(
                this.sprite.x, this.sprite.y,
                this.scene.nuclegg.sprite.x, this.scene.nuclegg.sprite.y
            );
            
            if (distanceToNuclegg < 50) {
                // Deliver energy to nuclegg
                this.scene.energy += this.energyCollected;
                this.scene.nuclegg.triggerGlow(0xffff00, 0.8);
                this.energyCollected = 0;
                this.isReturning = false;
                this.currentTarget = null;
                // Reset velocity when delivering
                this.velocity = { x: 0, y: 0 };
            }
        } else {
            // Find nearest foodboi
            let nearestFoodboi = null;
            let minDistance = Infinity;
            
            this.scene.foodbois.forEach(foodboi => {
                if (!foodboi.active || this.scene.carryingFoodbois.has(foodboi)) return;
                
                const distance = Phaser.Math.Distance.Between(
                    this.sprite.x, this.sprite.y,
                    foodboi.x, foodboi.y
                );
                
                if (distance < minDistance) {
                    minDistance = distance;
                    nearestFoodboi = foodboi;
                }
            });
            
            if (nearestFoodboi) {
                this.currentTarget = nearestFoodboi;
                const angle = Phaser.Math.Angle.Between(
                    this.sprite.x, this.sprite.y,
                    nearestFoodboi.x, nearestFoodboi.y
                );
                
                // Calculate target velocity
                const targetVelocity = {
                    x: Math.cos(angle) * this.searchSpeed,
                    y: Math.sin(angle) * this.searchSpeed
                };
                
                // Gradually adjust velocity towards target
                this.velocity.x += (targetVelocity.x - this.velocity.x) * this.acceleration;
                this.velocity.y += (targetVelocity.y - this.velocity.y) * this.acceleration;
            } else {
                // If no target, gradually slow down
                this.velocity.x *= (1 - this.deceleration);
                this.velocity.y *= (1 - this.deceleration);
            }
            
            // Apply velocity
            this.sprite.x += this.velocity.x * (1/60);
            this.sprite.y += this.velocity.y * (1/60);
            
            // Face movement direction
            this.sprite.rotation = Math.atan2(this.velocity.y, this.velocity.x);
            
            // Keep within world bounds
            const padding = 100;
            if (this.sprite.x < padding) {
                this.sprite.x = padding;
                this.velocity.x = Math.abs(this.velocity.x) * 0.5; // Bounce off wall
                this.currentTarget = null;
            }
            if (this.sprite.x > 16000 - padding) {
                this.sprite.x = 16000 - padding;
                this.velocity.x = -Math.abs(this.velocity.x) * 0.5; // Bounce off wall
                this.currentTarget = null;
            }
            if (this.sprite.y < padding) {
                this.sprite.y = padding;
                this.velocity.y = Math.abs(this.velocity.y) * 0.5; // Bounce off wall
                this.currentTarget = null;
            }
            if (this.sprite.y > 16000 - padding) {
                this.sprite.y = 16000 - padding;
                this.velocity.y = -Math.abs(this.velocity.y) * 0.5; // Bounce off wall
                this.currentTarget = null;
            }
            
            // Attract and consume nearby food
            this.scene.foodbois.forEach(foodboi => {
                if (!foodboi.active || this.scene.carryingFoodbois.has(foodboi)) return;
                
                const distance = Phaser.Math.Distance.Between(
                    this.sprite.x, this.sprite.y,
                    foodboi.x, foodboi.y
                );
                
                if (distance < this.attractionRadius) {
                    // Calculate attraction force with stronger pull at closer distances
                    const force = this.attractionForce * Math.pow(1 - distance / this.attractionRadius, 2);
                    const angle = Phaser.Math.Angle.Between(
                        foodboi.x, foodboi.y,
                        this.sprite.x, this.sprite.y
                    );
                    
                    // Apply force to foodboi
                    foodboi.x += Math.cos(angle) * force * (1/60);
                    foodboi.y += Math.sin(angle) * force * (1/60);
                    
                    // Consume if very close
                    if (distance < 30) {
                        this.consumeFoodboi(foodboi);
                    }
                }
            });
            
            // Check if energy target reached
            if (this.energyCollected >= this.energyTarget) {
                this.isReturning = true;
                this.triggerGlow(0xffff00);
            }
        }
    }

    consumeFoodboi(foodboi) {
        // Remove the foodboi
        this.scene.foodbois = this.scene.foodbois.filter(f => f !== foodboi);
        foodboi.destroy();
        
        // Add energy (foodboi size affects energy value)
        const energyGain = Math.floor(GameConfig.FOODBOI.BASE_ENERGY * (foodboi.size / 0.3));
        this.energyCollected += energyGain;
        
        // Trigger consumption effect
        this.triggerConsumptionEffect();
    }

    triggerConsumptionEffect() {
        // Create particle effect
        const particles = this.scene.add.particles(0, 0, 'foodbb', {
            x: this.sprite.x,
            y: this.sprite.y,
            speed: { min: 50, max: 100 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.4, end: 0 },
            lifespan: 500,
            quantity: 2,
            blendMode: 'ADD',
            emitting: false
        });
        
        // Emit particles
        particles.explode(10);
        
        // Remove particles after animation
        this.scene.time.delayedCall(500, () => {
            particles.destroy();
        });
    }

    triggerGlow(color) {
        // Create a temporary glow effect
        const glow = this.scene.add.sprite(this.sprite.x, this.sprite.y, 'consumer');
        glow.setScale(this.sprite.scale * 1.2);
        glow.setTint(color);
        glow.setAlpha(0.8);
        
        // Fade out and destroy
        this.scene.tweens.add({
            targets: glow,
            alpha: 0,
            scale: this.sprite.scale * 1.5,
            duration: 500,
            onComplete: () => {
                glow.destroy();
            }
        });
    }

    destroy() {
        this.sprite.destroy();
        this.glow.destroy();
    }
} 
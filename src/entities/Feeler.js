import { BaseEntity } from './BaseEntity';
import { GameConfig } from '../config/gameConfig';

export class Feeler extends BaseEntity {
    constructor(scene, x, y) {
        console.log('Initializing Feeler...');
        super(scene, x, y, 'feeler', GameConfig.FEELER);
        console.log('Feeler config:', GameConfig.FEELER);
        
        this.sprite.setScale(GameConfig.FEELER.SCALE);
        console.log('Feeler scale set to:', GameConfig.FEELER.SCALE);
        
        // Set up rotation
        this.sprite.rotationSpeed = Phaser.Math.FloatBetween(
            GameConfig.FEELER.ROTATION_SPEED.MIN,
            GameConfig.FEELER.ROTATION_SPEED.MAX
        );
        
        // Set up orbital properties
        this.orbitRadius = Phaser.Math.FloatBetween(
            GameConfig.FEELER.ORBIT_RADIUS.MIN,
            GameConfig.FEELER.ORBIT_RADIUS.MAX
        );
        this.orbitSpeed = Phaser.Math.FloatBetween(
            GameConfig.FEELER.ORBIT_SPEED.MIN,
            GameConfig.FEELER.ORBIT_SPEED.MAX
        );
        // Randomly choose orbit direction
        this.orbitSpeed *= Math.random() < 0.5 ? 1 : -1;
        // Start at random position on orbit
        this.orbitAngle = Math.random() * Math.PI * 2;
        
        // Sucking properties
        this.isSucking = false;
        this.suckRadius = GameConfig.FEELER.SUCK_RADIUS;
        this.suckForce = GameConfig.FEELER.SUCK_FORCE;
        
        // Energy tracking
        this.energy = 0;
        this.energyThreshold = 50; // Energy needed to create an ultrabb
        
        // Visual feedback for sucking
        this.suckEffect = scene.add.circle(0, 0, this.suckRadius, 0x00ff00, 0.1);
        this.suckEffect.setVisible(false);
        console.log('Feeler initialization complete');
    }

    update(nuclegg) {
        super.update();
        
        // Update rotation
        this.sprite.rotation += this.sprite.rotationSpeed * (1/60);
        
        // Update orbital position
        this.orbitAngle += this.orbitSpeed * (1/60);
        this.sprite.x = nuclegg.sprite.x + Math.cos(this.orbitAngle) * this.orbitRadius;
        this.sprite.y = nuclegg.sprite.y + Math.sin(this.orbitAngle) * this.orbitRadius;
        
        // Update suck effect position
        this.suckEffect.x = this.sprite.x;
        this.suckEffect.y = this.sprite.y;
        
        // Handle sucking behavior
        if (this.isSucking) {
            this.applySuckForce();
        }
        
        // Check if we have enough energy to create an ultrabb
        if (this.energy >= this.energyThreshold) {
            this.createUltrabb();
            this.energy -= this.energyThreshold;
        }
    }

    applySuckForce() {
        // Suck foodbbs
        this.scene.foodbbs.forEach(foodbb => {
            if (!foodbb.active) return;
            
            const distance = Phaser.Math.Distance.Between(
                this.sprite.x, this.sprite.y,
                foodbb.x, foodbb.y
            );
            
            if (distance < this.suckRadius) {
                const angle = Phaser.Math.Angle.Between(
                    foodbb.x, foodbb.y,
                    this.sprite.x, this.sprite.y
                );
                
                // Increase force based on distance (stronger pull when closer)
                const force = this.suckForce * (1 - Math.pow(distance / this.suckRadius, 2)) * 5;
                foodbb.x += Math.cos(angle) * force;
                foodbb.y += Math.sin(angle) * force;
                
                // Consume foodbb if very close
                if (distance < 20) {
                    this.consumeFoodbb(foodbb);
                }
            }
        });
        
        // Suck foodbois
        this.scene.foodbois.forEach(foodboi => {
            if (!foodboi.active) return;
            
            const distance = Phaser.Math.Distance.Between(
                this.sprite.x, this.sprite.y,
                foodboi.x, foodboi.y
            );
            
            if (distance < this.suckRadius) {
                const angle = Phaser.Math.Angle.Between(
                    foodboi.x, foodboi.y,
                    this.sprite.x, this.sprite.y
                );
                
                // Increase force based on distance (stronger pull when closer)
                const force = this.suckForce * (1 - Math.pow(distance / this.suckRadius, 2)) * 5;
                foodboi.x += Math.cos(angle) * force;
                foodboi.y += Math.sin(angle) * force;
            }
        });
    }

    consumeFoodbb(foodbb) {
        // Remove the foodbb
        this.scene.foodbbs = this.scene.foodbbs.filter(f => f !== foodbb);
        foodbb.destroy();
        
        // Add energy
        this.energy += 2;
        
        // Trigger yellow glow effect like the Nuclegg
        this.triggerGlow(0xffff00, 0.8);
    }

    createUltrabb() {
        // Create an ultrabb at the Feeler's position
        const ultrabb = this.scene.physics.add.sprite(this.sprite.x, this.sprite.y, 'Ultrabb1');
        ultrabb.setScale(0.6);
        this.scene.ultrabbs.push(ultrabb);
        
        // Trigger a green glow effect
        this.triggerGlow(0x00ff00, 0.8);
    }

    toggleSuck() {
        this.isSucking = !this.isSucking;
        this.suckEffect.setVisible(this.isSucking);
        
        // Visual feedback
        if (this.isSucking) {
            this.triggerGlow(0x00ff00, 0.5); // Green glow when sucking
        } else {
            this.triggerGlow(0xffffff, 0.2); // White glow when not sucking
        }
    }

    destroy() {
        if (this.suckEffect) {
            this.suckEffect.destroy();
        }
        super.destroy();
    }
} 
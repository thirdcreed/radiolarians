import { BaseEntity } from './BaseEntity';
import { GameConfig } from '../config/gameConfig';

export class Enemy extends BaseEntity {
    constructor(scene, x, y) {
        super(scene, x, y, 'enemy', {
            SCALE: 0.1
        });
        
        // Set up movement properties
        this.speed = 50;
        this.health = 100;
        
        // Calculate direction to nuclegg
        const angle = Math.atan2(
            scene.nuclegg.sprite.y - y,
            scene.nuclegg.sprite.x - x
        );
        this.direction = angle;
        
        // Set up rotation to face movement direction
        this.sprite.rotation = angle;

        // Add permanent red glow
        this.glow.setTint(0xff0000);
        this.glow.setAlpha(0.3);
    }

    update() {
        super.update();
        
        if (!this.sprite.active) return;
        
        // Move towards nuclegg
        const dx = Math.cos(this.direction) * this.speed * (1/60);
        const dy = Math.sin(this.direction) * this.speed * (1/60);
        this.sprite.x += dx;
        this.sprite.y += dy;
        
        // Check if reached nuclegg
        const distanceToNuclegg = Phaser.Math.Distance.Between(
            this.sprite.x, this.sprite.y,
            this.scene.nuclegg.sprite.x, this.scene.nuclegg.sprite.y
        );
        
        if (distanceToNuclegg < 30) {
            // Damage nuclegg
            this.scene.nuclegg.takeDamage(100); // Deal 100 damage
            this.destroy();
        }
    }

    takeDamage(amount) {
        this.health -= amount;
        this.triggerGlow(0xff0000, 0.8); // Brighter red glow for damage
        
        if (this.health <= 0) {
            this.destroy();
        }
    }
} 
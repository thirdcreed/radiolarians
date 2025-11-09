import { BaseEntity } from './BaseEntity';
import { GameConfig } from '../config/gameConfig';

export class Nuclegg extends BaseEntity {
    constructor(scene, x, y) {
        super(scene, x, y, 'nuclegg', { SCALE: GameConfig.NUCLEGG.SCALE });
        
        // Set up health
        this.maxHealth = 1000;
        this.health = this.maxHealth;
        this.healingRate = 1;
        this.defenseRating = 5;
        this.isAutoHealing = true;
        
        // MotherRadio evolution properties
        this.isMotherRadio = false;
        this.capturedBeholders = new Set();
        
        // Create Nuclegg label
        const radius = 150;
        const angle = (5 * Math.PI / 4); // Position where number 1 was
        this.label = scene.add.text(0, 0, `2a. Nuclegg (${this.health}/${this.maxHealth})`, {
            fontSize: '24px',
            fontFamily: 'Libre Baskerville',
            color: '#2C1810',
            fontStyle: 'italic',
            resolution: 2, // Increase resolution for better text rendering
            padding: { x: 2, y: 2 } // Add padding to prevent text clipping
        });
        this.label.setOrigin(0.5);
        this.label.setDepth(1000);
        // Enable text smoothing
        this.label.setStyle({ 
            fontFamily: 'Libre Baskerville',
            fontSize: '24px',
            fontStyle: 'italic',
            color: '#2C1810',
            stroke: '#2C1810',
            strokeThickness: 0.5,
            resolution: 2
        });

        // Set up healing timer
        this.healTimer = scene.time.addEvent({
            delay: 1000, // 1 second
            callback: this.heal,
            callbackScope: this,
            loop: true
        });
    }

    update() {
        super.update();
        
        if (this.sprite && this.sprite.active) {
            // Update label position with rounded coordinates
            const radius = 150;
            const angle = (5 * Math.PI / 4);
            const x = Math.round(this.sprite.x + Math.cos(angle) * radius + 40);
            const y = Math.round(this.sprite.y + Math.sin(angle) * radius);
            this.label.setPosition(x, y);
            
            // Update label text with evolution status
            const evolutionStatus = this.isMotherRadio ? " (MotherRadio)" : "";
            this.label.setText(`2a. Nuclegg${evolutionStatus} (${Math.ceil(this.health)}/${this.maxHealth})`);
            
            // Check for MotherRadio evolution
            this.checkMotherRadioEvolution();
        }
    }

    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        this.triggerGlow(0xff0000, 0.8); // Red glow for damage
        
        if (this.health <= 0) {
            this.scene.showGameOver();
        }
    }

    heal() {
        if (this.health < this.maxHealth && this.isAutoHealing) {
            this.health = Math.min(this.maxHealth, this.health + this.healingRate);
            
            // Trigger a subtle green glow when healing
            if (this.health % 10 === 0) { // Only trigger glow every 10 HP to avoid too many effects
                this.triggerGlow(0x00ff00, 0.3); // Subtle green glow for healing
            }
        }
    }

    addCapturedBeholder(beholder) {
        this.capturedBeholders.add(beholder);
        this.checkMotherRadioEvolution();
    }

    checkMotherRadioEvolution() {
        if (this.isMotherRadio) return; // Already evolved

        const hasEnoughHonkers = this.scene.honkers.length >= GameConfig.NUCLEGG.MOTHER_RADIO.REQUIRED_HONKERS;
        const hasEnoughBeholders = this.capturedBeholders.size >= GameConfig.NUCLEGG.MOTHER_RADIO.REQUIRED_BEHOLDERS;

        if (hasEnoughHonkers && hasEnoughBeholders) {
            this.evolveToMotherRadio();
        }
    }

    evolveToMotherRadio() {
        this.isMotherRadio = true;
        
        // Apply evolution effects
        const effects = GameConfig.NUCLEGG.MOTHER_RADIO.EVOLUTION_EFFECTS;
        this.maxHealth *= effects.HEALTH_MULTIPLIER;
        this.health = this.maxHealth;
        this.healingRate *= effects.HEALING_RATE_MULTIPLIER;
        
        // Change sprite to MotherRadio
        const currentX = this.sprite.x;
        const currentY = this.sprite.y;
        this.sprite.destroy();
        this.sprite = this.scene.add.sprite(currentX, currentY, 'motherRadio');
        this.sprite.setScale(GameConfig.NUCLEGG.SCALE);
        
        // Add spinning animation
        this.scene.tweens.add({
            targets: this.sprite,
            angle: 360,
            duration: 10000, // 10 seconds per rotation
            repeat: -1,
            ease: 'Linear'
        });
        
        // Add pulsing animation
        this.scene.tweens.add({
            targets: this.sprite,
            scale: GameConfig.NUCLEGG.SCALE * 1.1,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // Visual feedback
        this.triggerGlow(0x00ffff, 1.0, 2000); // Cyan glow for evolution
        
        // Create evolution particles
        const particles = this.scene.add.particles(0, 0, 'nuclegg', {
            x: this.sprite.x,
            y: this.sprite.y,
            speed: { min: 100, max: 200 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.4, end: 0 },
            lifespan: 2000,
            quantity: 2,
            blendMode: 'ADD',
            emitting: true
        });

        // Create color particles
        const colorParticles = this.scene.add.particles(0, 0, 'nuclegg', {
            x: this.sprite.x,
            y: this.sprite.y,
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.2, end: 0 },
            lifespan: 1500,
            quantity: 4,
            tint: [0x00ffff, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff],
            blendMode: 'ADD',
            emitting: true
        });

        // Clean up particles after animation
        this.scene.time.delayedCall(2000, () => {
            particles.destroy();
            colorParticles.destroy();
        });
    }

    destroy() {
        // Clean up the healing timer
        if (this.healTimer) {
            this.healTimer.destroy();
        }
        
        // Clean up label
        if (this.label) {
            this.label.destroy();
        }
        
        super.destroy();
    }
} 
import { GameConfig } from '../config/gameConfig';

export class Bigboi {
    constructor(scene, x, y) {
        this.scene = scene;
        this.sprite = scene.physics.add.sprite(x, y, 'foodboi1'); // Using foodboi1 as base sprite
        this.sprite.setScale(GameConfig.FOODBOI.SCALE.MAX * 3); // 3x bigger than max foodboi
        
        // Movement properties
        this.direction = Phaser.Math.Between(0, 360);
        this.speed = GameConfig.FOODBOI.SPEED * 0.7; // Slightly slower than regular foodbois
        this.hasEnteredScreen = false;
        
        // Capture properties
        this.isBeingCaptured = false;
        this.capturingUltrabbs = new Set();
    }

    update() {
        if (!this.sprite.active) return;

        // If being captured by ultrabbs, move towards nuclegg
        if (this.isBeingCaptured) {
            const angle = Phaser.Math.Angle.Between(
                this.sprite.x, this.sprite.y,
                this.scene.nuclegg.sprite.x, this.scene.nuclegg.sprite.y
            );
            
            this.sprite.x += Math.cos(angle) * this.speed * (1/60);
            this.sprite.y += Math.sin(angle) * this.speed * (1/60);
            
            // Check if reached nuclegg
            const distanceToNuclegg = Phaser.Math.Distance.Between(
                this.sprite.x, this.sprite.y,
                this.scene.nuclegg.sprite.x, this.scene.nuclegg.sprite.y
            );
            
            if (distanceToNuclegg < 30) {
                // Give energy and destroy
                this.scene.energy += 300;
                this.scene.nuclegg.triggerGlow(0xffff00);
                this.destroy();
                return;
            }
        } else {
            // Normal movement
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

    addCapturingUltrabb(ultrabb) {
        this.capturingUltrabbs.add(ultrabb);
        if (this.capturingUltrabbs.size >= 8) {
            this.isBeingCaptured = true;
        }
    }

    removeCapturingUltrabb(ultrabb) {
        this.capturingUltrabbs.delete(ultrabb);
        if (this.capturingUltrabbs.size < 8) {
            this.isBeingCaptured = false;
        }
    }

    destroy() {
        // Remove from all capturing ultrabbs
        this.capturingUltrabbs.forEach(ultrabb => {
            if (ultrabb.onBigboiDestroyed) {
                ultrabb.onBigboiDestroyed(this);
            }
        });
        this.capturingUltrabbs.clear();
        this.sprite.destroy();
    }
} 
export class BaseEntity {
    constructor(scene, x, y, texture, config) {
        this.sprite = scene.physics.add.sprite(x, y, texture);
        this.sprite.setScale(config.SCALE);
        this.scene = scene;
        this.config = config;
        
        // Add glow effect
        this.glow = scene.add.sprite(x, y, texture);
        this.glow.setScale(config.SCALE * 1.1);
        this.glow.setAlpha(0);
        this.glow.setBlendMode(Phaser.BlendModes.ADD);
    }

    update() {
        if (this.sprite.active) {
            this.glow.x = this.sprite.x;
            this.glow.y = this.sprite.y;
            this.glow.rotation = this.sprite.rotation;
        }
    }

    triggerGlow(color, intensity = 0.8, duration = 200) {
        this.glow.setTint(color);
        this.scene.tweens.add({
            targets: this.glow,
            alpha: intensity,
            duration: duration,
            yoyo: true,
            onComplete: () => {
                this.glow.setAlpha(0);
            }
        });
    }

    destroy() {
        if (this.sprite.body) {
            this.sprite.body.enable = false;
            this.sprite.body.stop();
            this.sprite.body.destroy();
        }
        this.sprite.setActive(false);
        this.sprite.setVisible(false);
        this.sprite.destroy();
        this.glow.destroy();
    }
} 
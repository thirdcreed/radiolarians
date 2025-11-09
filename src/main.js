import Phaser from 'phaser';
import { MainScene } from './scenes/MainScene';

const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    physics: {
        default: 'arcade',
        arcade: {
            debug: false
        }
    },
    scene: MainScene,
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    pixelArt: true,
    roundPixels: true,
    antialias: true,
    antialiasGL: true,
    render: {
        pixelArt: true,
        antialias: true,
        roundPixels: true,
        antialiasGL: true,
        powerPreference: 'high-performance'
    }
};

const game = new Phaser.Game(config);

// Handle window resize
window.addEventListener('resize', () => {
    game.scale.resize(window.innerWidth, window.innerHeight);
}); 
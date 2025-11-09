import { GameConfig } from '../config/gameConfig';
import { Nuclegg } from '../entities/Nuclegg';
import { Honker } from '../entities/Honker';
import { Beholder } from '../entities/Beholder';
import { Enemy } from '../entities/Enemy';
import { Spiko } from '../entities/Spiko';
import { UIManager } from '../utils/UIManager';
import { NucleggContext } from '../utils/NucleggContext';
import { Consumer } from '../entities/Consumer';
import { Bigboi } from '../entities/Bigboi';
import { ConsumerContext } from '../utils/ConsumerContext';
import { SpikoContext } from '../utils/SpikoContext';
import { MultiUnitContext } from '../utils/MultiUnitContext';
import { Feeler } from '../entities/Feeler';
import { FeelerContext } from '../utils/FeelerContext';

export class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });
        this.foodbbs = [];
        this.foodbois = [];
        this.bigbois = [];
        this.nuclegg = null;
        this.energy = GameConfig.INITIAL_ENERGY;
        this.carryingFoodbois = new Map();
        this.gatheringFoodbois = new Map();
        this.honkers = [];
        this.beholders = [];
        this.enemies = [];
        this.spikos = [];
        this.consumers = [];
        this.ultrabbs = [];
        this.feelers = [];
        
        // Panning properties
        this.isPanning = false;
        this.panStart = { x: 0, y: 0 };
        this.cameraStart = { x: 0, y: 0 };

        // Selection properties
        this.selectedUnits = new Set();
        this.isSelecting = false;
        this.selectionStart = { x: 0, y: 0 };
        this.selectionRect = null;
        this.selectionHighlights = new Map();

        // Game over properties
        this.isGameOver = false;

        // Add command context
        this.commandContext = null;
    }

    preload() {
        // Load our actual radiolarian images
        this.load.image('foodbb', 'images/foodbb.png');
        this.load.image('foodboi1', 'images/Foodbois1.png');
        this.load.image('foodboi2', 'images/Foodbois2.png');
        this.load.image('nuclegg', 'images/nuclegg.png');
        this.load.image('motherRadio', 'images/MotherRadio.png');
        this.load.image('beholder', 'images/Beholder.png');
        this.load.image('enemy', 'images/Spiko.png');
        this.load.image('consumer', 'images/consumer.png');
        this.load.image('Ultrabb1', 'images/Ultrabb1.png');
        this.load.image('Ultrabb2', 'images/Ultrabb2.png');
        this.load.image('feeler', 'images/feeler.png');
        console.log('Loading feeler image...');
        
        // Load all honker types
        for (let i = 1; i <= 10; i++) {
            this.load.image(`honker${i}`, `images/Honker${i}.png`);
        }

        // Try to load background music
        try {
            this.load.audio('backgroundMusic', 'audio/low-bits.mp3');
        } catch (error) {
            console.log('Could not load background music:', error);
        }
    }

    create() {
        // Set background color to off-white (old paper color)
        this.cameras.main.setBackgroundColor('#F5F0E1');
        
        // Add background music if available
        try {
            if (this.cache.audio.exists('backgroundMusic')) {
                this.backgroundMusic = this.sound.add('backgroundMusic', {
                    volume: 0.5,
                    loop: true
                });
                this.backgroundMusic.play();
            }
        } catch (error) {
            console.log('Could not play background music:', error);
        }
        
        // Add secret energy cheat
        this.input.keyboard.on('keydown-E', (event) => {
            if (event.ctrlKey && event.shiftKey) {
                this.energy += 1000;
                // Add a subtle visual feedback
                this.nuclegg.triggerGlow(0xffff00, 0.8);
            }
        });
        
        // Add a subtle paper texture
        const paperTexture = this.add.graphics();
        paperTexture.fillStyle(0x000000, 0.02);
        for (let i = 0; i < 1000; i++) {
            const x = Phaser.Math.Between(0, 16000);
            const y = Phaser.Math.Between(0, 16000);
            const size = Phaser.Math.Between(1, 3);
            paperTexture.fillCircle(x, y, size);
        }
        paperTexture.setDepth(-1); // Ensure it's behind everything
        
        // Set up camera
        this.cameras.main.setZoom(GameConfig.CAMERA_ZOOM);
        
        // Set world bounds to be much larger
        this.physics.world.setBounds(0, 0, 16000, 16000);
        
        // Set camera bounds to match world bounds
        this.cameras.main.setBounds(0, 0, 16000, 16000);
        
        // Create nuclegg in the center of the world
        this.nuclegg = new Nuclegg(this, 8000, 8000);
        this.add.existing(this.nuclegg);
        
        // Center camera on nuclegg
        this.cameras.main.centerOn(this.nuclegg.sprite.x, this.nuclegg.sprite.y);
        
        // Create initial foodbois and bigbois across the map
        for (let i = 0; i < 200; i++) {
            this.createFoodboi(
                Phaser.Math.Between(100, 15900),
                Phaser.Math.Between(100, 15900),
                true
            );
        }

        // Create initial bigbois (much fewer than foodbois)
        for (let i = 0; i < 20; i++) {
            this.createBigboi(
                Phaser.Math.Between(100, 15900),
                Phaser.Math.Between(100, 15900),
                true
            );
        }

        // Create initial beholders across the map
        for (let i = 0; i < 10; i++) {
            this.createBeholder(
                Phaser.Math.Between(100, 15900),
                Phaser.Math.Between(100, 15900)
            );
        }

        // Set up timer for continuous foodboi and bigboi spawning
        this.time.addEvent({
            delay: 5000, // Spawn new foodboi every 5 seconds
            callback: () => {
                // Spawn foodboi at random edge of the map
                const side = Math.floor(Math.random() * 4);
                let x, y;
                
                switch(side) {
                    case 0: // top
                        x = Phaser.Math.Between(100, 15900);
                        y = 100;
                        break;
                    case 1: // right
                        x = 15900;
                        y = Phaser.Math.Between(100, 15900);
                        break;
                    case 2: // bottom
                        x = Phaser.Math.Between(100, 15900);
                        y = 15900;
                        break;
                    case 3: // left
                        x = 100;
                        y = Phaser.Math.Between(100, 15900);
                        break;
                }
                
                this.createFoodboi(x, y, false);
            },
            callbackScope: this,
            loop: true
        });

        // Set up timer for bigboi spawning (much less frequent)
        this.time.addEvent({
            delay: 30000, // Spawn new bigboi every 30 seconds
            callback: () => {
                const side = Math.floor(Math.random() * 4);
                let x, y;
                
                switch(side) {
                    case 0: // top
                        x = Phaser.Math.Between(100, 15900);
                        y = 100;
                        break;
                    case 1: // right
                        x = 15900;
                        y = Phaser.Math.Between(100, 15900);
                        break;
                    case 2: // bottom
                        x = Phaser.Math.Between(100, 15900);
                        y = 15900;
                        break;
                    case 3: // left
                        x = 100;
                        y = Phaser.Math.Between(100, 15900);
                        break;
                }
                
                this.createBigboi(x, y, false);
            },
            callbackScope: this,
            loop: true
        });

        // Set up timer for beholder spawning (very infrequent)
        this.time.addEvent({
            delay: 120000, // Spawn new beholder every 2 minutes
            callback: () => {
                const side = Math.floor(Math.random() * 4);
                let x, y;
                
                switch(side) {
                    case 0: // top
                        x = Phaser.Math.Between(100, 15900);
                        y = 100;
                        break;
                    case 1: // right
                        x = 15900;
                        y = Phaser.Math.Between(100, 15900);
                        break;
                    case 2: // bottom
                        x = Phaser.Math.Between(100, 15900);
                        y = 15900;
                        break;
                    case 3: // left
                        x = 100;
                        y = Phaser.Math.Between(100, 15900);
                        break;
                }
                
                this.createBeholder(x, y);
            },
            callbackScope: this,
            loop: true
        });

        // Create game over screen (initially hidden)
        this.gameOverScreen = this.add.container(0, 0);
        this.gameOverScreen.setVisible(false);
        this.gameOverScreen.setScrollFactor(0);
        
        // Add black overlay
        const overlay = this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, 0x000000, 0.8);
        overlay.setOrigin(0);
        this.gameOverScreen.add(overlay);
        
        // Add game over text
        const gameOverText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 'GAME OVER', {
            fontSize: '64px',
            fontFamily: 'Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6
        });
        gameOverText.setOrigin(0.5);
        this.gameOverScreen.add(gameOverText);
        
        // Add restart text
        const restartText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 80, 'Press R to Restart', {
            fontSize: '32px',
            fontFamily: 'Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        });
        restartText.setOrigin(0.5);
        this.gameOverScreen.add(restartText);

        // Set up input handling
        this.input.on('pointerdown', (pointer) => {
            if (this.gameOverScreen.visible) return;
            
            if (this.input.keyboard.addKey('SPACE').isDown) {
                this.isPanning = true;
                this.panStart = { x: pointer.x, y: pointer.y };
                this.cameraStart = { 
                    x: this.cameras.main.scrollX,
                    y: this.cameras.main.scrollY
                };
                document.body.style.cursor = 'grabbing';
            } else {
                // Start selection rectangle
                this.isSelecting = true;
                
                // Get initial world position
                const worldPoint = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                this.selectionStart = { x: worldPoint.x, y: worldPoint.y };
                
                // Create selection rectangle
                if (this.selectionRect) {
                    this.selectionRect.destroy();
                }

                // Create a container for the selection box
                this.selectionRect = this.add.container(0, 0);
                this.selectionRect.setDepth(9999);

                // Create the fill rectangle at world position
                const fill = this.add.rectangle(
                    worldPoint.x, worldPoint.y, 0, 0,
                    0x00ff00, 0.3
                );
                fill.setOrigin(0, 0);

                // Create the border rectangle at world position
                const border = this.add.rectangle(
                    worldPoint.x, worldPoint.y, 0, 0,
                    0xffffff, 0
                );
                border.setOrigin(0, 0);
                border.setStrokeStyle(4, 0xffffff);

                // Add both to the container
                this.selectionRect.add([fill, border]);
            }
        });

        // Add pointer out handler
        this.input.on('gameout', () => {
            if (this.isSelecting) {
                this.isSelecting = false;
                if (this.selectionRect) {
                    this.selectionRect.destroy();
                    this.selectionRect = null;
                }
            }
        });

        this.input.on('pointermove', (pointer) => {
            if (this.isPanning) {
                const dx = (this.panStart.x - pointer.x) / this.cameras.main.zoom;
                const dy = (this.panStart.y - pointer.y) / this.cameras.main.zoom;
                this.cameras.main.setScroll(
                    this.cameraStart.x + dx,
                    this.cameraStart.y + dy
                );
            } else if (this.isSelecting && this.selectionRect) {
                // Get current pointer position in world coordinates
                const currentWorld = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                
                // Calculate rectangle dimensions in world coordinates
                const width = currentWorld.x - this.selectionStart.x;
                const height = currentWorld.y - this.selectionStart.y;
                
                // Update both rectangles
                const [fill, border] = this.selectionRect.list;
                fill.setSize(Math.abs(width), Math.abs(height));
                border.setSize(Math.abs(width), Math.abs(height));

                // Position both rectangles in world coordinates
                const x = Math.min(this.selectionStart.x, currentWorld.x);
                const y = Math.min(this.selectionStart.y, currentWorld.y);
                fill.setPosition(x, y);
                border.setPosition(x, y);

                console.log('Selection updated:', width, height);
            }
        });

        this.input.on('pointerup', (pointer) => {
            if (this.isPanning) {
                this.isPanning = false;
                document.body.style.cursor = this.input.keyboard.addKey('SPACE').isDown ? 'grab' : 'default';
            } else if (this.isSelecting) {
                this.isSelecting = false;
                
                // Get end position in world coordinates
                const endWorld = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                console.log('Selection ended at:', endWorld.x, endWorld.y);
                
                // If the selection rectangle is very small, treat it as a single click
                if (Math.abs(endWorld.x - this.selectionStart.x) < 5 && 
                    Math.abs(endWorld.y - this.selectionStart.y) < 5) {
                    this.selectUnit(endWorld.x, endWorld.y);
                } else {
                    // Select units within the rectangle
                    this.selectUnitsInRect(this.selectionStart, endWorld);
                }
                
                // Remove selection rectangle
                if (this.selectionRect) {
                    this.selectionRect.destroy();
                    this.selectionRect = null;
                }
            }
        });

        // Add camera scroll event listener
        this.cameras.main.on('scroll', () => {
            if (this.isSelecting && this.selectionRect) {
                // Update selection rectangle position based on camera scroll
                const [fill, border] = this.selectionRect.list;
                const width = fill.width;
                const height = fill.height;
                
                // Get the world position of the selection start
                const startWorld = this.cameras.main.getWorldPoint(
                    this.selectionStart.x, this.selectionStart.y
                );
                
                // Convert back to screen coordinates
                const startScreen = this.cameras.main.getScreenPoint(
                    startWorld.x, startWorld.y
                );
                
                // Update positions
                fill.setPosition(startScreen.x, startScreen.y);
                border.setPosition(startScreen.x, startScreen.y);
            }
        });

        // Add space key listener for cursor change
        this.input.keyboard.on('keydown-SPACE', () => {
            if (!this.isPanning) {
                document.body.style.cursor = 'grab';
            }
        });

        this.input.keyboard.on('keyup-SPACE', () => {
            if (!this.isPanning) {
                document.body.style.cursor = 'default';
            }
        });

        // Set up enemy spawn key
        this.input.keyboard.on('keydown-T', () => {
            if (!this.gameOverScreen.visible) {
                this.spawnEnemy();
            }
        });

        // Set up restart key
        const restartKey = this.input.keyboard.addKey('R');
        restartKey.on('down', () => {
            console.log('R key pressed');
            console.log('Game over screen visible:', this.gameOverScreen.visible);
            if (this.gameOverScreen.visible) {
                console.log('Starting game restart...');
                
                // Clean up all particles
                this.children.list.forEach(child => {
                    if (child.type === 'ParticleEmitter' || child.type === 'ParticleManager') {
                        console.log('Destroying particle effect:', child.type);
                        child.destroy();
                    }
                });
                
                // Force remove all particles from the scene
                this.children.removeAll(true);
                
                // Reset game state
                this.energy = GameConfig.INITIAL_ENERGY;
                console.log('Energy reset to:', this.energy);
                
                // Clear all entities
                console.log('Cleaning up entities...');
                console.log('Foodbbs count:', this.foodbbs.length);
                console.log('Foodbois count:', this.foodbois.length);
                console.log('Honkers count:', this.honkers.length);
                console.log('Beholders count:', this.beholders.length);
                console.log('Enemies count:', this.enemies.length);
                
                this.foodbbs.forEach(bb => bb.destroy());
                this.foodbois.forEach(f => f.destroy());
                this.honkers.forEach(h => h.destroy());
                this.beholders.forEach(b => b.destroy());
                this.enemies.forEach(e => e.destroy());
                this.spikos.forEach(s => s.destroy());
                
                this.foodbbs = [];
                this.foodbois = [];
                this.honkers = [];
                this.beholders = [];
                this.enemies = [];
                this.spikos = [];
                this.carryingFoodbois.clear();
                this.gatheringFoodbois.clear();
                
                console.log('All entities cleared');
                
                // Hide game over screen
                this.gameOverScreen.setVisible(false);
                console.log('Game over screen hidden');
                
                // Reset camera
                this.cameras.main.setScroll(0, 0);
                this.cameras.main.setZoom(GameConfig.CAMERA_ZOOM);
                console.log('Camera reset');
                
                // Recreate nuclegg
                if (this.nuclegg) {
                    console.log('Destroying old nuclegg');
                    this.nuclegg.destroy();
                }
                console.log('Creating new nuclegg');
                this.nuclegg = new Nuclegg(this, 8000, 8000);
                
                // Center camera on nuclegg
                this.cameras.main.centerOn(this.nuclegg.sprite.x, this.nuclegg.sprite.y);
                
                // Create initial foodbois
                console.log('Creating initial foodbois');
                for (let i = 0; i < 200; i++) {
                    this.createFoodboi(
                        Phaser.Math.Between(100, 15900),
                        Phaser.Math.Between(100, 15900),
                        true
                    );
                }
                
                // Restart timers
                console.log('Restarting timers');
                this.time.addEvent({
                    delay: 2000,
                    callback: this.updateFoodboiDirections,
                    callbackScope: this,
                    loop: true
                });

                this.time.addEvent({
                    delay: GameConfig.PASSIVE_ENERGY_INTERVAL,
                    callback: () => {
                        this.energy += GameConfig.PASSIVE_ENERGY_RATE;
                        this.nuclegg.triggerGlow(0xffff00, 0.4);
                    },
                    callbackScope: this,
                    loop: true
                });
                
                // Resume game
                console.log('Resuming game');
                this.isGameOver = false;
                console.log('Restart complete');
            } else {
                console.log('Restart ignored - game over screen not visible');
            }
        });

        // Create UI
        this.ui = new UIManager(this);

        // Set up timer for foodboi direction changes
        this.time.addEvent({
            delay: 2000,
            callback: this.updateFoodboiDirections,
            callbackScope: this,
            loop: true
        });

        // Set up timer for passive energy generation
        this.time.addEvent({
            delay: GameConfig.PASSIVE_ENERGY_INTERVAL,
            callback: () => {
                this.energy += GameConfig.PASSIVE_ENERGY_RATE;
                this.nuclegg.triggerGlow(0xffff00, 0.4);
            },
            callbackScope: this,
            loop: true
        });

        // Add consumer spawn key
        this.input.keyboard.on('keydown-C', () => {
            if (!this.gameOverScreen.visible && this.energy >= 150) {
                this.energy -= 150;
                this.createConsumer();
            }
        });

        // Add Feeler spawn key
        this.input.keyboard.on('keydown-F', () => {
            console.log('F key pressed');
            if (!this.gameOverScreen.visible && this.energy >= GameConfig.FEELER.BASE_COST) {
                console.log('Creating Feeler, energy:', this.energy);
                this.energy -= GameConfig.FEELER.BASE_COST;
                this.createFeeler();
            } else {
                console.log('Cannot create Feeler:', {
                    gameOver: this.gameOverScreen.visible,
                    energy: this.energy,
                    required: GameConfig.FEELER.BASE_COST
                });
            }
        });
    }

    createFoodboi(x = null, y = null, hasEnteredScreen = false) {
        if (x === null || y === null) {
            // Randomly choose a side to spawn from
            const side = Math.floor(Math.random() * 4);
            switch(side) {
                case 0: // top
                    x = Phaser.Math.Between(50, 750);
                    y = -50;
                    break;
                case 1: // right
                    x = 850;
                    y = Phaser.Math.Between(50, 550);
                    break;
                case 2: // bottom
                    x = Phaser.Math.Between(50, 750);
                    y = 650;
                    break;
                case 3: // left
                    x = -50;
                    y = Phaser.Math.Between(50, 550);
                    break;
            }
        }
        
        const isFoodboi2 = Math.random() < 0.85;
        const foodboi = this.physics.add.sprite(x, y, isFoodboi2 ? 'foodboi2' : 'foodboi1');
        
        const size = Phaser.Math.FloatBetween(
            GameConfig.FOODBOI.SCALE.MIN,
            GameConfig.FOODBOI.SCALE.MAX
        );
        foodboi.setScale(size);
        foodboi.size = size;
        
        foodboi.direction = Phaser.Math.Between(0, 360);
        foodboi.speed = GameConfig.FOODBOI.SPEED;
        foodboi.hasEnteredScreen = hasEnteredScreen;
        
        this.foodbois.push(foodboi);
    }

    createFoodbb(x, y) {
        const foodbb = this.physics.add.sprite(x, y, 'foodbb');
        foodbb.setScale(0.6);
        this.foodbbs.push(foodbb);
    }

    createHonker() {
        const type = (this.honkers.length % 10) + 1;
        const honker = new Honker(this, 400, 300, type);
        this.honkers.push(honker);
    }

    createBeholder(x, y) {
        const beholder = new Beholder(this, x, y);
        this.beholders.push(beholder);
    }

    spawnEnemy() {
        // Randomly choose a side to spawn from
        const side = Math.floor(Math.random() * 4);
        let x, y;
        
        switch(side) {
            case 0: // top
                x = Phaser.Math.Between(50, 750);
                y = -50;
                break;
            case 1: // right
                x = 850;
                y = Phaser.Math.Between(50, 550);
                break;
            case 2: // bottom
                x = Phaser.Math.Between(50, 750);
                y = 650;
                break;
            case 3: // left
                x = -50;
                y = Phaser.Math.Between(50, 550);
                break;
        }
        
        const enemy = new Enemy(this, x, y);
        this.enemies.push(enemy);
    }

    spawnSpiko() {
        // Calculate spawn position near the Nuclegg
        const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        const distance = Phaser.Math.Between(100, 200); // Spawn between 100-200 units from Nuclegg
        const x = this.nuclegg.sprite.x + Math.cos(angle) * distance;
        const y = this.nuclegg.sprite.y + Math.sin(angle) * distance;
        
        const spiko = new Spiko(this, x, y);
        this.spikos.push(spiko);
    }

    createConsumer() {
        // Calculate spawn position near the Nuclegg
        const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        const distance = Phaser.Math.Between(100, 200); // Spawn between 100-200 units from Nuclegg
        const x = this.nuclegg.sprite.x + Math.sin(angle) * distance;
        const y = this.nuclegg.sprite.y + Math.cos(angle) * distance;
        
        const consumer = new Consumer(this, x, y);
        this.consumers.push(consumer);
    }

    createBigboi(x, y, hasEnteredScreen = false) {
        const bigboi = new Bigboi(this, x, y);
        bigboi.hasEnteredScreen = hasEnteredScreen;
        this.bigbois.push(bigboi);
    }

    createFeeler() {
        console.log('Creating Feeler...');
        // Calculate spawn position near the Nuclegg
        const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        const distance = Phaser.Math.Between(100, 200);
        const x = this.nuclegg.sprite.x + Math.cos(angle) * distance;
        const y = this.nuclegg.sprite.y + Math.sin(angle) * distance;
        
        const feeler = new Feeler(this, x, y);
        this.feelers.push(feeler);
        console.log('Feeler created at:', x, y);
    }

    updateFoodboiDirections() {
        this.foodbois.forEach(foodboi => {
            if (foodboi.active && !this.carryingFoodbois.has(foodboi)) {
                foodboi.direction = Phaser.Math.Between(0, 360);
            }
        });
    }

    addSelectionHighlight(unit) {
        if (!unit || !unit.sprite || !unit.sprite.active) return;
        
        // Remove existing highlight if any
        this.removeSelectionHighlight(unit);
        
        // Create highlight effect
        const highlight = this.add.circle(
            unit.sprite.x, unit.sprite.y,
            30,  // Radius
            0x00ff00,  // Green color
            0.3  // Alpha
        );
        
        // Make highlight follow the unit
        highlight.setDepth(unit.sprite.depth - 1);  // Render behind the unit
        
        // Store the highlight
        this.selectionHighlights.set(unit, highlight);
        
        // Add pulsing animation
        this.tweens.add({
            targets: highlight,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    removeSelectionHighlight(unit) {
        const highlight = this.selectionHighlights.get(unit);
        if (highlight) {
            highlight.destroy();
            this.selectionHighlights.delete(unit);
        }
    }

    clearSelectionHighlights() {
        this.selectionHighlights.forEach(highlight => highlight.destroy());
        this.selectionHighlights.clear();
    }

    selectUnitsInRect(start, end) {
        // Clear previous selection and highlights
        this.clearSelectionHighlights();
        this.selectedUnits.clear();
        
        // Get rectangle bounds
        const left = Math.min(start.x, end.x);
        const right = Math.max(start.x, end.x);
        const top = Math.min(start.y, end.y);
        const bottom = Math.max(start.y, end.y);
        
        // Helper function to check if a unit is within bounds
        const isInBounds = (unit) => {
            if (!unit || !unit.sprite || !unit.sprite.active) return false;
            const x = unit.sprite.x;
            const y = unit.sprite.y;
            return x >= left && x <= right && y >= top && y <= bottom;
        };
        
        // Check all selectable units except Nuclegg
        this.honkers.forEach(honker => {
            if (isInBounds(honker)) {
                this.selectedUnits.add(honker);
                this.addSelectionHighlight(honker);
            }
        });
        
        this.consumers.forEach(consumer => {
            if (isInBounds(consumer)) {
                this.selectedUnits.add(consumer);
                this.addSelectionHighlight(consumer);
            }
        });
        
        this.spikos.forEach(spiko => {
            if (isInBounds(spiko)) {
                this.selectedUnits.add(spiko);
                this.addSelectionHighlight(spiko);
            }
        });
        
        // Show appropriate context menu for selection
        if (this.selectedUnits.size > 0) {
            this.showSelectionContext();
        }
    }

    showSelectionContext() {
        // Hide any existing context
        if (this.commandContext) {
            this.commandContext.hide();
        }
        
        // Create new context based on selection
        if (this.selectedUnits.size === 1) {
            // Single unit selection - show unit-specific context
            const unit = Array.from(this.selectedUnits)[0];
            if (unit === this.nuclegg) {
                this.commandContext = new NucleggContext(this);
                this.commandContext.show(unit.sprite.x, unit.sprite.y, unit);
            } else if (unit instanceof Consumer) {
                this.commandContext = new ConsumerContext(this);
                this.commandContext.show(unit.sprite.x, unit.sprite.y, unit);
            } else if (unit instanceof Spiko) {
                this.commandContext = new SpikoContext(this);
                this.commandContext.show(unit.sprite.x, unit.sprite.y, unit);
            }
        } else {
            // Multi-unit selection - show common commands
            this.commandContext = new MultiUnitContext(this);
            this.commandContext.show(
                this.cameras.main.centerX,
                this.cameras.main.centerY,
                this.selectedUnits
            );
        }
    }

    selectUnit(x, y) {
        // If we're in target selection mode, don't show any context menus
        if (this.commandContext && this.commandContext.isSelectingTarget) {
            return;
        }

        // Clear previous selection and highlights
        this.clearSelectionHighlights();
        this.selectedUnits.clear();

        // Check if clicked on Nuclegg
        const distanceToNuclegg = Phaser.Math.Distance.Between(
            x, y,
            this.nuclegg.sprite.x, this.nuclegg.sprite.y
        );

        if (distanceToNuclegg < 50) {
            this.selectedUnits.add(this.nuclegg);
            this.addSelectionHighlight(this.nuclegg);
            this.showSelectionContext();
            return;
        }

        // Check if clicked on a Consumer
        let clickedConsumer = null;
        for (const consumer of this.consumers) {
            const distance = Phaser.Math.Distance.Between(
                x, y,
                consumer.sprite.x, consumer.sprite.y
            );
            if (distance < 30) {
                clickedConsumer = consumer;
                break;
            }
        }

        if (clickedConsumer) {
            this.selectedUnits.add(clickedConsumer);
            this.addSelectionHighlight(clickedConsumer);
            this.showSelectionContext();
            return;
        }

        // Check if clicked on a Spiko
        let clickedSpiko = null;
        for (const spiko of this.spikos) {
            const distance = Phaser.Math.Distance.Between(
                x, y,
                spiko.sprite.x, spiko.sprite.y
            );
            if (distance < 30) {
                clickedSpiko = spiko;
                break;
            }
        }

        if (clickedSpiko) {
            this.selectedUnits.add(clickedSpiko);
            this.addSelectionHighlight(clickedSpiko);
            this.showSelectionContext();
            return;
        }

        // Check if clicked on a Feeler
        let clickedFeeler = null;
        for (const feeler of this.feelers) {
            const distance = Phaser.Math.Distance.Between(
                x, y,
                feeler.sprite.x, feeler.sprite.y
            );
            if (distance < 30) {
                clickedFeeler = feeler;
                break;
            }
        }

        if (clickedFeeler) {
            this.selectedUnits.add(clickedFeeler);
            this.addSelectionHighlight(clickedFeeler);
            this.commandContext = new FeelerContext(this);
            this.commandContext.show(clickedFeeler.sprite.x, clickedFeeler.sprite.y, clickedFeeler);
            return;
        }

        // If clicked elsewhere, hide any open context
        if (this.commandContext) {
            this.commandContext.hide();
            this.commandContext = null;
        }

        // Create a foodbb if no unit was selected
        if (this.energy >= GameConfig.FOODBB_COST) {
            this.energy -= GameConfig.FOODBB_COST;
            this.createFoodbb(x, y);
        }
    }

    update() {
        // Skip update if game is over
        if (this.isGameOver) return;

        // Update command context if visible
        if (this.commandContext) {
            this.commandContext.update();
        }

        // Update nuclegg
        this.nuclegg.update();

        // Update enemies
        this.enemies = this.enemies.filter(enemy => enemy.sprite.active);
        this.enemies.forEach(enemy => enemy.update());

        // Update foodbois
        this.foodbois.forEach(foodboi => {
            if (foodboi.active && !this.carryingFoodbois.has(foodboi)) {
                const angle = Phaser.Math.DegToRad(foodboi.direction);
                const newX = foodboi.x + Math.cos(angle) * foodboi.speed * (1/60);
                const newY = foodboi.y + Math.sin(angle) * foodboi.speed * (1/60);
                
                // Keep foodbois within world bounds with padding
                const padding = 100;
                if (newX > padding && newX < 16000 - padding && 
                    newY > padding && newY < 16000 - padding) {
                    foodboi.x = newX;
                    foodboi.y = newY;
                } else {
                    // If hitting a boundary, change direction to move away from it
                    if (newX <= padding || newX >= 16000 - padding) {
                        foodboi.direction = 180 - foodboi.direction;
                    }
                    if (newY <= padding || newY >= 16000 - padding) {
                        foodboi.direction = 360 - foodboi.direction;
                    }
                }
            }
        });

        // Update foodbbs
        this.foodbbs.forEach((foodbb, index) => {
            if (!foodbb.active) return;

            if (this.carryingFoodbois.has(foodbb)) {
                const foodboi = this.carryingFoodbois.get(foodbb);
                if (foodboi.active) {
                    this.physics.moveTo(foodbb, this.nuclegg.sprite.x, this.nuclegg.sprite.y, 50);
                    foodboi.x = foodbb.x;
                    foodboi.y = foodbb.y;

                    const distanceToNuclegg = Phaser.Math.Distance.Between(
                        foodbb.x, foodbb.y,
                        this.nuclegg.sprite.x, this.nuclegg.sprite.y
                    );

                    if (distanceToNuclegg < 30) {
                        const energyGain = Math.floor(GameConfig.FOODBOI.BASE_ENERGY * (foodboi.size / 0.3));
                        this.energy += energyGain;
                        this.nuclegg.triggerGlow(0xffff00);
                        
                        // Find all foodbbs carrying this foodboi
                        const carryingFoodbbs = Array.from(this.carryingFoodbois.entries())
                            .filter(([_, f]) => f === foodboi)
                            .map(([bb, _]) => bb);
                        
                        // Remove all carrying foodbbs and the foodboi
                        carryingFoodbbs.forEach(bb => {
                            this.foodbbs = this.foodbbs.filter(b => b !== bb);
                            this.carryingFoodbois.delete(bb);
                            this.gatheringFoodbois.delete(bb);
                            bb.destroy();
                        });
                        
                        this.foodbois = this.foodbois.filter(f => f !== foodboi);
                        foodboi.destroy();

                        this.createFoodboi();
                    }
                }
                return;
            }

            if (this.gatheringFoodbois.has(foodbb)) {
                const targetFoodboi = this.gatheringFoodbois.get(foodbb);
                if (!targetFoodboi.active) {
                    this.gatheringFoodbois.delete(foodbb);
                    return;
                }

                const time = this.time.now * 0.001;
                const radius = 40;
                const speed = 2;
                const offset = index * (Math.PI * 2 / 8);
                
                const targetX = targetFoodboi.x + Math.cos(time * speed + offset) * radius;
                const targetY = targetFoodboi.y + Math.sin(time * speed + offset) * radius;

                this.physics.moveTo(foodbb, targetX, targetY, 100);

                const nearbyFoodbbs = this.foodbbs.filter(bb => 
                    bb.active && 
                    !this.carryingFoodbois.has(bb) &&
                    this.gatheringFoodbois.get(bb) === targetFoodboi &&
                    Phaser.Math.Distance.Between(
                        bb.x, bb.y,
                        targetFoodboi.x, targetFoodboi.y
                    ) < 50
                );

                if (nearbyFoodbbs.length >= 8) {
                    nearbyFoodbbs.forEach(bb => {
                        this.carryingFoodbois.set(bb, targetFoodboi);
                        this.gatheringFoodbois.delete(bb);
                    });
                }
                return;
            }

            let nearestFoodboi = null;
            let minDistance = Infinity;

            this.foodbois.forEach(foodboi => {
                if (!foodboi.active) return;
                
                // Skip foodbois that are already being carried
                if (Array.from(this.carryingFoodbois.values()).includes(foodboi)) return;
                
                const gatheringCount = Array.from(this.gatheringFoodbois.values())
                    .filter(f => f === foodboi).length;

                if (gatheringCount >= 8) return;

                const distance = Phaser.Math.Distance.Between(
                    foodbb.x, foodbb.y,
                    foodboi.x, foodboi.y
                );
                if (distance < minDistance) {
                    minDistance = distance;
                    nearestFoodboi = foodboi;
                }
            });

            if (nearestFoodboi) {
                this.physics.moveTo(foodbb, nearestFoodboi.x, nearestFoodboi.y, 100);

                if (minDistance < 50) {
                    this.gatheringFoodbois.set(foodbb, nearestFoodboi);
                }
            }
        });

        // Update honkers
        this.honkers.forEach(honker => {
            honker.update(this.nuclegg);
        });

        // Update beholders
        this.beholders.forEach(beholder => {
            beholder.update();
        });

        // Update Spikos
        this.spikos.forEach(spiko => {
            spiko.update();
        });

        // Update consumers
        this.consumers.forEach(consumer => {
            consumer.update();
        });

        // Update feelers
        this.feelers.forEach(feeler => {
            feeler.update(this.nuclegg);
        });

        // Update ultrabbs
        this.ultrabbs.forEach(ultrabb => {
            if (!ultrabb.active) {
                this.ultrabbs = this.ultrabbs.filter(u => u !== ultrabb);
                ultrabb.destroy();
                return;
            }

            // Add targetLost method to ultrabb
            ultrabb.targetLost = () => {
                ultrabb.searchDirection = Phaser.Math.Between(0, 360);
                ultrabb.orbitAngle = undefined;
            };

            // Initialize wiggle properties if not set
            if (!ultrabb.wiggleAngle) {
                ultrabb.wiggleAngle = 0;
                ultrabb.wiggleSpeed = Phaser.Math.FloatBetween(0.5, 1.0);
                ultrabb.wiggleAmount = Phaser.Math.FloatBetween(0.1, 0.2);
            }

            // Update wiggle angle
            ultrabb.wiggleAngle += ultrabb.wiggleSpeed * (1/60);

            // Find nearest target (bigboi or beholder)
            let nearestTarget = null;
            let minDistance = Infinity;
            let targetType = null;

            // Check bigbois
            this.bigbois.forEach(bigboi => {
                if (!bigboi.sprite.active) return;
                
                // Skip if bigboi is already being carried by OTHER ultrabbs
                if (bigboi.isBeingCaptured && !bigboi.capturingUltrabbs.has(ultrabb)) return;
                
                const distance = Phaser.Math.Distance.Between(
                    ultrabb.x, ultrabb.y,
                    bigboi.sprite.x, bigboi.sprite.y
                );
                
                if (distance < minDistance) {
                    minDistance = distance;
                    nearestTarget = bigboi;
                    targetType = 'bigboi';
                }
            });

            // Check beholders
            this.beholders.forEach(beholder => {
                if (!beholder.sprite.active) return;
                
                // Skip if beholder is already being carried by OTHER ultrabbs
                if (beholder.isBeingCaptured && !beholder.capturingUltrabbs.has(ultrabb)) return;
                
                const distance = Phaser.Math.Distance.Between(
                    ultrabb.x, ultrabb.y,
                    beholder.sprite.x, beholder.sprite.y
                );
                
                if (distance < minDistance) {
                    minDistance = distance;
                    nearestTarget = beholder;
                    targetType = 'beholder';
                }
            });

            if (nearestTarget) {
                // Calculate base movement angle toward target
                const baseAngle = Phaser.Math.Angle.Between(
                    ultrabb.x, ultrabb.y,
                    nearestTarget.sprite.x, nearestTarget.sprite.y
                );

                // Add wiggle to the movement angle
                const wiggleOffset = Math.sin(ultrabb.wiggleAngle) * ultrabb.wiggleAmount;
                const finalAngle = baseAngle + wiggleOffset;

                // Calculate movement speed (faster when closer to target)
                const speed = 0.01;  // Drastically reduced speed

                // Move with wiggle, but normalize the movement vector to maintain constant speed
                const moveX = Math.cos(finalAngle);
                const moveY = Math.sin(finalAngle);
                const length = Math.sqrt(moveX * moveX + moveY * moveY);
                ultrabb.x += (moveX / length) * speed * (1/60);
                ultrabb.y += (moveY / length) * speed * (1/60);

                // Rotate to face movement direction
                ultrabb.rotation = finalAngle;

                if (targetType === 'bigboi') {
                    if (nearestTarget.isBeingCaptured) {
                        // If bigboi is being captured, maintain orbit while moving towards nuclegg
                        const orbitRadius = 40;
                        const orbitSpeed = 0.0005;
                        
                        // Initialize orbit angle if not set
                        if (!ultrabb.orbitAngle) {
                            ultrabb.orbitAngle = Math.random() * Math.PI * 2;
                        }
                        
                        // Update orbit angle
                        ultrabb.orbitAngle += orbitSpeed;
                        
                        // Calculate orbit position
                        const orbitX = nearestTarget.sprite.x + Math.cos(ultrabb.orbitAngle) * orbitRadius;
                        const orbitY = nearestTarget.sprite.y + Math.sin(ultrabb.orbitAngle) * orbitRadius;
                        
                        // Calculate movement towards nuclegg
                        const nucleggAngle = Phaser.Math.Angle.Between(
                            nearestTarget.sprite.x, nearestTarget.sprite.y,
                            this.nuclegg.sprite.x, this.nuclegg.sprite.y
                        );
                        
                        // Combine orbit and movement
                        const targetX = orbitX + Math.cos(nucleggAngle) * 0.5;
                        const targetY = orbitY + Math.sin(nucleggAngle) * 0.5;
                        
                        // Move towards combined target position
                        ultrabb.x += (targetX - ultrabb.x) * 1.0 * (1/60);
                        ultrabb.y += (targetY - ultrabb.y) * 1.0 * (1/60);
                        
                        // Add to capturing ultrabbs if not already
                        if (!nearestTarget.capturingUltrabbs.has(ultrabb)) {
                            nearestTarget.addCapturingUltrabb(ultrabb);
                        }
                    } else {
                        // If not enough ultrabbs, orbit around the bigboi
                        const orbitRadius = 50;
                        const orbitSpeed = 0.0005;
                        
                        if (!ultrabb.orbitAngle) {
                            ultrabb.orbitAngle = 0;
                        }
                        
                        ultrabb.orbitAngle += orbitSpeed;
                        
                        const targetX = nearestTarget.sprite.x + Math.cos(ultrabb.orbitAngle) * orbitRadius;
                        const targetY = nearestTarget.sprite.y + Math.sin(ultrabb.orbitAngle) * orbitRadius;
                        
                        ultrabb.x += (targetX - ultrabb.x) * 1.0 * (1/60);
                        ultrabb.y += (targetY - ultrabb.y) * 1.0 * (1/60);
                        
                        // If close enough, try to capture
                        if (minDistance < 50) {
                            nearestTarget.addCapturingUltrabb(ultrabb);
                        }
                    }
                } else if (targetType === 'beholder') {
                    if (nearestTarget.isBeingCaptured) {
                        // If beholder is captured, maintain orbit while moving towards nuclegg
                        const orbitRadius = 60;
                        const orbitSpeed = 0.0003;
                        
                        // Initialize orbit angle if not set
                        if (!ultrabb.orbitAngle) {
                            ultrabb.orbitAngle = Math.random() * Math.PI * 2;
                        }
                        
                        // Update orbit angle
                        ultrabb.orbitAngle += orbitSpeed;
                        
                        // Calculate orbit position
                        const orbitX = nearestTarget.sprite.x + Math.cos(ultrabb.orbitAngle) * orbitRadius;
                        const orbitY = nearestTarget.sprite.y + Math.sin(ultrabb.orbitAngle) * orbitRadius;
                        
                        // Calculate movement towards nuclegg
                        const nucleggAngle = Phaser.Math.Angle.Between(
                            nearestTarget.sprite.x, nearestTarget.sprite.y,
                            this.nuclegg.sprite.x, this.nuclegg.sprite.y
                        );
                        
                        // Combine orbit and movement
                        const targetX = orbitX + Math.cos(nucleggAngle) * 0.5;
                        const targetY = orbitY + Math.sin(nucleggAngle) * 0.5;
                        
                        // Move towards combined target position
                        ultrabb.x += (targetX - ultrabb.x) * 1.0 * (1/60);
                        ultrabb.y += (targetY - ultrabb.y) * 1.0 * (1/60);
                        
                        // Add to capturing ultrabbs if not already
                        if (!nearestTarget.capturingUltrabbs.has(ultrabb)) {
                            nearestTarget.addCapturingUltrabb(ultrabb);
                        }
                    } else {
                        // If not enough ultrabbs, orbit around the beholder
                        const orbitRadius = 70;
                        const orbitSpeed = 0.0005;
                        
                        if (!ultrabb.orbitAngle) {
                            ultrabb.orbitAngle = 0;
                        }
                        
                        ultrabb.orbitAngle += orbitSpeed;
                        
                        const targetX = nearestTarget.sprite.x + Math.cos(ultrabb.orbitAngle) * orbitRadius;
                        const targetY = nearestTarget.sprite.y + Math.sin(ultrabb.orbitAngle) * orbitRadius;
                        
                        ultrabb.x += (targetX - ultrabb.x) * 1.0 * (1/60);
                        ultrabb.y += (targetY - ultrabb.y) * 1.0 * (1/60);
                        
                        // If close enough, try to capture
                        if (minDistance < 60) {
                            nearestTarget.addCapturingUltrabb(ultrabb);
                        }
                    }
                }
            } else {
                // If no target is found, move randomly with wiggle
                if (!ultrabb.searchDirection) {
                    ultrabb.searchDirection = Phaser.Math.Between(0, 360);
                }
                
                const baseAngle = Phaser.Math.DegToRad(ultrabb.searchDirection);
                const wiggleOffset = Math.sin(ultrabb.wiggleAngle) * ultrabb.wiggleAmount;
                const finalAngle = baseAngle + wiggleOffset;
                
                ultrabb.x += Math.cos(finalAngle) * 0.001;
                ultrabb.y += Math.sin(finalAngle) * 0.001;
                
                // Rotate to face movement direction
                ultrabb.rotation = finalAngle;
                
                // Change direction occasionally to explore more area
                if (Math.random() < 0.01) {
                    ultrabb.searchDirection = Phaser.Math.Between(0, 360);
                }
            }
        });

        // Update bigbois
        this.bigbois.forEach(bigboi => {
            if (bigboi.sprite.active) {
                bigboi.update();

                // Check if bigboi is being carried and has reached the nuclegg
                if (bigboi.isBeingCaptured) {
                    const distanceToNuclegg = Phaser.Math.Distance.Between(
                        bigboi.sprite.x, bigboi.sprite.y,
                        this.nuclegg.sprite.x, this.nuclegg.sprite.y
                    );

                    if (distanceToNuclegg < 50) {
                        // Add energy reward
                        this.energy += 1000;
                        this.nuclegg.triggerGlow(0xffff00, 0.8); // Brighter yellow glow for big reward

                        // Remove bigboi and its capturing ultrabbs
                        bigboi.capturingUltrabbs.forEach(ultrabb => {
                            if (ultrabb && ultrabb.active) {
                                ultrabb.targetLost();
                            }
                        });
                        bigboi.capturingUltrabbs.clear();
                        bigboi.destroy();
                        this.bigbois = this.bigbois.filter(b => b !== bigboi);
                    }
                }
            }
        });

        // Update selection highlights to follow their units
        this.selectionHighlights.forEach((highlight, unit) => {
            if (unit && unit.sprite && unit.sprite.active) {
                highlight.x = unit.sprite.x;
                highlight.y = unit.sprite.y;
            } else {
                this.removeSelectionHighlight(unit);
            }
        });

        // Update UI
        this.ui.update();

        // Check for beholder capture
        this.beholders.forEach(beholder => {
            if (beholder && beholder.sprite && this.nuclegg && Phaser.Geom.Intersects.RectangleToRectangle(
                beholder.sprite.getBounds(),
                this.nuclegg.sprite.getBounds()
            )) {
                // Capture the beholder
                this.nuclegg.addCapturedBeholder(beholder);
                beholder.destroy();
                this.beholders = this.beholders.filter(b => b !== beholder);
            }
        });
    }

    createExplosionEffect(x, y) {
        // Create explosion particles
        const particles = this.add.particles(0, 0, 'nuclegg', {
            x: x,
            y: y,
            speed: { min: 100, max: 200 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.4, end: 0 },
            lifespan: 2000,
            quantity: 2,
            blendMode: 'ADD',
            emitting: true
        });

        // Create color particles
        const colorParticles = this.add.particles(0, 0, 'nuclegg', {
            x: x,
            y: y,
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.2, end: 0 },
            lifespan: 1500,
            quantity: 4,
            tint: [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff],
            blendMode: 'ADD',
            emitting: true
        });

        // Create disintegration effect
        const disintegration = this.add.particles(0, 0, 'nuclegg', {
            x: x,
            y: y,
            speed: { min: 20, max: 50 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.1, end: 0 },
            lifespan: 1000,
            quantity: 1,
            blendMode: 'SCREEN',
            emitting: true
        });

        return { particles, colorParticles, disintegration };
    }

    showGameOver() {
        console.log('Game Over triggered');
        
        // Create explosion effect
        const { particles, colorParticles, disintegration } = this.createExplosionEffect(
            this.nuclegg.sprite.x,
            this.nuclegg.sprite.y
        );

        // Fade out the nuclegg
        this.tweens.add({
            targets: this.nuclegg.sprite,
            alpha: 0,
            scale: 2,
            duration: 1000,
            ease: 'Power2'
        });

        // Stop emitters and show game over screen after 2 seconds
        this.time.delayedCall(2000, () => {
            particles.destroy();
            colorParticles.destroy();
            disintegration.destroy();
            
            // Show game over screen
            this.gameOverScreen.setVisible(true);
            console.log('Game over screen visibility:', this.gameOverScreen.visible);
            
            // Instead of pausing the scene, we'll just stop the update loop
            this.isGameOver = true;
            
            // Stop all timers
            this.time.removeAllEvents();
            console.log('All timers removed');
        });
    }
} 
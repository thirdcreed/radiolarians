import { GameConfig } from '../config/gameConfig';

export class UIManager {
    constructor(scene) {
        this.scene = scene;
        this.buildMenu = null;
        this.statusBar = null;
        this.setupUI();
    }

    setupUI() {
        // Create build menu container
        this.buildMenu = document.createElement('div');
        this.buildMenu.className = 'build-menu';
        this.buildMenu.style.cssText = `
            position: fixed;
            right: 20px;
            top: 40px;
            width: 200px;
            background: rgba(0, 0, 0, 0.8);
            border-radius: 10px;
            padding: 15px;
            color: white;
            font-family: Arial, sans-serif;
            backdrop-filter: blur(5px);
            border: 1px solid rgba(255, 255, 255, 0.1);
        `;

        // Add build menu title
        const buildTitle = document.createElement('h2');
        buildTitle.textContent = 'Build Menu';
        buildTitle.style.cssText = `
            margin: 0 0 15px 0;
            font-size: 18px;
            color: #fff;
            text-align: center;
            border-bottom: 1px solid rgba(255, 255, 255, 0.2);
            padding-bottom: 10px;
        `;
        this.buildMenu.appendChild(buildTitle);

        // Add buildable units
        const units = [
            {
                name: 'Foodbb',
                cost: 10,
                description: 'Basic unit that can gather foodbois',
                key: 'F',
                image: 'foodbb'
            },
            {
                name: 'Honker',
                cost: 50,
                description: 'Defensive unit that attacks enemies',
                key: 'H',
                image: 'honker1'
            },
            {
                name: 'Beholder',
                cost: 100,
                description: 'Scouting unit with long range vision',
                key: 'B',
                image: 'beholder'
            },
            {
                name: 'Consumer',
                cost: 150,
                description: 'Attracts and consumes foodbbs to create ultrabbs',
                key: 'C',
                image: 'consumer'
            },
            {
                name: 'Feeler',
                cost: 100,
                description: 'Orbital unit that can suck in foodbbs and create ultrabbs',
                key: 'F',
                image: 'feeler'
            }
        ];

        units.forEach(unit => {
            const unitElement = document.createElement('div');
            unitElement.className = 'build-unit';
            unitElement.style.cssText = `
                margin-bottom: 15px;
                padding: 10px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 5px;
                cursor: pointer;
                transition: background 0.2s;
            `;

            const unitHeader = document.createElement('div');
            unitHeader.style.cssText = `
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 5px;
            `;

            const unitName = document.createElement('span');
            unitName.textContent = unit.name;
            unitName.style.cssText = `
                font-weight: bold;
                color: #fff;
            `;

            const unitCost = document.createElement('span');
            unitCost.textContent = `${unit.cost} Energy`;
            unitCost.style.cssText = `
                color: #ffd700;
                font-size: 0.9em;
            `;

            const unitDescription = document.createElement('div');
            unitDescription.textContent = unit.description;
            unitDescription.style.cssText = `
                font-size: 0.9em;
                color: #ccc;
                margin-top: 5px;
            `;

            const unitKey = document.createElement('div');
            unitKey.textContent = `Press ${unit.key} to build`;
            unitKey.style.cssText = `
                font-size: 0.8em;
                color: #888;
                margin-top: 5px;
            `;

            unitHeader.appendChild(unitName);
            unitHeader.appendChild(unitCost);
            unitElement.appendChild(unitHeader);
            unitElement.appendChild(unitDescription);
            unitElement.appendChild(unitKey);

            // Add hover effect
            unitElement.addEventListener('mouseover', () => {
                unitElement.style.background = 'rgba(255, 255, 255, 0.2)';
            });
            unitElement.addEventListener('mouseout', () => {
                unitElement.style.background = 'rgba(255, 255, 255, 0.1)';
            });

            // Add click handler
            unitElement.addEventListener('click', () => {
                this.handleBuildClick(unit);
            });

            this.buildMenu.appendChild(unitElement);
        });

        document.body.appendChild(this.buildMenu);

        // Get HTML elements
        this.energyDisplay = document.getElementById('energy-display');
        this.honkerButton = document.getElementById('honker-button');
        this.honkerCount = document.getElementById('honker-count');
        this.beholderButton = document.getElementById('beholder-button');
        this.consumerButton = document.getElementById('consumer-button');
        this.spikoButton = document.getElementById('spiko-button');
        this.feelerButton = document.getElementById('feeler-button');
        this.zoomOutButton = document.getElementById('zoom-out');
        this.zoomInButton = document.getElementById('zoom-in');
        this.zoomResetButton = document.getElementById('zoom-reset');
        this.centerButton = document.getElementById('center-button');

        // Set up event listeners
        this.honkerButton.addEventListener('click', () => {
            if (this.scene.energy >= GameConfig.HONKER_COST && 
                this.scene.honkers.length < GameConfig.MAX_HONKERS) {
                this.scene.energy -= GameConfig.HONKER_COST;
                this.scene.createHonker();
            }
        });

        this.beholderButton.addEventListener('click', () => {
            if (this.scene.energy >= GameConfig.BEHOLDER_COST) {
                this.scene.energy -= GameConfig.BEHOLDER_COST;
                this.scene.createBeholder();
            }
        });

        this.consumerButton.addEventListener('click', () => {
            if (this.scene.energy >= GameConfig.CONSUMER_COST) {
                this.scene.energy -= GameConfig.CONSUMER_COST;
                this.scene.createConsumer();
            }
        });

        this.spikoButton.addEventListener('click', () => {
            if (this.scene.energy >= GameConfig.SPIKO_COST) {
                this.scene.energy -= GameConfig.SPIKO_COST;
                this.scene.spawnSpiko();
            }
        });

        this.feelerButton.addEventListener('click', () => {
            if (this.scene.energy >= GameConfig.FEELER_COST) {
                this.scene.energy -= GameConfig.FEELER_COST;
                this.scene.createFeeler();
            }
        });

        this.zoomOutButton.addEventListener('click', () => {
            const currentZoom = this.scene.cameras.main.zoom;
            if (currentZoom > 0.3) {
                this.scene.cameras.main.setZoom(currentZoom - 0.1);
            }
        });

        this.zoomInButton.addEventListener('click', () => {
            const currentZoom = this.scene.cameras.main.zoom;
            if (currentZoom < 1.5) {
                this.scene.cameras.main.setZoom(currentZoom + 0.1);
            }
        });

        this.zoomResetButton.addEventListener('click', () => {
            this.scene.cameras.main.setZoom(GameConfig.CAMERA_ZOOM);
        });

        this.centerButton.addEventListener('click', () => {
            this.scene.cameras.main.centerOn(
                this.scene.nuclegg.sprite.x,
                this.scene.nuclegg.sprite.y
            );
        });
    }

    handleBuildClick(unit) {
        if (this.scene.energy >= unit.cost) {
            switch(unit.name) {
                case 'Foodbb':
                    this.scene.energy -= unit.cost;
                    this.scene.createFoodbb(400, 300);
                    break;
                case 'Honker':
                    this.scene.energy -= unit.cost;
                    this.scene.createHonker();
                    break;
                case 'Beholder':
                    this.scene.energy -= unit.cost;
                    this.scene.createBeholder();
                    break;
                case 'Consumer':
                    this.scene.energy -= unit.cost;
                    this.scene.createConsumer();
                    break;
                case 'Feeler':
                    this.scene.energy -= unit.cost;
                    this.scene.createFeeler();
                    break;
            }
        } else {
            // Show "not enough energy" message
            const message = document.createElement('div');
            message.textContent = 'Not enough energy!';
            message.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(255, 0, 0, 0.8);
                color: white;
                padding: 10px 20px;
                border-radius: 5px;
                font-family: Arial, sans-serif;
            `;
            document.body.appendChild(message);
            setTimeout(() => message.remove(), 2000);
        }
    }

    update() {
        // Update energy display
        this.energyDisplay.textContent = `Energy: ${this.scene.energy}`;
        
        // Update honker count
        this.honkerCount.textContent = `Honkers: ${this.scene.honkers.length}/${GameConfig.MAX_HONKERS}`;
        
        // Update button states
        this.honkerButton.disabled = this.scene.energy < GameConfig.HONKER_COST || 
                                   this.scene.honkers.length >= GameConfig.MAX_HONKERS;
        this.beholderButton.disabled = this.scene.energy < GameConfig.BEHOLDER_COST;
        this.consumerButton.disabled = this.scene.energy < GameConfig.CONSUMER_COST;
        this.spikoButton.disabled = this.scene.energy < GameConfig.SPIKO_COST;
        this.feelerButton.disabled = this.scene.energy < GameConfig.FEELER_COST;
    }

    createBuildMenu() {
        // Create build menu container
        this.buildMenu = this.scene.add.container(10, this.scene.cameras.main.height - 60);
        this.buildMenu.setScrollFactor(0);
        
        // Create buttons for different units
        const buttonConfig = [
            { key: 'H', text: 'Honker (75)', cost: 75, callback: () => this.scene.createHonker() },
            { key: 'B', text: 'Beholder (500)', cost: 500, callback: () => this.scene.createBeholder() },
            { key: 'C', text: 'Consumer (150)', cost: 150, callback: () => this.scene.createConsumer() },
            { key: 'F', text: 'Feeler (100)', cost: 100, callback: () => this.scene.createFeeler() }
        ];
        
        let xOffset = 0;
        buttonConfig.forEach(config => {
            const button = this.scene.add.text(xOffset, 0, config.text, {
                fontSize: '16px',
                fontFamily: 'Arial',
                color: '#ffffff',
                backgroundColor: '#000000',
                padding: { x: 10, y: 5 }
            });
            
            button.setInteractive();
            button.on('pointerdown', () => {
                if (this.scene.energy >= config.cost) {
                    config.callback();
                }
            });
            
            this.buildMenu.add(button);
            xOffset += button.width + 10;
        });
    }

    createStatusBar() {
        const statusBar = document.createElement('div');
        statusBar.id = 'status-bar';

        // Add energy display with updated styling
        const energyDisplay = document.createElement('div');
        energyDisplay.id = 'energy-display';
        energyDisplay.textContent = 'Energy: 0';
        statusBar.appendChild(energyDisplay);

        // Add status button with updated styling
        const statusButton = document.createElement('button');
        statusButton.className = 'status-button';
        statusButton.textContent = 'Status';
        statusButton.onclick = () => this.toggleStatusPanel();
        statusBar.appendChild(statusButton);

        document.body.appendChild(statusBar);
        this.energyDisplay = energyDisplay;
    }

    // Add method to create diagrammatic labels
    createDiagramLabel(text, x, y, targetX, targetY) {
        const label = document.createElement('div');
        label.className = 'diagram-label';
        label.textContent = text;
        label.style.left = `${x}px`;
        label.style.top = `${y}px`;
        document.body.appendChild(label);

        const line = document.createElement('div');
        line.className = 'diagram-line';
        const length = Math.sqrt(Math.pow(targetX - x, 2) + Math.pow(targetY - y, 2));
        const angle = Math.atan2(targetY - y, targetX - x) * 180 / Math.PI;
        line.style.width = `${length}px`;
        line.style.left = `${x}px`;
        line.style.top = `${y}px`;
        line.style.transform = `rotate(${angle}deg)`;
        document.body.appendChild(line);

        return { label, line };
    }

    // Add method to update diagrammatic elements
    updateDiagramElements() {
        // Remove existing diagram elements
        document.querySelectorAll('.diagram-label, .diagram-line').forEach(el => el.remove());

        // Add new diagram elements for each unit
        this.scene.units.getChildren().forEach(unit => {
            if (unit instanceof Consumer) {
                const { x, y } = unit;
                const label = this.createDiagramLabel('Consumer', x + 50, y - 30, x, y);
                // Update label position on camera movement
                this.scene.cameras.main.on('cameramove', () => {
                    const worldPoint = this.scene.cameras.main.getWorldPoint(x + 50, y - 30);
                    label.label.style.left = `${worldPoint.x}px`;
                    label.label.style.top = `${worldPoint.y}px`;
                    label.line.style.left = `${worldPoint.x}px`;
                    label.line.style.top = `${worldPoint.y}px`;
                });
            }
        });
    }
} 
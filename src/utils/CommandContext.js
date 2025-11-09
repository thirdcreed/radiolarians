import { GameConfig } from '../config/gameConfig';

export class CommandContext {
    constructor(scene) {
        this.scene = scene;
        this.container = null;
        this.currentUnit = null;
        this.isVisible = false;
    }

    show(x, y, unit) {
        // Hide existing context if any
        this.hide();
        
        this.currentUnit = unit;
        this.isVisible = true;

        // Create container with fixed pixel size
        this.container = document.createElement('div');
        this.container.style.position = 'fixed';
        this.container.style.left = '0';
        this.container.style.top = '40px'; // Below status bar
        this.container.style.width = '250px';
        this.container.style.height = 'calc(100vh - 40px)';
        this.container.style.backgroundColor = 'rgba(245, 240, 225, 0.95)';
        this.container.style.color = '#2C1810';
        this.container.style.fontFamily = "'Libre Baskerville', serif";
        this.container.style.padding = '20px';
        this.container.style.boxSizing = 'border-box';
        this.container.style.zIndex = '1000';
        this.container.style.display = 'flex';
        this.container.style.flexDirection = 'column';
        this.container.style.gap = '20px';
        this.container.style.borderRight = '1px solid rgba(44, 24, 16, 0.2)';
        
        // Add to game container
        document.getElementById('game-container').appendChild(this.container);

        // Add unit info section
        this.addUnitInfo(unit);
        
        // Add commands section
        this.addCommands(unit);
        
        // Add upgrades section
        this.addUpgrades(unit);
    }

    addUnitInfo(unit) {
        if (!unit) return;

        const infoDiv = document.createElement('div');
        infoDiv.className = 'unit-info';
        infoDiv.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 15px;
            padding-bottom: 20px;
            border-bottom: 1px solid rgba(44, 24, 16, 0.2);
        `;

        // Add unit image
        const imageDiv = document.createElement('div');
        imageDiv.style.cssText = `
            width: 100px;
            height: 100px;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: rgba(44, 24, 16, 0.05);
            border-radius: 8px;
            padding: 10px;
        `;

        const img = document.createElement('img');
        img.src = `images/${unit.constructor.name.toLowerCase()}.png`;
        img.style.cssText = `
            width: 80px;
            height: 80px;
            object-fit: contain;
            filter: sepia(0.3);
        `;
        imageDiv.appendChild(img);
        infoDiv.appendChild(imageDiv);

        // Add unit name
        const nameDiv = document.createElement('div');
        nameDiv.textContent = unit.constructor.name;
        nameDiv.style.cssText = `
            font-size: 18px;
            font-weight: bold;
            font-style: italic;
            color: #2C1810;
        `;
        infoDiv.appendChild(nameDiv);

        // Add unit stats
        const stats = this.getUnitStats(unit);
        if (stats) {
            const statsDiv = document.createElement('div');
            statsDiv.textContent = stats;
            statsDiv.style.cssText = `
                font-size: 14px;
                color: #2C1810;
                text-align: center;
                line-height: 1.4;
            `;
            infoDiv.appendChild(statsDiv);
        }

        this.container.appendChild(infoDiv);
    }

    addCommands(unit) {
        const commands = this.getUnitCommands(unit);
        if (commands.length > 0) {
            const commandsDiv = document.createElement('div');
            commandsDiv.className = 'commands';
            commandsDiv.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 10px;
                padding-bottom: 20px;
                border-bottom: 1px solid rgba(44, 24, 16, 0.2);
            `;
            
            commands.forEach(command => {
                const button = this.createButton(command.label, command.action);
                commandsDiv.appendChild(button);
            });
            
            this.container.appendChild(commandsDiv);
        }
    }

    addUpgrades(unit) {
        const upgrades = this.getUnitUpgrades(unit);
        if (upgrades.length > 0) {
            const upgradesDiv = document.createElement('div');
            upgradesDiv.className = 'upgrades';
            upgradesDiv.style.cssText = `
                display: flex;
                flex-direction: column;
                gap: 10px;
            `;
            
            upgrades.forEach(upgrade => {
                const button = this.createButton(upgrade.label, upgrade.action, upgrade.enabled);
                upgradesDiv.appendChild(button);
            });
            
            this.container.appendChild(upgradesDiv);
        }
    }

    createButton(text, onClick, enabled = true) {
        const button = document.createElement('button');
        button.textContent = text;
        button.style.cssText = `
            width: 100%;
            padding: 10px;
            background-color: ${enabled ? 'rgba(44, 24, 16, 0.1)' : 'rgba(44, 24, 16, 0.05)'};
            color: ${enabled ? '#2C1810' : 'rgba(44, 24, 16, 0.4)'};
            border: 1px solid ${enabled ? 'rgba(44, 24, 16, 0.2)' : 'rgba(44, 24, 16, 0.1)'};
            border-radius: 4px;
            cursor: ${enabled ? 'pointer' : 'not-allowed'};
            font-family: 'Libre Baskerville', serif;
            font-size: 14px;
            transition: all 0.2s;
        `;
        
        if (enabled) {
            button.addEventListener('mouseover', () => {
                button.style.backgroundColor = 'rgba(44, 24, 16, 0.15)';
                button.style.borderColor = 'rgba(44, 24, 16, 0.3)';
            });
            button.addEventListener('mouseout', () => {
                button.style.backgroundColor = 'rgba(44, 24, 16, 0.1)';
                button.style.borderColor = 'rgba(44, 24, 16, 0.2)';
            });
            button.addEventListener('click', onClick);
        }
        
        return button;
    }

    getUnitStats(unit) {
        // Override this in specific unit classes
        return 'No stats available';
    }

    getUnitCommands(unit) {
        // Override this in specific unit classes
        return [];
    }

    getUnitUpgrades(unit) {
        // Override this in specific unit classes
        return [];
    }

    updatePosition(x, y) {
        // No longer needed as the panel is fixed
    }

    hide() {
        if (this.container) {
            this.container.remove();
            this.container = null;
        }
        this.currentUnit = null;
        this.isVisible = false;
    }

    update() {
        if (this.isVisible && this.currentUnit) {
            // Update button states based on current game state
            // This will be called every frame
        }
    }
} 
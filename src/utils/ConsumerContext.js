import { CommandContext } from './CommandContext';
import { GameConfig } from '../config/gameConfig';
import { Consumer } from '../entities/Consumer';
import { Spiko } from '../entities/Spiko';
import { SpikoContext } from './SpikoContext';

export class ConsumerContext extends CommandContext {
    constructor(scene) {
        super(scene);
    }

    addUnitInfo(unit) {
        if (!unit) return;
        
        const infoDiv = document.createElement('div');
        infoDiv.className = 'unit-info';
        infoDiv.style.display = 'flex';
        infoDiv.style.flexDirection = 'column';
        infoDiv.style.gap = '10px';
        infoDiv.style.alignItems = 'center';
        
        // Add navigation arrows
        const navDiv = document.createElement('div');
        navDiv.style.display = 'flex';
        navDiv.style.justifyContent = 'space-between';
        navDiv.style.width = '100%';
        navDiv.style.marginBottom = '10px';
        
        const prevButton = document.createElement('button');
        prevButton.innerHTML = '←';
        prevButton.style.fontSize = '20px';
        prevButton.style.padding = '5px 10px';
        prevButton.onclick = () => this.navigateToPreviousUnit();
        
        const nextButton = document.createElement('button');
        nextButton.innerHTML = '→';
        nextButton.style.fontSize = '20px';
        nextButton.style.padding = '5px 10px';
        nextButton.onclick = () => this.navigateToNextUnit();
        
        navDiv.appendChild(prevButton);
        navDiv.appendChild(nextButton);
        infoDiv.appendChild(navDiv);
        
        // Add unit image
        const image = document.createElement('img');
        image.src = 'images/consumer.png';
        image.style.width = '64px';
        image.style.height = '64px';
        image.style.objectFit = 'contain';
        infoDiv.appendChild(image);
        
        // Energy collection progress
        const progress = (unit.energyCollected / unit.energyTarget) * 100;
        const contentDiv = document.createElement('div');
        contentDiv.innerHTML = `
            <h3>Consumer</h3>
            <div class="energy-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <div class="progress-text">
                    Energy: ${unit.energyCollected}/${unit.energyTarget}
                </div>
            </div>
            <div class="unit-stats">
                <div>Status: ${unit.isReturning ? 'Returning to Nuclegg' : 'Collecting Energy'}</div>
            </div>
        `;
        infoDiv.appendChild(contentDiv);
        
        this.container.appendChild(infoDiv);
    }

    navigateToPreviousUnit() {
        const allUnits = [
            ...this.scene.consumers,
            ...this.scene.spikos,
            ...this.scene.honkers
        ].filter(unit => unit.sprite && unit.sprite.active);
        
        if (allUnits.length <= 1) return;
        
        const currentIndex = allUnits.indexOf(this.currentUnit);
        const previousIndex = (currentIndex - 1 + allUnits.length) % allUnits.length;
        const previousUnit = allUnits[previousIndex];
        
        // Clear current selection
        this.scene.clearSelectionHighlights();
        this.scene.selectedUnits.clear();
        
        // Select new unit
        this.scene.selectedUnits.add(previousUnit);
        this.scene.addSelectionHighlight(previousUnit);
        
        // Center camera on new unit
        this.scene.cameras.main.centerOn(previousUnit.sprite.x, previousUnit.sprite.y);
        
        // Show context for new unit
        if (previousUnit instanceof Consumer) {
            this.scene.commandContext = new ConsumerContext(this.scene);
            this.scene.commandContext.show(previousUnit.sprite.x, previousUnit.sprite.y, previousUnit);
        } else if (previousUnit instanceof Spiko) {
            this.scene.commandContext = new SpikoContext(this.scene);
            this.scene.commandContext.show(previousUnit.sprite.x, previousUnit.sprite.y, previousUnit);
        }
    }

    navigateToNextUnit() {
        const allUnits = [
            ...this.scene.consumers,
            ...this.scene.spikos,
            ...this.scene.honkers
        ].filter(unit => unit.sprite && unit.sprite.active);
        
        if (allUnits.length <= 1) return;
        
        const currentIndex = allUnits.indexOf(this.currentUnit);
        const nextIndex = (currentIndex + 1) % allUnits.length;
        const nextUnit = allUnits[nextIndex];
        
        // Clear current selection
        this.scene.clearSelectionHighlights();
        this.scene.selectedUnits.clear();
        
        // Select new unit
        this.scene.selectedUnits.add(nextUnit);
        this.scene.addSelectionHighlight(nextUnit);
        
        // Center camera on new unit
        this.scene.cameras.main.centerOn(nextUnit.sprite.x, nextUnit.sprite.y);
        
        // Show context for new unit
        if (nextUnit instanceof Consumer) {
            this.scene.commandContext = new ConsumerContext(this.scene);
            this.scene.commandContext.show(nextUnit.sprite.x, nextUnit.sprite.y, nextUnit);
        } else if (nextUnit instanceof Spiko) {
            this.scene.commandContext = new SpikoContext(this.scene);
            this.scene.commandContext.show(nextUnit.sprite.x, nextUnit.sprite.y, nextUnit);
        }
    }

    getUnitStats(unit) {
        if (!unit) return '';
        return `Health: ${Math.ceil(unit.health)}/${unit.maxHealth}\n` +
               `Energy Collection: ${unit.energyCollected}/${unit.targetEnergy}\n` +
               `Collection Rate: ${unit.collectionRate}/sec\n` +
               `Attraction Radius: ${unit.attractionRadius}\n` +
               `Status: ${unit.isReturning ? 'Returning to Nuclegg' : 'Collecting Energy'}`;
    }

    getUnitCommands(unit) {
        if (!unit) return [];
        
        return [
            {
                label: unit.isReturning ? 'Cancel Return' : 'Return to Nuclegg',
                action: () => {
                    unit.isReturning = !unit.isReturning;
                    if (unit.isReturning) {
                        unit.triggerGlow(0xffff00);
                    }
                    // Refresh the context window to show updated status
                    this.show(unit.sprite.x, unit.sprite.y, unit);
                }
            }
        ];
    }

    getUnitUpgrades(unit) {
        return [
            {
                label: 'Enhanced Collection',
                cost: GameConfig.UPGRADE_COSTS.ENHANCED_COLLECTION,
                action: () => {
                    if (this.scene.energy >= GameConfig.UPGRADE_COSTS.ENHANCED_COLLECTION) {
                        this.scene.energy -= GameConfig.UPGRADE_COSTS.ENHANCED_COLLECTION;
                        unit.collectionRate *= 1.5;
                        // Refresh the context window to show updated status
                        this.show(unit.sprite.x, unit.sprite.y, unit);
                    }
                },
                enabled: this.scene.energy >= GameConfig.UPGRADE_COSTS.ENHANCED_COLLECTION
            },
            {
                label: 'Expanded Field',
                cost: GameConfig.UPGRADE_COSTS.EXPANDED_FIELD,
                action: () => {
                    if (this.scene.energy >= GameConfig.UPGRADE_COSTS.EXPANDED_FIELD) {
                        this.scene.energy -= GameConfig.UPGRADE_COSTS.EXPANDED_FIELD;
                        unit.attractionRadius *= 1.5;
                        // Refresh the context window to show updated status
                        this.show(unit.sprite.x, unit.sprite.y, unit);
                    }
                },
                enabled: this.scene.energy >= GameConfig.UPGRADE_COSTS.EXPANDED_FIELD
            }
        ];
    }

    show(x, y, unit) {
        super.show(x, y, unit);

        // Add scientific diagram elements
        const diagramDiv = document.createElement('div');
        diagramDiv.style.cssText = `
            margin-top: 20px;
            padding: 15px;
            background-color: rgba(44, 24, 16, 0.05);
            border-radius: 8px;
            font-size: 12px;
            color: #2C1810;
            line-height: 1.4;
        `;

        // Add technical specifications
        const specs = document.createElement('div');
        specs.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 8px;">Technical Specifications</div>
            <div>• Collection Efficiency: ${Math.round((unit.collectionRate / GameConfig.CONSUMER_BASE_COLLECTION_RATE) * 100)}%</div>
            <div>• Field Strength: ${Math.round((unit.attractionRadius / GameConfig.CONSUMER_BASE_ATTRACTION_RADIUS) * 100)}%</div>
            <div>• Energy Saturation: ${Math.round((unit.energyCollected / unit.targetEnergy) * 100)}%</div>
            <div>• Operational Status: ${unit.isReturning ? 'Returning' : 'Collecting'}</div>
        `;
        diagramDiv.appendChild(specs);

        this.container.appendChild(diagramDiv);
    }
} 
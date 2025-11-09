import { CommandContext } from './CommandContext';
import { GameConfig } from '../config/gameConfig';
import { Consumer } from '../entities/Consumer';
import { Spiko } from '../entities/Spiko';
import { ConsumerContext } from './ConsumerContext';

export class SpikoContext extends CommandContext {
    constructor(scene) {
        super(scene);
        this.isSelectingTarget = false;
        this.selectedSpiko = null;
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
        image.src = 'images/spiko.png';
        image.style.width = '64px';
        image.style.height = '64px';
        image.style.objectFit = 'contain';
        infoDiv.appendChild(image);
        
        // Unit info
        const contentDiv = document.createElement('div');
        contentDiv.innerHTML = `
            <h3>Spiko</h3>
            <div class="unit-stats">
                <div>Health: ${Math.ceil(unit.health)}/${unit.maxHealth}</div>
                <div>Damage: ${unit.damage}</div>
                <div>Speed: ${unit.speed}</div>
                <div>Status: ${unit.defendTarget ? 'Defending Target' : 'Free Roaming'}</div>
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
               `Attack Power: ${unit.attackPower}\n` +
               `Attack Range: ${unit.attackRange}\n` +
               `Attack Speed: ${unit.attackSpeed}/sec\n` +
               `Status: ${unit.defendTarget ? 'Defending Target' : 'Idle'}`;
    }

    getUnitCommands(unit) {
        if (!unit) return [];
        
        return [
            {
                label: 'Defend Target',
                action: () => {
                    this.isSelectingTarget = true;
                    this.selectedSpiko = unit;
                    this.hide();
                    
                    const clickHandler = (pointer) => {
                        const worldPoint = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);
                        
                        let closestEntity = null;
                        let minDistance = Infinity;
                        
                        const allTargets = [
                            this.scene.nuclegg,
                            ...this.scene.honkers,
                            ...this.scene.consumers,
                            ...this.scene.beholders
                        ];
                        
                        allTargets.forEach(target => {
                            if (!target || !target.sprite || !target.sprite.active) return;
                            
                            const distance = Phaser.Math.Distance.Between(
                                worldPoint.x, worldPoint.y,
                                target.sprite.x, target.sprite.y
                            );
                            
                            if (distance < minDistance && distance < 100) {
                                minDistance = distance;
                                closestEntity = target;
                            }
                        });
                        
                        if (closestEntity) {
                            unit.setDefendTarget(closestEntity);
                        }
                        
                        this.scene.input.off('pointerdown', clickHandler);
                        this.isSelectingTarget = false;
                        this.selectedSpiko = null;
                    };
                    
                    this.scene.input.once('pointerdown', clickHandler);
                }
            },
            {
                label: 'Clear Target',
                action: () => {
                    unit.clearDefendTarget();
                    // Refresh the context window to show updated status
                    this.show(unit.sprite.x, unit.sprite.y, unit);
                }
            }
        ];
    }

    getUnitUpgrades(unit) {
        return [
            {
                label: 'Enhanced Spikes',
                cost: GameConfig.UPGRADE_COSTS.ENHANCED_SPIKES,
                action: () => {
                    if (this.scene.energy >= GameConfig.UPGRADE_COSTS.ENHANCED_SPIKES) {
                        this.scene.energy -= GameConfig.UPGRADE_COSTS.ENHANCED_SPIKES;
                        unit.attackPower *= 1.5;
                        // Refresh the context window to show updated status
                        this.show(unit.sprite.x, unit.sprite.y, unit);
                    }
                },
                enabled: this.scene.energy >= GameConfig.UPGRADE_COSTS.ENHANCED_SPIKES
            },
            {
                label: 'Reinforced Armor',
                cost: GameConfig.UPGRADE_COSTS.REINFORCED_ARMOR,
                action: () => {
                    if (this.scene.energy >= GameConfig.UPGRADE_COSTS.REINFORCED_ARMOR) {
                        this.scene.energy -= GameConfig.UPGRADE_COSTS.REINFORCED_ARMOR;
                        unit.maxHealth *= 1.5;
                        unit.health = unit.maxHealth;
                        // Refresh the context window to show updated status
                        this.show(unit.sprite.x, unit.sprite.y, unit);
                    }
                },
                enabled: this.scene.energy >= GameConfig.UPGRADE_COSTS.REINFORCED_ARMOR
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
            <div>• Spike Hardness: ${Math.round((unit.attackPower / GameConfig.SPIKO_BASE_ATTACK) * 100)}%</div>
            <div>• Armor Integrity: ${Math.round((unit.health / unit.maxHealth) * 100)}%</div>
            <div>• Attack Efficiency: ${Math.round((unit.attackSpeed / GameConfig.SPIKO_BASE_ATTACK_SPEED) * 100)}%</div>
            <div>• Target Lock: ${unit.defendTarget ? 'Active' : 'Inactive'}</div>
        `;
        diagramDiv.appendChild(specs);

        this.container.appendChild(diagramDiv);
    }
} 
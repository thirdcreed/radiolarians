import { CommandContext } from './CommandContext';
import { GameConfig } from '../config/gameConfig';
import { Beholder } from '../entities/Beholder';

export class NucleggContext extends CommandContext {
    getUnitStats(unit) {
        if (!unit) return '';
        return `Health: ${Math.ceil(unit.health)}/${unit.maxHealth}\n` +
               `Healing Rate: 1 HP/sec\n` +
               `Energy: ${this.scene.energy}\n` +
               `Energy Generation: ${GameConfig.ENERGY_GENERATION}/sec\n` +
               `Defense Rating: ${unit.defenseRating}\n` +
               `Status: ${unit.isAutoHealing ? 'Auto-Healing Active' : 'Auto-Healing Inactive'}`;
    }

    getUnitCommands(unit) {
        return [
            {
                label: unit.isAutoHealing ? 'Disable Auto-Heal' : 'Enable Auto-Heal',
                action: () => {
                    unit.isAutoHealing = !unit.isAutoHealing;
                    // Refresh the context window to show updated status
                    this.show(unit.sprite.x, unit.sprite.y, unit);
                }
            },
            {
                label: 'Emergency Shield',
                action: () => {
                    if (this.scene.energy >= GameConfig.EMERGENCY_SHIELD_COST) {
                        this.scene.energy -= GameConfig.EMERGENCY_SHIELD_COST;
                        unit.activateEmergencyShield();
                        // Refresh the context window to show updated status
                        this.show(unit.sprite.x, unit.sprite.y, unit);
                    }
                }
            },
            {
                label: '[DEV] Trigger MotherRadio Evolution',
                action: () => {
                    // Add required honkers and beholder for testing
                    while (this.scene.honkers.length < GameConfig.NUCLEGG.MOTHER_RADIO.REQUIRED_HONKERS) {
                        this.scene.createHonker();
                    }
                    const beholder = new Beholder(this.scene, unit.sprite.x + 100, unit.sprite.y + 100);
                    this.scene.beholders.push(beholder);
                    unit.addCapturedBeholder(beholder);
                    // Refresh the context window to show updated status
                    this.show(unit.sprite.x, unit.sprite.y, unit);
                }
            }
        ];
    }

    getUnitUpgrades(unit) {
        return [
            {
                label: 'Enhanced Regeneration',
                cost: GameConfig.UPGRADE_COSTS.ENHANCED_REGENERATION,
                action: () => {
                    if (this.scene.energy >= GameConfig.UPGRADE_COSTS.ENHANCED_REGENERATION) {
                        this.scene.energy -= GameConfig.UPGRADE_COSTS.ENHANCED_REGENERATION;
                        unit.healingRate *= 2;
                        // Refresh the context window to show updated status
                        this.show(unit.sprite.x, unit.sprite.y, unit);
                    }
                },
                enabled: this.scene.energy >= GameConfig.UPGRADE_COSTS.ENHANCED_REGENERATION
            },
            {
                label: 'Reinforced Structure',
                cost: GameConfig.UPGRADE_COSTS.REINFORCED_STRUCTURE,
                action: () => {
                    if (this.scene.energy >= GameConfig.UPGRADE_COSTS.REINFORCED_STRUCTURE) {
                        this.scene.energy -= GameConfig.UPGRADE_COSTS.REINFORCED_STRUCTURE;
                        unit.maxHealth *= 1.5;
                        unit.health = unit.maxHealth;
                        // Refresh the context window to show updated status
                        this.show(unit.sprite.x, unit.sprite.y, unit);
                    }
                },
                enabled: this.scene.energy >= GameConfig.UPGRADE_COSTS.REINFORCED_STRUCTURE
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
            <div>• Core Temperature: ${Math.round(unit.health / unit.maxHealth * 100)}°C</div>
            <div>• Energy Efficiency: ${Math.round((this.scene.energy / GameConfig.MAX_ENERGY) * 100)}%</div>
            <div>• Structural Integrity: ${Math.round((unit.health / unit.maxHealth) * 100)}%</div>
            <div>• Defense Matrix: ${unit.defenseRating}/10</div>
        `;
        diagramDiv.appendChild(specs);

        this.container.appendChild(diagramDiv);
    }
} 
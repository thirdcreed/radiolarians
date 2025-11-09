import { CommandContext } from './CommandContext';
import { GameConfig } from '../config/gameConfig';
import { Consumer } from '../entities/Consumer';
import { Spiko } from '../entities/Spiko';
import { Honker } from '../entities/Honker';

export class MultiUnitContext extends CommandContext {
    constructor(scene) {
        super(scene);
        this.selectedUnits = new Set();
    }

    addUnitInfo(units) {
        const infoSection = document.createElement('div');
        infoSection.style.display = 'flex';
        infoSection.style.flexDirection = 'column';
        infoSection.style.gap = '10px';
        infoSection.style.alignItems = 'center';

        // Add selection count
        const count = document.createElement('div');
        count.textContent = `${units.size} Units Selected`;
        count.style.fontSize = '20px';
        count.style.fontWeight = 'bold';
        infoSection.appendChild(count);

        // Add unit type breakdown
        const breakdown = document.createElement('div');
        const typeCounts = new Map();
        units.forEach(unit => {
            let type = 'Unknown';
            if (unit === this.scene.nuclegg) type = 'Nuclegg';
            else if (unit instanceof Consumer) type = 'Consumer';
            else if (unit instanceof Spiko) type = 'Spiko';
            else if (unit instanceof Honker) type = 'Honker';
            typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
        });

        let breakdownText = '';
        typeCounts.forEach((count, type) => {
            breakdownText += `${type}: ${count}\n`;
        });
        breakdown.textContent = breakdownText;
        breakdown.style.fontSize = '14px';
        breakdown.style.color = '#aaaaaa';
        breakdown.style.textAlign = 'center';
        infoSection.appendChild(breakdown);

        this.container.appendChild(infoSection);
    }

    getUnitStats(units) {
        // For multiple units, show aggregate stats
        let totalHealth = 0;
        let maxHealth = 0;
        let totalDamage = 0;
        let totalSpeed = 0;
        let count = 0;

        units.forEach(unit => {
            if (unit.health !== undefined) {
                totalHealth += unit.health;
                maxHealth += unit.maxHealth;
                count++;
            }
            if (unit.damage !== undefined) totalDamage += unit.damage;
            if (unit.speed !== undefined) totalSpeed += unit.speed;
        });

        let stats = '';
        if (count > 0) {
            stats += `Health: ${Math.ceil(totalHealth)}/${maxHealth}\n`;
        }
        if (totalDamage > 0) {
            stats += `Damage: ${totalDamage}\n`;
        }
        if (totalSpeed > 0) {
            stats += `Speed: ${totalSpeed}`;
        }
        return stats;
    }

    getUnitCommands(units) {
        const commands = [];

        // Add commands that are common to all selected units
        if (Array.from(units).every(unit => unit instanceof Spiko)) {
            commands.push({
                label: 'Defend Target (All)',
                action: () => {
                    this.isSelectingTarget = true;
                    this.selectedUnits = units;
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
                            units.forEach(spiko => {
                                spiko.setDefendTarget(closestEntity);
                            });
                        }
                        
                        this.scene.input.off('pointerdown', clickHandler);
                        this.isSelectingTarget = false;
                        this.selectedUnits = new Set();
                    };
                    
                    this.scene.input.once('pointerdown', clickHandler);
                }
            });
        }

        return commands;
    }

    getUnitUpgrades(units) {
        // For now, no upgrades for multiple units
        return [];
    }

    show(x, y, units) {
        this.selectedUnits = units;
        super.show(x, y, units);
    }
} 
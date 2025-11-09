import { CommandContext } from './CommandContext';

export class FeelerContext extends CommandContext {
    constructor(scene) {
        super(scene);
    }

    show(x, y, feeler) {
        super.show(x, y, feeler);
        
        // Add suck toggle button
        const suckButton = this.createButton(
            'Toggle Suck',
            () => {
                feeler.toggleSuck();
                // Update button appearance based on state
                suckButton.style.backgroundColor = feeler.isSucking ? '#ff0000' : 'rgba(44, 24, 16, 0.1)';
            }
        );
        
        // Add the button to the commands section
        const commandsDiv = document.createElement('div');
        commandsDiv.className = 'commands';
        commandsDiv.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding-bottom: 20px;
            border-bottom: 1px solid rgba(44, 24, 16, 0.2);
        `;
        commandsDiv.appendChild(suckButton);
        this.container.appendChild(commandsDiv);
    }
} 
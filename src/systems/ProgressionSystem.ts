import * as Phaser from 'phaser';

export interface PlayerAbilities {
    speedBoost: boolean;
    itemMagnet: boolean;
    enhancedVision: boolean;
    fastTravel: boolean;
}

export class ProgressionSystem {
    private scene: Phaser.Scene;
    private level: number = 1;
    private xp: number = 0;
    private xpToNext: number = 100;
    private abilities: PlayerAbilities = {
        speedBoost: false,
        itemMagnet: false,
        enhancedVision: false,
        fastTravel: false
    };

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    public addXP(amount: number): void {
        this.xp += amount;
        
        while (this.xp >= this.xpToNext) {
            this.levelUp();
        }
    }

    private levelUp(): void {
        this.xp -= this.xpToNext;
        this.level++;
        this.xpToNext = Math.floor(this.xpToNext * 1.5);
        
        // Unlock abilities at certain levels
        if (this.level === 2) this.abilities.speedBoost = true;
        if (this.level === 3) this.abilities.itemMagnet = true;
        if (this.level === 4) this.abilities.enhancedVision = true;
        if (this.level === 5) this.abilities.fastTravel = true;
        
        // Notify the game scene
        const gameScene = this.scene as any;
        if (gameScene.showLevelUp) {
            gameScene.showLevelUp();
        }
        
        // Check for win condition
        if (this.level >= 10) {
            if (gameScene.showWinScreen) {
                gameScene.showWinScreen();
            }
        }
    }

    public getLevel(): number {
        return this.level;
    }

    public getXP(): number {
        return this.xp;
    }

    public getXPToNext(): number {
        return this.xpToNext;
    }

    public getProgressPercent(): number {
        return (this.xp / this.xpToNext) * 100;
    }

    public getAbilities(): PlayerAbilities {
        return { ...this.abilities };
    }

    public hasAbility(ability: keyof PlayerAbilities): boolean {
        return this.abilities[ability];
    }

    public getTotalXP(): number {
        // Calculate total XP earned (including spent on levels)
        let totalXP = this.xp;
        let currentLevelXP = 100;
        
        for (let i = 1; i < this.level; i++) {
            totalXP += currentLevelXP;
            currentLevelXP = Math.floor(currentLevelXP * 1.5);
        }
        
        return totalXP;
    }
}
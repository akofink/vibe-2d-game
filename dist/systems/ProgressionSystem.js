export class ProgressionSystem {
    constructor(scene) {
        this.level = 1;
        this.xp = 0;
        this.xpToNext = 100;
        this.abilities = {
            speedBoost: false,
            itemMagnet: false,
            enhancedVision: false,
            fastTravel: false
        };
        this.scene = scene;
    }
    addXP(amount) {
        this.xp += amount;
        while (this.xp >= this.xpToNext) {
            this.levelUp();
        }
    }
    levelUp() {
        this.xp -= this.xpToNext;
        this.level++;
        this.xpToNext = Math.floor(this.xpToNext * 1.5);
        // Unlock abilities at certain levels
        if (this.level === 2)
            this.abilities.speedBoost = true;
        if (this.level === 3)
            this.abilities.itemMagnet = true;
        if (this.level === 4)
            this.abilities.enhancedVision = true;
        if (this.level === 5)
            this.abilities.fastTravel = true;
        // Notify the game scene
        const gameScene = this.scene;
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
    getLevel() {
        return this.level;
    }
    getXP() {
        return this.xp;
    }
    getXPToNext() {
        return this.xpToNext;
    }
    getProgressPercent() {
        return (this.xp / this.xpToNext) * 100;
    }
    getAbilities() {
        return { ...this.abilities };
    }
    hasAbility(ability) {
        return this.abilities[ability];
    }
    getTotalXP() {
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
//# sourceMappingURL=ProgressionSystem.js.map
import * as Phaser from 'phaser';
export interface PlayerAbilities {
    speedBoost: boolean;
    itemMagnet: boolean;
    enhancedVision: boolean;
    fastTravel: boolean;
}
export declare class ProgressionSystem {
    private scene;
    private level;
    private xp;
    private xpToNext;
    private abilities;
    constructor(scene: Phaser.Scene);
    addXP(amount: number): void;
    private levelUp;
    getLevel(): number;
    getXP(): number;
    getXPToNext(): number;
    getProgressPercent(): number;
    getAbilities(): PlayerAbilities;
    hasAbility(ability: keyof PlayerAbilities): boolean;
    getTotalXP(): number;
}
//# sourceMappingURL=ProgressionSystem.d.ts.map
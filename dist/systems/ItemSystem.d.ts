import * as Phaser from 'phaser';
import { ItemType, EffectType, ItemDefinition, ChunkData } from '../types/GameTypes.js';
export { ItemType, EffectType } from '../types/GameTypes.js';
export declare class ItemSystem {
    private scene;
    private inventory;
    private maxInventory;
    private activeEffects;
    readonly items: Record<ItemType, ItemDefinition>;
    constructor(scene: Phaser.Scene);
    generateItems(chunk: ChunkData): void;
    collectItem(itemType: ItemType): boolean;
    applyEffect(effect: EffectType, duration?: number): void;
    updateEffects(): void;
    private removeEffect;
    getInventory(): ItemDefinition[];
    getActiveEffects(): Map<EffectType, number>;
    getInventoryCounts(): Record<string, number>;
    getSpriteKey(itemType: ItemType): string;
    getItem(itemType: ItemType): ItemDefinition;
}
//# sourceMappingURL=ItemSystem.d.ts.map
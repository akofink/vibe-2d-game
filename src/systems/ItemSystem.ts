import * as Phaser from 'phaser';
import { ItemType, EffectType, RarityType, ItemDefinition, ChunkData } from '../types/GameTypes.js';

export { ItemType, EffectType } from '../types/GameTypes.js';

export class ItemSystem {
    private scene: Phaser.Scene;
    private inventory: ItemDefinition[] = [];
    private maxInventory: number = 20;
    private activeEffects: Map<EffectType, number> = new Map();

    public readonly items: Record<ItemType, ItemDefinition> = {
        [ItemType.GEM]: { 
            name: 'Gem', 
            color: 0xFF1493, 
            value: 10, 
            effect: EffectType.SPEED, 
            rarity: RarityType.COMMON 
        },
        [ItemType.COIN]: { 
            name: 'Coin', 
            color: 0xFFD700, 
            value: 5, 
            effect: EffectType.NONE, 
            rarity: RarityType.COMMON 
        },
        [ItemType.CRYSTAL]: { 
            name: 'Crystal', 
            color: 0x9400D3, 
            value: 50, 
            effect: EffectType.VISION, 
            rarity: RarityType.RARE 
        },
        [ItemType.STAR]: { 
            name: 'Star Fragment', 
            color: 0xFFFFFF, 
            value: 100, 
            effect: EffectType.MAGNETISM, 
            rarity: RarityType.LEGENDARY 
        }
    };

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    public generateItems(chunk: ChunkData): void {
        const itemCount = Math.floor(Math.random() * 4) + 1;
        chunk.items = [];
        
        for (let i = 0; i < itemCount; i++) {
            let itemType: ItemType;
            
            // Rarity-based selection
            const rarityRoll = Math.random();
            if (rarityRoll < 0.02) itemType = ItemType.STAR;
            else if (rarityRoll < 0.1) itemType = ItemType.CRYSTAL;
            else if (rarityRoll < 0.4) itemType = ItemType.GEM;
            else itemType = ItemType.COIN;
            
            chunk.items.push({
                id: `${itemType}_${chunk.x}_${chunk.y}_${i}`,
                type: itemType,
                x: chunk.x + Math.random() * chunk.size,
                y: chunk.y + Math.random() * chunk.size,
                collected: false
            });
        }
    }

    public collectItem(itemType: ItemType): boolean {
        if (this.inventory.length >= this.maxInventory) return false;
        
        const item = this.items[itemType];
        this.inventory.push({...item, type: itemType} as any);
        
        // Apply effect
        if (item.effect !== EffectType.NONE) {
            this.applyEffect(item.effect, 10000); // 10 second duration
        }
        
        return true;
    }

    public applyEffect(effect: EffectType, duration: number = 10000): void {
        this.activeEffects.set(effect, Date.now() + duration);
        
        const gameScene = this.scene as any; // Type assertion for game-specific properties
        
        switch (effect) {
            case EffectType.SPEED:
                gameScene.playerSpeed = 300;
                break;
            case EffectType.VISION:
                this.scene.cameras.main.setZoom(1.8);
                break;
            case EffectType.MAGNETISM:
                gameScene.itemMagnetism = true;
                break;
        }
    }

    public updateEffects(): void {
        const now = Date.now();
        const effectsToRemove: EffectType[] = [];
        
        for (const [effect, endTime] of this.activeEffects) {
            if (now >= endTime) {
                effectsToRemove.push(effect);
                this.removeEffect(effect);
            }
        }
        
        effectsToRemove.forEach(effect => this.activeEffects.delete(effect));
    }

    private removeEffect(effect: EffectType): void {
        const gameScene = this.scene as any;
        
        switch (effect) {
            case EffectType.SPEED:
                gameScene.playerSpeed = 200;
                break;
            case EffectType.VISION:
                this.scene.cameras.main.setZoom(1.5);
                break;
            case EffectType.MAGNETISM:
                gameScene.itemMagnetism = false;
                break;
        }
    }

    public getInventory(): ItemDefinition[] {
        return [...this.inventory];
    }

    public getActiveEffects(): Map<EffectType, number> {
        return new Map(this.activeEffects);
    }

    public getInventoryCounts(): Record<string, number> {
        const counts: Record<string, number> = {};
        this.inventory.forEach(item => {
            counts[item.name] = (counts[item.name] || 0) + 1;
        });
        return counts;
    }

    public getSpriteKey(itemType: ItemType): string {
        switch (itemType) {
            case ItemType.GEM: return 'gem';
            case ItemType.COIN: return 'coin';
            case ItemType.CRYSTAL: return 'crystal';
            case ItemType.STAR: return 'star';
            default: return 'gem';
        }
    }

    public getItem(itemType: ItemType): ItemDefinition {
        return this.items[itemType];
    }
}
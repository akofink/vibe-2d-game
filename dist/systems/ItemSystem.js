import { ItemType, EffectType, RarityType } from '../types/GameTypes.js';
export { ItemType, EffectType } from '../types/GameTypes.js';
export class ItemSystem {
    constructor(scene) {
        this.inventory = [];
        this.maxInventory = 20;
        this.activeEffects = new Map();
        this.items = {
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
        this.scene = scene;
    }
    generateItems(chunk) {
        const itemCount = Math.floor(Math.random() * 4) + 1;
        chunk.items = [];
        for (let i = 0; i < itemCount; i++) {
            let itemType;
            // Rarity-based selection
            const rarityRoll = Math.random();
            if (rarityRoll < 0.02)
                itemType = ItemType.STAR;
            else if (rarityRoll < 0.1)
                itemType = ItemType.CRYSTAL;
            else if (rarityRoll < 0.4)
                itemType = ItemType.GEM;
            else
                itemType = ItemType.COIN;
            chunk.items.push({
                id: `${itemType}_${chunk.x}_${chunk.y}_${i}`,
                type: itemType,
                x: chunk.x + Math.random() * chunk.size,
                y: chunk.y + Math.random() * chunk.size,
                collected: false
            });
        }
    }
    collectItem(itemType) {
        if (this.inventory.length >= this.maxInventory)
            return false;
        const item = this.items[itemType];
        this.inventory.push({ ...item, type: itemType });
        // Apply effect
        if (item.effect !== EffectType.NONE) {
            this.applyEffect(item.effect, 10000); // 10 second duration
        }
        return true;
    }
    applyEffect(effect, duration = 10000) {
        this.activeEffects.set(effect, Date.now() + duration);
        const gameScene = this.scene; // Type assertion for game-specific properties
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
    updateEffects() {
        const now = Date.now();
        const effectsToRemove = [];
        for (const [effect, endTime] of this.activeEffects) {
            if (now >= endTime) {
                effectsToRemove.push(effect);
                this.removeEffect(effect);
            }
        }
        effectsToRemove.forEach(effect => this.activeEffects.delete(effect));
    }
    removeEffect(effect) {
        const gameScene = this.scene;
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
    getInventory() {
        return [...this.inventory];
    }
    getActiveEffects() {
        return new Map(this.activeEffects);
    }
    getInventoryCounts() {
        const counts = {};
        this.inventory.forEach(item => {
            counts[item.name] = (counts[item.name] || 0) + 1;
        });
        return counts;
    }
    getSpriteKey(itemType) {
        switch (itemType) {
            case ItemType.GEM: return 'gem';
            case ItemType.COIN: return 'coin';
            case ItemType.CRYSTAL: return 'crystal';
            case ItemType.STAR: return 'star';
            default: return 'gem';
        }
    }
    getItem(itemType) {
        return this.items[itemType];
    }
}
//# sourceMappingURL=ItemSystem.js.map
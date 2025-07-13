import * as Phaser from 'phaser';
import { ItemSystem, ItemType, EffectType } from './systems/ItemSystem.js';
import { DayNightCycle } from './systems/DayNightCycle.js';
import { QuestSystem } from './systems/QuestSystem.js';
import { ProgressionSystem } from './systems/ProgressionSystem.js';
import { SpriteCreator } from './sprites/SpriteCreator.js';
import { BiomeType } from './types/GameTypes.js';
export class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.playerState = {
            x: 400,
            y: 300,
            speed: 200,
            currentChunkX: 0,
            currentChunkY: 0
        };
        this.CHUNK_SIZE = 512;
        this.RENDER_DISTANCE = 2;
        this.chunks = new Map();
        this.renderedChunks = new Map();
        this.npcs = [];
        this.items = [];
        this.ui = {};
        this.currentDialog = null;
        this.nearbyNPC = null;
        this.gameWon = false;
    }
    create() {
        this.setupSystems();
        this.createSprites();
        this.setupPlayer();
        this.setupInput();
        this.setupUI();
        this.setupCamera();
        this.generateInitialChunks();
        // Load surrounding chunks after initial setup
        this.time.delayedCall(100, () => {
            this.loadNearbyChunks();
        });
    }
    setupSystems() {
        this.itemSystem = new ItemSystem(this);
        this.dayNightCycle = new DayNightCycle(this);
        this.questSystem = new QuestSystem(this);
        this.progressionSystem = new ProgressionSystem(this);
        this.spriteCreator = new SpriteCreator(this);
    }
    createSprites() {
        // Progressive sprite creation: Only create essential sprites initially
        this.spriteCreator.createPlayerSprite();
        // Create other sprites after initial setup to prevent WebGL exhaustion
        this.time.delayedCall(50, () => {
            this.spriteCreator.createNPCSprites();
            this.spriteCreator.createItemSprites();
            this.spriteCreator.createFeatureSprites();
        });
    }
    setupPlayer() {
        this.player = this.add.sprite(this.playerState.x, this.playerState.y, 'player');
        this.player.setOrigin(0.5);
        this.player.setDepth(10);
    }
    setupInput() {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,S,A,D');
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }
    setupUI() {
        // HUD Container
        this.ui.hud = this.add.container(10, 10);
        this.ui.hud.setScrollFactor(0);
        this.ui.hud.setDepth(100);
        // Status text
        this.ui.statusText = this.add.text(0, 0, '', {
            fontSize: '16px',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 8, y: 4 }
        });
        this.ui.hud.add(this.ui.statusText);
        // Progress bar background
        this.ui.progressBg = this.add.rectangle(0, 30, 200, 10, 0x333333);
        this.ui.progressBg.setOrigin(0, 0);
        this.ui.hud.add(this.ui.progressBg);
        // Progress bar
        this.ui.progressBar = this.add.rectangle(0, 30, 200, 10, 0x00ff00);
        this.ui.progressBar.setOrigin(0, 0);
        this.ui.hud.add(this.ui.progressBar);
        this.updateHUD();
    }
    setupCamera() {
        this.cameras.main.setBounds(-10000, -10000, 20000, 20000);
        this.cameras.main.startFollow(this.player);
        this.cameras.main.setZoom(1);
    }
    generateInitialChunks() {
        // Progressive loading: Start with center chunk only to prevent WebGL resource exhaustion
        // Other chunks will be loaded on demand as player moves
        this.generateChunk(0, 0);
    }
    generateChunk(chunkX, chunkY) {
        const chunkKey = `${chunkX},${chunkY}`;
        if (this.chunks.has(chunkKey)) {
            return this.chunks.get(chunkKey);
        }
        const chunk = this.createChunkData(chunkX, chunkY);
        this.chunks.set(chunkKey, chunk);
        this.renderChunk(chunk);
        return chunk;
    }
    createChunkData(chunkX, chunkY) {
        const random = new Phaser.Math.RandomDataGenerator([chunkX.toString(), chunkY.toString()]);
        const biome = this.getBiomeForChunk(chunkX, chunkY);
        const features = this.generateFeatures(random, biome);
        const npcs = this.generateNPCs(random, chunkX, chunkY);
        const items = this.generateItems(random, chunkX, chunkY);
        return {
            x: chunkX,
            y: chunkY,
            size: this.CHUNK_SIZE,
            biome,
            features,
            npcs,
            items
        };
    }
    getBiomeForChunk(chunkX, chunkY) {
        const distance = Math.sqrt(chunkX * chunkX + chunkY * chunkY);
        if (distance < 2)
            return BiomeType.FOREST;
        if (distance < 4)
            return BiomeType.PLAINS;
        if (distance < 6)
            return BiomeType.DESERT;
        if (distance < 8)
            return BiomeType.BEACH;
        return BiomeType.MOUNTAINS;
    }
    generateFeatures(random, biome) {
        const features = [];
        const featureCount = random.integerInRange(3, 8);
        const featureTypes = this.getFeatureTypesForBiome(biome);
        for (let i = 0; i < featureCount; i++) {
            const featureType = random.pick(featureTypes);
            features.push({
                type: featureType,
                x: random.integerInRange(50, this.CHUNK_SIZE - 50),
                y: random.integerInRange(50, this.CHUNK_SIZE - 50),
                scale: random.realInRange(0.8, 1.2)
            });
        }
        return features;
    }
    getFeatureTypesForBiome(biome) {
        switch (biome) {
            case BiomeType.FOREST: return ['tree', 'rock', 'flower'];
            case BiomeType.PLAINS: return ['flower', 'rock', 'tree'];
            case BiomeType.DESERT: return ['cactus', 'rock', 'tumbleweed'];
            case BiomeType.BEACH: return ['seashell', 'rock'];
            case BiomeType.MOUNTAINS: return ['rock', 'tree'];
            default: return ['rock'];
        }
    }
    generateNPCs(random, chunkX, chunkY) {
        const npcs = [];
        if (random.frac() < 0.3) {
            const npcType = random.pick(['npc', 'npc_alt1', 'npc_alt2']);
            const npcName = random.pick(['Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank']);
            npcs.push({
                id: `npc_${chunkX}_${chunkY}`,
                name: npcName,
                sprite: npcType,
                x: random.integerInRange(100, this.CHUNK_SIZE - 100),
                y: random.integerInRange(100, this.CHUNK_SIZE - 100),
                dialog: this.questSystem.generateDialog(npcName),
                questId: null
            });
        }
        return npcs;
    }
    generateItems(random, chunkX, chunkY) {
        const items = [];
        const itemCount = random.integerInRange(1, 4);
        for (let i = 0; i < itemCount; i++) {
            const itemType = random.pick([ItemType.GEM, ItemType.COIN, ItemType.CRYSTAL, ItemType.STAR]);
            items.push({
                id: `item_${chunkX}_${chunkY}_${i}`,
                type: itemType,
                x: random.integerInRange(50, this.CHUNK_SIZE - 50),
                y: random.integerInRange(50, this.CHUNK_SIZE - 50),
                collected: false
            });
        }
        return items;
    }
    renderChunk(chunk) {
        const chunkKey = `${chunk.x},${chunk.y}`;
        if (this.renderedChunks.has(chunkKey)) {
            return;
        }
        const container = this.add.container();
        const baseX = chunk.x * this.CHUNK_SIZE;
        const baseY = chunk.y * this.CHUNK_SIZE;
        // Ground
        const ground = this.add.rectangle(baseX + this.CHUNK_SIZE / 2, baseY + this.CHUNK_SIZE / 2, this.CHUNK_SIZE, this.CHUNK_SIZE, this.getBiomeColor(chunk.biome));
        container.add(ground);
        // Features
        chunk.features.forEach(feature => {
            const sprite = this.add.sprite(baseX + feature.x, baseY + feature.y, feature.type);
            sprite.setScale(feature.scale);
            container.add(sprite);
        });
        // NPCs
        chunk.npcs.forEach(npc => {
            const sprite = this.add.sprite(baseX + npc.x, baseY + npc.y, npc.sprite);
            sprite.setData('npcData', npc);
            sprite.setDepth(5);
            container.add(sprite);
            this.npcs.push(sprite);
        });
        // Items
        chunk.items.forEach(item => {
            if (!item.collected) {
                const sprite = this.add.sprite(baseX + item.x, baseY + item.y, this.itemSystem.getSpriteKey(item.type));
                sprite.setData('itemData', item);
                sprite.setDepth(3);
                container.add(sprite);
                this.items.push(sprite);
            }
        });
        this.renderedChunks.set(chunkKey, container);
    }
    getBiomeColor(biome) {
        switch (biome) {
            case BiomeType.FOREST: return 0x228B22;
            case BiomeType.PLAINS: return 0x9ACD32;
            case BiomeType.DESERT: return 0xF4A460;
            case BiomeType.BEACH: return 0xF0E68C;
            case BiomeType.MOUNTAINS: return 0x696969;
            default: return 0x228B22;
        }
    }
    update() {
        if (this.gameWon)
            return;
        this.handleMovement();
        this.checkChunkBounds();
        this.dayNightCycle.update();
        this.checkNearbyInteractions();
        this.handleSpaceInput();
        this.updateHUD();
    }
    handleMovement() {
        let velocityX = 0;
        let velocityY = 0;
        if (this.cursors.left?.isDown || this.wasd.A?.isDown)
            velocityX = -1;
        if (this.cursors.right?.isDown || this.wasd.D?.isDown)
            velocityX = 1;
        if (this.cursors.up?.isDown || this.wasd.W?.isDown)
            velocityY = -1;
        if (this.cursors.down?.isDown || this.wasd.S?.isDown)
            velocityY = 1;
        if (velocityX !== 0 || velocityY !== 0) {
            const length = Math.sqrt(velocityX * velocityX + velocityY * velocityY);
            velocityX /= length;
            velocityY /= length;
            let speed = this.playerState.speed;
            if (this.progressionSystem.hasAbility('speedBoost')) {
                speed *= 1.5;
            }
            const deltaTime = this.game.loop.delta / 1000;
            this.playerState.x += velocityX * speed * deltaTime;
            this.playerState.y += velocityY * speed * deltaTime;
            this.player.setPosition(this.playerState.x, this.playerState.y);
        }
    }
    checkChunkBounds() {
        const newChunkX = Math.floor(this.playerState.x / this.CHUNK_SIZE);
        const newChunkY = Math.floor(this.playerState.y / this.CHUNK_SIZE);
        if (newChunkX !== this.playerState.currentChunkX || newChunkY !== this.playerState.currentChunkY) {
            this.playerState.currentChunkX = newChunkX;
            this.playerState.currentChunkY = newChunkY;
            this.loadNearbyChunks();
        }
    }
    loadNearbyChunks() {
        for (let x = this.playerState.currentChunkX - this.RENDER_DISTANCE; x <= this.playerState.currentChunkX + this.RENDER_DISTANCE; x++) {
            for (let y = this.playerState.currentChunkY - this.RENDER_DISTANCE; y <= this.playerState.currentChunkY + this.RENDER_DISTANCE; y++) {
                this.generateChunk(x, y);
            }
        }
    }
    checkNearbyInteractions() {
        const interactionDistance = 50;
        let closestNPC = null;
        let closestDistance = interactionDistance;
        this.npcs.forEach(npcSprite => {
            const npcData = npcSprite.getData('npcData');
            const distance = Phaser.Math.Distance.Between(this.playerState.x, this.playerState.y, npcSprite.x, npcSprite.y);
            if (distance < closestDistance) {
                closestNPC = npcData;
                closestDistance = distance;
            }
        });
        this.nearbyNPC = closestNPC;
        // Check item collection
        this.items = this.items.filter(itemSprite => {
            const itemData = itemSprite.getData('itemData');
            if (itemData.collected)
                return false;
            const distance = Phaser.Math.Distance.Between(this.playerState.x, this.playerState.y, itemSprite.x, itemSprite.y);
            const collectDistance = this.progressionSystem.hasAbility('itemMagnet') ? 80 : 30;
            if (distance < collectDistance) {
                this.collectItem(itemData, itemSprite);
                return false;
            }
            return true;
        });
    }
    collectItem(itemData, sprite) {
        itemData.collected = true;
        sprite.destroy();
        const itemDef = this.itemSystem.getItem(itemData.type);
        this.progressionSystem.addXP(itemDef.value);
        // Apply item effects
        if (itemDef.effect === EffectType.SPEED) {
            this.playerState.speed *= 1.1;
        }
    }
    handleSpaceInput() {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            if (this.currentDialog) {
                this.closeDialog();
            }
            else if (this.nearbyNPC) {
                this.openDialog(this.nearbyNPC);
            }
        }
    }
    openDialog(npc) {
        this.currentDialog = npc;
        if (this.ui.dialog) {
            this.ui.dialog.destroy();
        }
        this.ui.dialog = this.add.container(400, 450);
        this.ui.dialog.setScrollFactor(0);
        this.ui.dialog.setDepth(200);
        const dialogBg = this.add.rectangle(0, 0, 600, 150, 0x000000, 0.8);
        const dialogText = this.add.text(0, 0, `${npc.name}: ${npc.dialog}`, {
            fontSize: '18px',
            color: '#ffffff',
            wordWrap: { width: 550 },
            align: 'center'
        }).setOrigin(0.5);
        this.ui.dialog.add([dialogBg, dialogText]);
    }
    closeDialog() {
        if (this.ui.dialog) {
            this.ui.dialog.destroy();
            this.ui.dialog = undefined;
        }
        this.currentDialog = null;
    }
    updateHUD() {
        if (!this.ui.statusText || !this.ui.progressBar)
            return;
        const level = this.progressionSystem.getLevel();
        const xp = this.progressionSystem.getXP();
        const xpToNext = this.progressionSystem.getXPToNext();
        const timeOfDay = this.dayNightCycle.getTimeString();
        this.ui.statusText.setText(`Level: ${level} | XP: ${xp}/${xpToNext} | Time: ${timeOfDay}` +
            (this.nearbyNPC ? ' | [SPACE] to talk' : ''));
        const progressPercent = this.progressionSystem.getProgressPercent();
        this.ui.progressBar.setScale(progressPercent / 100, 1);
    }
    showLevelUp() {
        if (this.ui.levelUpText) {
            this.ui.levelUpText.destroy();
        }
        this.ui.levelUpText = this.add.text(400, 200, 'LEVEL UP!', {
            fontSize: '32px',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0).setDepth(300);
        this.time.delayedCall(2000, () => {
            if (this.ui.levelUpText) {
                this.ui.levelUpText.destroy();
                this.ui.levelUpText = undefined;
            }
        });
    }
    showWinScreen() {
        this.gameWon = true;
        if (this.ui.gameWonText) {
            this.ui.gameWonText.destroy();
        }
        this.ui.gameWonText = this.add.text(400, 300, 'YOU WIN!\nReached Level 10!', {
            fontSize: '48px',
            color: '#ffff00',
            stroke: '#000000',
            strokeThickness: 3,
            align: 'center'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(300);
    }
}
//# sourceMappingURL=GameScene.js.map
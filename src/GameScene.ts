import * as Phaser from 'phaser';
import { ItemSystem, ItemType, EffectType } from './systems/ItemSystem.js';
import { DayNightCycle } from './systems/DayNightCycle.js';
import { QuestSystem } from './systems/QuestSystem.js';
import { ProgressionSystem } from './systems/ProgressionSystem.js';
import { SpriteCreator } from './sprites/SpriteCreator.js';
import { BiomeType, ChunkData, NPCData, ItemData, FeatureData } from './types/GameTypes.js';

interface PlayerState {
    x: number;
    y: number;
    speed: number;
    currentChunkX: number;
    currentChunkY: number;
}

export class GameScene extends Phaser.Scene {
    private player!: Phaser.GameObjects.Sprite;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private wasd!: {
        W: Phaser.Input.Keyboard.Key;
        A: Phaser.Input.Keyboard.Key;
        S: Phaser.Input.Keyboard.Key;
        D: Phaser.Input.Keyboard.Key;
    };
    private spaceKey!: Phaser.Input.Keyboard.Key;
    
    private playerState: PlayerState = {
        x: 400,
        y: 300,
        speed: 200,
        currentChunkX: 0,
        currentChunkY: 0
    };
    
    private readonly CHUNK_SIZE = 512;
    private readonly RENDER_DISTANCE = 2;
    
    private chunks: Map<string, ChunkData> = new Map();
    private renderedChunks: Map<string, Phaser.GameObjects.Container> = new Map();
    private npcs: Phaser.GameObjects.Sprite[] = [];
    private items: Phaser.GameObjects.Sprite[] = [];
    
    private ui: {
        dialog?: Phaser.GameObjects.Container | undefined;
        hud?: Phaser.GameObjects.Container | undefined;
        statusText?: Phaser.GameObjects.Text | undefined;
        progressBar?: Phaser.GameObjects.Rectangle | undefined;
        progressBg?: Phaser.GameObjects.Rectangle | undefined;
        gameWonText?: Phaser.GameObjects.Text | undefined;
        levelUpText?: Phaser.GameObjects.Text | undefined;
    } = {};
    
    private currentDialog: NPCData | null = null;
    private nearbyNPC: NPCData | null = null;
    
    // System instances
    private itemSystem!: ItemSystem;
    private dayNightCycle!: DayNightCycle;
    private questSystem!: QuestSystem;
    private progressionSystem!: ProgressionSystem;
    private spriteCreator!: SpriteCreator;
    
    private gameWon = false;

    constructor() {
        super({ key: 'GameScene' });
    }

    public create(): void {
        console.log('🚀 GameScene.create() started');
        this.setupSystems();
        this.generateInitialChunks(); // Create chunk data first
        this.createSprites(); // Then create sprites (which will render spawn chunk in test env)
        this.setupPlayer();
        this.setupInput();
        this.setupUI();
        this.setupCamera();
        
        // Load surrounding chunks after initial setup
        this.time.delayedCall(100, () => {
            this.loadNearbyChunks();
        });
        console.log('✅ GameScene.create() completed');
    }

    private setupSystems(): void {
        this.itemSystem = new ItemSystem(this);
        this.dayNightCycle = new DayNightCycle(this);
        this.questSystem = new QuestSystem(this);
        this.progressionSystem = new ProgressionSystem(this);
        this.spriteCreator = new SpriteCreator(this);
    }

    private createSprites(): void {
        console.log('🔧 createSprites() called');
        
        // Check if in test environment by detecting Jest mock functions
        const isTestEnvironment = (typeof (globalThis as any).jest !== 'undefined') || 
                                 (this.time && typeof this.time.delayedCall === 'function' && 
                                  (this.time.delayedCall as any).name === 'mockConstructor');
        
        console.log('🔍 Test environment check:', isTestEnvironment);
        console.log('🔍 globalThis.jest:', typeof (globalThis as any).jest);
        console.log('🔍 this.time:', !!this.time);
        console.log('🔍 delayedCall type:', this.time ? typeof this.time.delayedCall : 'no time');
        
        if (isTestEnvironment) {
            console.log('🧪 Using synchronous sprite creation for tests');
            this.createAllSpritesSync();
            return;
        }

        // Progressive sprite creation: Only create essential sprites initially
        console.log('🎮 Starting progressive sprite creation...');
        this.spriteCreator.createPlayerSprite();
        console.log('✅ Player sprite created');
        
        // Create other sprites after initial setup to prevent WebGL exhaustion
        console.log('⏰ Scheduling other sprites creation in 200ms...');
        this.time.delayedCall(200, () => {
            console.log('🎨 Creating all sprite textures...');
            this.spriteCreator.createNPCSprites();
            this.spriteCreator.createItemSprites(); 
            this.spriteCreator.createFeatureSprites();
            console.log('✅ All sprite textures created, scheduling chunk update...');
            
            // Re-render existing chunks now that all textures are available
            // Give more time for texture generation to complete
            this.time.delayedCall(200, () => {
                console.log('🔄 Starting chunk update process...');
                
                // First render the spawn chunk if it hasn't been rendered yet
                const spawnChunk = this.chunks.get('0,0');
                if (spawnChunk && !this.renderedChunks.has('0,0')) {
                    console.log('🏠 Rendering spawn chunk with textures ready');
                    this.renderChunk(spawnChunk);
                }
                
                this.updateExistingChunks();
            });
        });
    }

    private createAllSpritesSync(): void {
        // For tests: create all sprites synchronously
        this.spriteCreator.createPlayerSprite();
        this.spriteCreator.createNPCSprites();
        this.spriteCreator.createItemSprites(); 
        this.spriteCreator.createFeatureSprites();
        
        // Render spawn chunk immediately for tests (textures available synchronously)
        const spawnChunk = this.chunks.get('0,0');
        if (spawnChunk && !this.renderedChunks.has('0,0')) {
            this.renderChunk(spawnChunk);
        }
    }

    private setupPlayer(): void {
        this.player = this.add.sprite(this.playerState.x, this.playerState.y, 'player');
        this.player.setOrigin(0.5);
        this.player.setDepth(10);
    }

    private setupInput(): void {
        this.cursors = this.input.keyboard!.createCursorKeys();
        this.wasd = this.input.keyboard!.addKeys('W,S,A,D') as any;
        this.spaceKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    private setupUI(): void {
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

    private setupCamera(): void {
        this.cameras.main.setBounds(-10000, -10000, 20000, 20000);
        this.cameras.main.startFollow(this.player);
        this.cameras.main.setZoom(1);
    }

    private generateInitialChunks(): void {
        // Progressive loading: Start with center chunk only to prevent WebGL resource exhaustion
        // Other chunks will be loaded on demand as player moves
        
        // IMPORTANT: Don't render the spawn chunk immediately - wait for textures
        // Generate chunk data but defer rendering until after sprite creation
        const chunkKey = '0,0';
        if (!this.chunks.has(chunkKey)) {
            const chunk = this.createChunkData(0, 0);
            this.chunks.set(chunkKey, chunk);
            console.log('📋 Created spawn chunk data, deferring render until textures ready');
        }
    }

    private generateChunk(chunkX: number, chunkY: number): ChunkData {
        const chunkKey = `${chunkX},${chunkY}`;
        
        if (this.chunks.has(chunkKey)) {
            return this.chunks.get(chunkKey)!;
        }

        const chunk = this.createChunkData(chunkX, chunkY);
        this.chunks.set(chunkKey, chunk);
        this.renderChunk(chunk);
        
        return chunk;
    }

    private createChunkData(chunkX: number, chunkY: number): ChunkData {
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

    private getBiomeForChunk(chunkX: number, chunkY: number): BiomeType {
        const distance = Math.sqrt(chunkX * chunkX + chunkY * chunkY);
        
        if (distance < 2) return BiomeType.FOREST;
        if (distance < 4) return BiomeType.PLAINS;
        if (distance < 6) return BiomeType.DESERT;
        if (distance < 8) return BiomeType.BEACH;
        return BiomeType.MOUNTAINS;
    }

    private generateFeatures(random: Phaser.Math.RandomDataGenerator, biome: BiomeType): FeatureData[] {
        const features: FeatureData[] = [];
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

    private getFeatureTypesForBiome(biome: BiomeType): string[] {
        switch (biome) {
            case BiomeType.FOREST: return ['tree', 'rock', 'flower'];
            case BiomeType.PLAINS: return ['flower', 'rock', 'tree'];
            case BiomeType.DESERT: return ['cactus', 'rock', 'tumbleweed'];
            case BiomeType.BEACH: return ['seashell', 'rock'];
            case BiomeType.MOUNTAINS: return ['rock', 'tree'];
            default: return ['rock'];
        }
    }

    private generateNPCs(random: Phaser.Math.RandomDataGenerator, chunkX: number, chunkY: number): NPCData[] {
        const npcs: NPCData[] = [];
        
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

    private generateItems(random: Phaser.Math.RandomDataGenerator, chunkX: number, chunkY: number): ItemData[] {
        const items: ItemData[] = [];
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

    private renderChunk(chunk: ChunkData): void {
        const chunkKey = `${chunk.x},${chunk.y}`;
        
        if (this.renderedChunks.has(chunkKey)) {
            return;
        }

        const container = this.add.container();
        const baseX = chunk.x * this.CHUNK_SIZE;
        const baseY = chunk.y * this.CHUNK_SIZE;

        // Ground
        const ground = this.add.rectangle(
            baseX + this.CHUNK_SIZE / 2,
            baseY + this.CHUNK_SIZE / 2,
            this.CHUNK_SIZE,
            this.CHUNK_SIZE,
            this.getBiomeColor(chunk.biome)
        );
        container.add(ground);

        // Features (only render if texture exists)
        console.log(`🏞️ Rendering ${chunk.features.length} features for chunk ${chunk.x},${chunk.y}`);
        let featuresRendered = 0;
        let featuresSkipped = 0;
        
        chunk.features.forEach(feature => {
            // Check if texture exists before creating sprite (handle test environment)
            if (this.textures && this.textures.exists(feature.type)) {
                const sprite = this.add.sprite(
                    baseX + feature.x,
                    baseY + feature.y,
                    feature.type
                );
                sprite.setScale(feature.scale);
                container.add(sprite);
                featuresRendered++;
                console.log(`✅ Rendered ${feature.type} feature`);
            } else {
                featuresSkipped++;
                console.log(`❌ Skipped ${feature.type} feature - texture not ready`);
            }
        });
        
        console.log(`📊 Chunk ${chunk.x},${chunk.y}: ${featuresRendered} rendered, ${featuresSkipped} skipped`);
        if (featuresSkipped > 0) {
            console.log('⚠️  Some features skipped - will retry later via updateExistingChunks()');
        }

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

    private getBiomeColor(biome: BiomeType): number {
        switch (biome) {
            case BiomeType.FOREST: return 0x228B22;
            case BiomeType.PLAINS: return 0x9ACD32;
            case BiomeType.DESERT: return 0xF4A460;
            case BiomeType.BEACH: return 0xF0E68C;
            case BiomeType.MOUNTAINS: return 0x696969;
            default: return 0x228B22;
        }
    }

    private updateExistingChunks(): void {
        // Re-render existing chunks to add features that now have textures
        console.log('🔄 Updating existing chunks with new textures...');
        
        let texturesReady = 0;
        let texturesExpected = 0;
        
        // Check how many textures are actually ready
        const expectedTextures = ['tree', 'rock', 'flower', 'cactus', 'tumbleweed', 'seashell'];
        expectedTextures.forEach(textureName => {
            texturesExpected++;
            if (this.textures && this.textures.exists(textureName)) {
                texturesReady++;
            }
        });
        
        console.log(`Textures ready: ${texturesReady}/${texturesExpected}`);
        
        // If not enough textures are ready, retry later
        if (texturesReady < texturesExpected / 2) {
            console.log('⏰ Not enough textures ready, retrying in 300ms...');
            this.time.delayedCall(300, () => {
                this.updateExistingChunks();
            });
            return;
        }

        let spritesAdded = 0;
        this.renderedChunks.forEach((container, chunkKey) => {
            const chunk = this.chunks.get(chunkKey);
            if (!chunk) return;

            const baseX = chunk.x * this.CHUNK_SIZE;
            const baseY = chunk.y * this.CHUNK_SIZE;

            // Add missing feature sprites that now have textures
            chunk.features.forEach(feature => {
                if (this.textures && this.textures.exists(feature.type)) {
                    // Check if this feature sprite already exists in the container
                    const existingSprite = container.list.find((child: any) => 
                        child.texture && child.texture.key === feature.type &&
                        Math.abs(child.x - (baseX + feature.x)) < 1 &&
                        Math.abs(child.y - (baseY + feature.y)) < 1
                    );

                    if (!existingSprite) {
                        const sprite = this.add.sprite(
                            baseX + feature.x,
                            baseY + feature.y,
                            feature.type
                        );
                        sprite.setScale(feature.scale);
                        container.add(sprite);
                        spritesAdded++;
                        console.log(`✅ Added ${feature.type} sprite at ${baseX + feature.x}, ${baseY + feature.y}`);
                    }
                } else {
                    console.log(`❌ Texture ${feature.type} still not available`);
                }
            });
        });
        
        console.log(`🎯 Added ${spritesAdded} feature sprites to existing chunks`);
    }

    public update(): void {
        if (this.gameWon) return;

        this.handleMovement();
        this.checkChunkBounds();
        this.dayNightCycle.update();
        this.checkNearbyInteractions();
        this.handleSpaceInput();
        this.updateHUD();
    }

    private handleMovement(): void {
        let velocityX = 0;
        let velocityY = 0;

        if (this.cursors.left?.isDown || this.wasd.A?.isDown) velocityX = -1;
        if (this.cursors.right?.isDown || this.wasd.D?.isDown) velocityX = 1;
        if (this.cursors.up?.isDown || this.wasd.W?.isDown) velocityY = -1;
        if (this.cursors.down?.isDown || this.wasd.S?.isDown) velocityY = 1;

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

    private checkChunkBounds(): void {
        const newChunkX = Math.floor(this.playerState.x / this.CHUNK_SIZE);
        const newChunkY = Math.floor(this.playerState.y / this.CHUNK_SIZE);

        if (newChunkX !== this.playerState.currentChunkX || newChunkY !== this.playerState.currentChunkY) {
            this.playerState.currentChunkX = newChunkX;
            this.playerState.currentChunkY = newChunkY;
            this.loadNearbyChunks();
        }
    }

    private loadNearbyChunks(): void {
        for (let x = this.playerState.currentChunkX - this.RENDER_DISTANCE; 
             x <= this.playerState.currentChunkX + this.RENDER_DISTANCE; x++) {
            for (let y = this.playerState.currentChunkY - this.RENDER_DISTANCE; 
                 y <= this.playerState.currentChunkY + this.RENDER_DISTANCE; y++) {
                this.generateChunk(x, y);
            }
        }
    }

    private checkNearbyInteractions(): void {
        const interactionDistance = 50;
        let closestNPC: NPCData | null = null;
        let closestDistance = interactionDistance;

        this.npcs.forEach(npcSprite => {
            const npcData = npcSprite.getData('npcData') as NPCData;
            const distance = Phaser.Math.Distance.Between(
                this.playerState.x, this.playerState.y,
                npcSprite.x, npcSprite.y
            );

            if (distance < closestDistance) {
                closestNPC = npcData;
                closestDistance = distance;
            }
        });

        this.nearbyNPC = closestNPC;

        // Check item collection
        this.items = this.items.filter(itemSprite => {
            const itemData = itemSprite.getData('itemData') as ItemData;
            if (itemData.collected) return false;

            const distance = Phaser.Math.Distance.Between(
                this.playerState.x, this.playerState.y,
                itemSprite.x, itemSprite.y
            );

            const collectDistance = this.progressionSystem.hasAbility('itemMagnet') ? 80 : 30;

            if (distance < collectDistance) {
                this.collectItem(itemData, itemSprite);
                return false;
            }
            return true;
        });
    }

    private collectItem(itemData: ItemData, sprite: Phaser.GameObjects.Sprite): void {
        itemData.collected = true;
        sprite.destroy();

        const itemDef = this.itemSystem.getItem(itemData.type);
        this.progressionSystem.addXP(itemDef.value);

        // Apply item effects
        if (itemDef.effect === EffectType.SPEED) {
            this.playerState.speed *= 1.1;
        }
    }

    private handleSpaceInput(): void {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            if (this.currentDialog) {
                this.closeDialog();
            } else if (this.nearbyNPC) {
                this.openDialog(this.nearbyNPC);
            }
        }
    }

    private openDialog(npc: NPCData): void {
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

    private closeDialog(): void {
        if (this.ui.dialog) {
            this.ui.dialog.destroy();
            this.ui.dialog = undefined;
        }
        this.currentDialog = null;
    }

    private updateHUD(): void {
        if (!this.ui.statusText || !this.ui.progressBar) return;

        const level = this.progressionSystem.getLevel();
        const xp = this.progressionSystem.getXP();
        const xpToNext = this.progressionSystem.getXPToNext();
        const timeOfDay = this.dayNightCycle.getTimeString();

        this.ui.statusText.setText(
            `Level: ${level} | XP: ${xp}/${xpToNext} | Time: ${timeOfDay}` +
            (this.nearbyNPC ? ' | [SPACE] to talk' : '')
        );

        const progressPercent = this.progressionSystem.getProgressPercent();
        this.ui.progressBar.setScale(progressPercent / 100, 1);
    }

    public showLevelUp(): void {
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

    public showWinScreen(): void {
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
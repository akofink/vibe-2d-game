// Simplified working version with all features
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    preload() {
        // Create simple graphics instead of complex SVG
        this.createSimpleSprites();
    }

    createSimpleSprites() {
        // Player sprite
        const playerGraphics = this.add.graphics();
        playerGraphics.fillStyle(0x3498db);
        playerGraphics.fillCircle(16, 16, 14);
        playerGraphics.generateTexture('player', 32, 32);
        playerGraphics.destroy();

        // NPC sprite
        const npcGraphics = this.add.graphics();
        npcGraphics.fillStyle(0xe74c3c);
        npcGraphics.fillCircle(16, 16, 14);
        npcGraphics.generateTexture('npc', 32, 32);
        npcGraphics.destroy();

        // Item sprites
        const itemTypes = {
            gem: 0xFF1493,
            coin: 0xFFD700,
            crystal: 0x9400D3,
            star: 0xFFFFFF
        };

        Object.entries(itemTypes).forEach(([name, color]) => {
            const itemGraphics = this.add.graphics();
            itemGraphics.fillStyle(color);
            itemGraphics.fillCircle(6, 6, 6);
            itemGraphics.generateTexture(name, 12, 12);
            itemGraphics.destroy();
        });

        // Feature sprites
        const features = {
            tree: { color: 0x228B22, size: 16 },
            rock: { color: 0x696969, size: 12 },
            flower: { color: 0xFF69B4, size: 8 },
            cactus: { color: 0x9ACD32, size: 14 },
            tumbleweed: { color: 0xDEB887, size: 10 },
            seashell: { color: 0xF0E68C, size: 6 }
        };

        Object.entries(features).forEach(([name, feature]) => {
            const graphic = this.add.graphics();
            graphic.fillStyle(feature.color);
            graphic.fillCircle(feature.size/2, feature.size/2, feature.size/2);
            graphic.generateTexture(name, feature.size, feature.size);
            graphic.destroy();
        });

        // Biome textures
        const biomes = {
            grass: { color: 0x27ae60, lightColor: 0x2ecc71 },
            sand: { color: 0xf39c12, lightColor: 0xf1c40f },
            water: { color: 0x3498db, lightColor: 0x5dade2 },
            dirt: { color: 0x8b4513, lightColor: 0xa0522d },
            mud: { color: 0x654321, lightColor: 0x7d5a3a }
        };

        Object.entries(biomes).forEach(([name, biome]) => {
            const pattern = this.add.graphics();
            pattern.fillStyle(biome.color);
            pattern.fillRect(0, 0, 64, 64);
            
            pattern.fillStyle(biome.lightColor);
            for (let i = 0; i < 15; i++) {
                const x = Math.random() * 64;
                const y = Math.random() * 64;
                pattern.fillCircle(x, y, 2);
            }
            
            pattern.generateTexture(name, 64, 64);
            pattern.destroy();
        });
    }

    create() {
        // Initialize game state
        this.initializeGameSystems();
        
        // Set world bounds
        this.physics.world.setBounds(-5000, -5000, 10000, 10000);
        
        // Create player
        this.player = this.physics.add.sprite(0, 0, 'player');
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(28, 28);
        
        // Camera setup
        this.cameras.main.startFollow(this.player);
        this.cameras.main.setZoom(1.5);
        
        // Controls
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,S,A,D');
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        
        // Game groups
        this.worldObjects = this.physics.add.group();
        this.npcs = this.physics.add.group();
        this.items = this.physics.add.group();
        
        // UI
        this.createUI();
        
        // Generate initial terrain
        this.generateInitialTerrain();
    }

    initializeGameSystems() {
        // Player stats
        this.playerSpeed = 200;
        this.level = 1;
        this.xp = 0;
        this.xpToNext = 100;
        
        // Game time
        this.gameTime = 6; // Start at 6 AM
        this.timeSpeed = 0.01;
        this.currentPhase = 'day';
        
        // Inventory
        this.inventory = {};
        this.activeEffects = new Map();
        
        // Quest system
        this.activeQuests = [{
            id: 'collect_gems',
            title: 'Gem Collector',
            description: 'Collect 5 gems',
            type: 'collect',
            target: 'gem',
            amount: 5,
            current: 0
        }];
        
        // Dialog system
        this.dialogActive = false;
        this.dialogBox = null;
        
        // Generated chunks
        this.activeChunks = new Map();
        this.lastBiome = null;
        
        // Effects
        this.itemMagnetism = false;
        
        // Biome data
        this.biomes = {
            grass: { features: ['tree', 'flower', 'rock'] },
            sand: { features: ['cactus', 'rock', 'tumbleweed'] },
            water: { features: ['seashell', 'rock'] },
            dirt: { features: ['rock', 'flower'] },
            mud: { features: ['rock', 'tree'] }
        };
        
        // Items data
        this.itemData = {
            gem: { name: 'Gem', value: 10, effect: 'speed' },
            coin: { name: 'Coin', value: 5, effect: 'none' },
            crystal: { name: 'Crystal', value: 50, effect: 'vision' },
            star: { name: 'Star Fragment', value: 100, effect: 'magnetism' }
        };
    }

    createUI() {
        this.positionText = this.add.text(10, 10, '', {
            fontSize: '16px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0).setDepth(2000);
        
        this.timeText = this.add.text(10, 40, '', {
            fontSize: '16px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0).setDepth(2000);
        
        this.levelText = this.add.text(10, 70, '', {
            fontSize: '16px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0).setDepth(2000);
        
        this.questText = this.add.text(10, 100, '', {
            fontSize: '14px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 },
            wordWrap: { width: 300 }
        }).setScrollFactor(0).setDepth(2000);
        
        this.inventoryText = this.add.text(10, 160, '', {
            fontSize: '14px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0).setDepth(2000);
    }

    generateInitialTerrain() {
        // Generate a 3x3 grid of chunks around player
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                this.generateChunk(dx, dy);
            }
        }
    }

    generateChunk(chunkX, chunkY) {
        const chunkKey = `${chunkX},${chunkY}`;
        if (this.activeChunks.has(chunkKey)) return;

        const chunkSize = 512;
        const chunk = {
            x: chunkX * chunkSize,
            y: chunkY * chunkSize,
            biome: this.getBiome(chunkX, chunkY)
        };

        // Create background
        const bg = this.add.tileSprite(chunk.x, chunk.y, chunkSize, chunkSize, chunk.biome);
        bg.setOrigin(0, 0);
        bg.setDepth(-1);

        // Add features
        this.generateFeatures(chunk);
        this.generateItems(chunk);
        this.generateNPCs(chunk);

        this.activeChunks.set(chunkKey, chunk);
    }

    getBiome(chunkX, chunkY) {
        const hash = Math.abs(chunkX * 73 + chunkY * 37) % 100;
        if (hash < 40) return 'grass';
        if (hash < 60) return 'sand';
        if (hash < 70) return 'water';
        if (hash < 85) return 'dirt';
        return 'mud';
    }

    generateFeatures(chunk) {
        const features = this.biomes[chunk.biome].features;
        const featureCount = Math.floor(Math.random() * 8) + 2;
        
        for (let i = 0; i < featureCount; i++) {
            const feature = features[Math.floor(Math.random() * features.length)];
            const x = chunk.x + Math.random() * 512;
            const y = chunk.y + Math.random() * 512;
            
            const obj = this.add.image(x, y, feature);
            obj.setDepth(1);
            this.worldObjects.add(obj);
        }
    }

    generateItems(chunk) {
        const itemCount = Math.floor(Math.random() * 4) + 1;
        
        for (let i = 0; i < itemCount; i++) {
            const rarityRoll = Math.random();
            let itemType;
            if (rarityRoll < 0.02) itemType = 'star';
            else if (rarityRoll < 0.1) itemType = 'crystal';
            else if (rarityRoll < 0.4) itemType = 'gem';
            else itemType = 'coin';
            
            const x = chunk.x + Math.random() * 512;
            const y = chunk.y + Math.random() * 512;
            
            const item = this.physics.add.sprite(x, y, itemType);
            item.setDepth(2);
            item.itemType = itemType;
            this.items.add(item);
            
            // Sparkle effect for rare items
            if (itemType === 'crystal' || itemType === 'star') {
                this.tweens.add({
                    targets: item,
                    scaleX: 1.2,
                    scaleY: 1.2,
                    duration: 1000,
                    yoyo: true,
                    repeat: -1
                });
            }
        }
    }

    generateNPCs(chunk) {
        if (Math.random() < 0.3) {
            const x = chunk.x + Math.random() * 512;
            const y = chunk.y + Math.random() * 512;
            
            const npc = this.physics.add.sprite(x, y, 'npc');
            npc.setDepth(2);
            npc.conversationId = Math.floor(Math.random() * 3);
            this.npcs.add(npc);
        }
    }

    update() {
        // Update time
        this.updateTime();
        
        // Handle dialog
        if (this.dialogActive) {
            this.handleDialogInput();
            return;
        }
        
        // Movement
        this.handleMovement();
        
        // Interactions
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            this.handleInteractions();
        }
        
        // Item collection and magnetism
        this.handleItems();
        
        // Update effects
        this.updateEffects();
        
        // Generate more terrain
        this.updateTerrain();
        
        // Update UI
        this.updateUI();
    }

    updateTime() {
        this.gameTime += this.timeSpeed;
        if (this.gameTime >= 24) this.gameTime = 0;
        
        const oldPhase = this.currentPhase;
        
        if (this.gameTime >= 6 && this.gameTime < 18) {
            this.currentPhase = 'day';
        } else if (this.gameTime >= 18 && this.gameTime < 20) {
            this.currentPhase = 'sunset';
        } else if (this.gameTime >= 20 || this.gameTime < 6) {
            this.currentPhase = 'night';
        } else {
            this.currentPhase = 'sunrise';
        }
        
        if (oldPhase !== this.currentPhase) {
            this.updateLighting();
        }
    }

    updateLighting() {
        const camera = this.cameras.main;
        switch (this.currentPhase) {
            case 'day':
                camera.setTint(0xffffff);
                break;
            case 'sunset':
                camera.setTint(0xff8c42);
                break;
            case 'night':
                camera.setTint(0x4a5568);
                break;
            case 'sunrise':
                camera.setTint(0xffeaa7);
                break;
        }
    }

    handleMovement() {
        this.player.body.setVelocity(0);
        let isMoving = false;
        
        if (this.cursors.left.isDown || this.wasd.A.isDown) {
            this.player.body.setVelocityX(-this.playerSpeed);
            isMoving = true;
        } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
            this.player.body.setVelocityX(this.playerSpeed);
            isMoving = true;
        }
        
        if (this.cursors.up.isDown || this.wasd.W.isDown) {
            this.player.body.setVelocityY(-this.playerSpeed);
            isMoving = true;
        } else if (this.cursors.down.isDown || this.wasd.S.isDown) {
            this.player.body.setVelocityY(this.playerSpeed);
            isMoving = true;
        }
        
        // Normalize diagonal movement
        if (isMoving && this.player.body.velocity.x !== 0 && this.player.body.velocity.y !== 0) {
            const normalizedSpeed = this.playerSpeed / Math.sqrt(2);
            this.player.body.setVelocity(
                this.player.body.velocity.x > 0 ? normalizedSpeed : -normalizedSpeed,
                this.player.body.velocity.y > 0 ? normalizedSpeed : -normalizedSpeed
            );
        }
    }

    handleInteractions() {
        // Check for nearby NPCs
        this.npcs.children.entries.forEach(npc => {
            const distance = Phaser.Math.Distance.Between(
                this.player.x, this.player.y, npc.x, npc.y
            );
            
            if (distance < 50) {
                this.startDialog(npc);
            }
        });
    }

    handleItems() {
        // Item magnetism
        if (this.itemMagnetism) {
            this.items.children.entries.forEach(item => {
                const distance = Phaser.Math.Distance.Between(
                    this.player.x, this.player.y, item.x, item.y
                );
                
                if (distance < 100) {
                    this.physics.moveToObject(item, this.player, 200);
                }
            });
        }
        
        // Item collection
        this.items.children.entries.forEach(item => {
            const distance = Phaser.Math.Distance.Between(
                this.player.x, this.player.y, item.x, item.y
            );
            
            if (distance < 20) {
                this.collectItem(item);
            }
        });
    }

    collectItem(item) {
        const itemType = item.itemType;
        const itemInfo = this.itemData[itemType];
        
        // Add to inventory
        this.inventory[itemType] = (this.inventory[itemType] || 0) + 1;
        
        // Add XP
        this.addXP(itemInfo.value);
        
        // Apply effect
        if (itemInfo.effect !== 'none') {
            this.applyEffect(itemInfo.effect);
        }
        
        // Update quest
        this.updateQuest('collect', itemType);
        
        // Play sound and effect
        this.playSound(800, 0.1);
        this.showFloatingText(item.x, item.y, `+${itemInfo.value} XP`);
        
        item.destroy();
    }

    applyEffect(effect) {
        this.activeEffects.set(effect, Date.now() + 10000); // 10 seconds
        
        switch (effect) {
            case 'speed':
                this.playerSpeed = 300;
                break;
            case 'vision':
                this.cameras.main.setZoom(1.8);
                break;
            case 'magnetism':
                this.itemMagnetism = true;
                break;
        }
    }

    updateEffects() {
        const now = Date.now();
        const toRemove = [];
        
        for (const [effect, endTime] of this.activeEffects) {
            if (now >= endTime) {
                toRemove.push(effect);
                this.removeEffect(effect);
            }
        }
        
        toRemove.forEach(effect => this.activeEffects.delete(effect));
    }

    removeEffect(effect) {
        switch (effect) {
            case 'speed':
                this.playerSpeed = 200;
                break;
            case 'vision':
                this.cameras.main.setZoom(1.5);
                break;
            case 'magnetism':
                this.itemMagnetism = false;
                break;
        }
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
        
        this.playSound(600, 0.3);
        this.showFloatingText(this.player.x, this.player.y - 30, 'LEVEL UP!');
    }

    updateQuest(type, data) {
        this.activeQuests.forEach(quest => {
            if (quest.type === type && data === quest.target) {
                quest.current++;
                if (quest.current >= quest.amount) {
                    this.completeQuest(quest);
                }
            }
        });
    }

    completeQuest(quest) {
        this.activeQuests = this.activeQuests.filter(q => q.id !== quest.id);
        this.addXP(100);
        this.playSound(1000, 0.5);
        this.showFloatingText(this.player.x, this.player.y - 30, 'QUEST COMPLETE!');
    }

    startDialog(npc) {
        this.dialogActive = true;
        
        const gameWidth = this.game.config.width;
        const gameHeight = this.game.config.height;
        
        this.dialogBox = this.add.rectangle(gameWidth / 2, gameHeight - 100, gameWidth - 40, 160, 0x000000, 0.8)
            .setScrollFactor(0)
            .setDepth(1000);
        
        this.dialogText = this.add.text(30, gameHeight - 170, 'Hello there, traveler! Keep exploring and collecting gems!', {
            fontSize: '18px',
            fill: '#ffffff',
            wordWrap: { width: gameWidth - 80 }
        }).setScrollFactor(0).setDepth(1001);
        
        this.dialogInstruction = this.add.text(30, gameHeight - 50, 'Press SPACE to continue', {
            fontSize: '16px',
            fill: '#cccccc'
        }).setScrollFactor(0).setDepth(1001);
    }

    handleDialogInput() {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            this.endDialog();
        }
    }

    endDialog() {
        this.dialogActive = false;
        
        if (this.dialogBox) {
            this.dialogBox.destroy();
            this.dialogText.destroy();
            this.dialogInstruction.destroy();
        }
    }

    updateTerrain() {
        const chunkSize = 512;
        const playerChunkX = Math.floor(this.player.x / chunkSize);
        const playerChunkY = Math.floor(this.player.y / chunkSize);
        
        // Generate chunks around player
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 2; dy++) {
                this.generateChunk(playerChunkX + dx, playerChunkY + dy);
            }
        }
    }

    updateUI() {
        const x = Math.round(this.player.x);
        const y = Math.round(this.player.y);
        this.positionText.setText(`Position: (${x}, ${y})`);
        
        const hours = Math.floor(this.gameTime);
        const minutes = Math.floor((this.gameTime % 1) * 60);
        this.timeText.setText(`Time: ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} (${this.currentPhase})`);
        
        this.levelText.setText(`Level: ${this.level} | XP: ${this.xp}/${this.xpToNext}`);
        
        let questDisplay = 'Active Quests:\n';
        this.activeQuests.forEach(quest => {
            questDisplay += `${quest.title}: ${quest.current}/${quest.amount}\n`;
        });
        this.questText.setText(questDisplay);
        
        let inventoryDisplay = 'Inventory:\n';
        Object.entries(this.inventory).forEach(([item, count]) => {
            inventoryDisplay += `${this.itemData[item].name}: ${count}\n`;
        });
        this.inventoryText.setText(inventoryDisplay);
    }

    showFloatingText(x, y, text) {
        const floatingText = this.add.text(x, y, text, {
            fontSize: '16px',
            fill: '#FFD700',
            stroke: '#000',
            strokeThickness: 2
        }).setDepth(3000);
        
        this.tweens.add({
            targets: floatingText,
            y: y - 50,
            alpha: 0,
            duration: 1000,
            onComplete: () => floatingText.destroy()
        });
    }

    playSound(frequency, duration) {
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                return; // Audio not supported
            }
        }
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            // Audio failed, continue silently
        }
    }
}

// Game configuration
const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    parent: 'game-container',
    backgroundColor: '#2c3e50',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: GameScene,
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

// Initialize the game
const game = new Phaser.Game(config);

// Handle window resize
window.addEventListener('resize', () => {
    game.scale.resize(window.innerWidth, window.innerHeight);
});
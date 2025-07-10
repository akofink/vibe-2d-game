// Item system
class ItemSystem {
    constructor(scene) {
        this.scene = scene;
        this.inventory = [];
        this.maxInventory = 20;
        this.items = {
            gem: { name: 'Gem', color: 0xFF1493, value: 10, effect: 'speed', rarity: 'common' },
            coin: { name: 'Coin', color: 0xFFD700, value: 5, effect: 'none', rarity: 'common' },
            crystal: { name: 'Crystal', color: 0x9400D3, value: 50, effect: 'vision', rarity: 'rare' },
            star: { name: 'Star Fragment', color: 0xFFFFFF, value: 100, effect: 'magnetism', rarity: 'legendary' }
        };
        this.activeEffects = new Map();
    }

    generateItems(chunk) {
        const itemCount = Math.floor(Math.random() * 4) + 1;
        chunk.items = [];
        
        for (let i = 0; i < itemCount; i++) {
            const itemTypes = Object.keys(this.items);
            let itemType;
            
            // Rarity-based selection
            const rarityRoll = Math.random();
            if (rarityRoll < 0.02) itemType = 'star';
            else if (rarityRoll < 0.1) itemType = 'crystal';
            else if (rarityRoll < 0.4) itemType = 'gem';
            else itemType = 'coin';
            
            chunk.items.push({
                type: itemType,
                x: chunk.x + Math.random() * chunk.size,
                y: chunk.y + Math.random() * chunk.size,
                id: `${itemType}_${chunk.x}_${chunk.y}_${i}`
            });
        }
    }

    collectItem(itemType) {
        if (this.inventory.length >= this.maxInventory) return false;
        
        const item = this.items[itemType];
        this.inventory.push({...item, type: itemType});
        
        // Apply effect
        if (item.effect !== 'none') {
            this.applyEffect(item.effect, 10000); // 10 second duration
        }
        
        return true;
    }

    applyEffect(effect, duration) {
        this.activeEffects.set(effect, Date.now() + duration);
        
        switch (effect) {
            case 'speed':
                this.scene.playerSpeed = 300;
                break;
            case 'vision':
                this.scene.cameras.main.setZoom(1.8);
                break;
            case 'magnetism':
                this.scene.itemMagnetism = true;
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
        switch (effect) {
            case 'speed':
                this.scene.playerSpeed = 200;
                break;
            case 'vision':
                this.scene.cameras.main.setZoom(1.5);
                break;
            case 'magnetism':
                this.scene.itemMagnetism = false;
                break;
        }
    }
}

// Day/Night cycle system
class DayNightCycle {
    constructor(scene) {
        this.scene = scene;
        this.time = 0; // 0-24 hour cycle
        this.speed = 0.01; // How fast time passes
        this.currentPhase = 'day';
    }

    update() {
        this.time += this.speed;
        if (this.time >= 24) this.time = 0;
        
        const oldPhase = this.currentPhase;
        
        if (this.time >= 6 && this.time < 18) {
            this.currentPhase = 'day';
        } else if (this.time >= 18 && this.time < 20) {
            this.currentPhase = 'sunset';
        } else if (this.time >= 20 || this.time < 6) {
            this.currentPhase = 'night';
        } else {
            this.currentPhase = 'sunrise';
        }
        
        if (oldPhase !== this.currentPhase) {
            this.updateLighting();
        }
    }

    updateLighting() {
        // Create or update lighting overlay
        if (!this.lightingOverlay) {
            this.lightingOverlay = this.scene.add.rectangle(
                this.scene.game.config.width / 2, 
                this.scene.game.config.height / 2,
                this.scene.game.config.width * 2, 
                this.scene.game.config.height * 2,
                0xffffff, 0.0
            ).setScrollFactor(0).setDepth(10000);
        }
        
        switch (this.currentPhase) {
            case 'day':
                this.lightingOverlay.setFillStyle(0xffffff, 0.0);
                break;
            case 'sunset':
                this.lightingOverlay.setFillStyle(0xff8c42, 0.2);
                break;
            case 'night':
                this.lightingOverlay.setFillStyle(0x1a1a2e, 0.4);
                break;
            case 'sunrise':
                this.lightingOverlay.setFillStyle(0xffeaa7, 0.1);
                break;
        }
    }

    getTimeString() {
        const hours = Math.floor(this.time);
        const minutes = Math.floor((this.time % 1) * 60);
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }
}

// Quest system
class QuestSystem {
    constructor(scene) {
        this.scene = scene;
        this.activeQuests = [];
        this.completedQuests = [];
        this.availableQuests = [
            {
                id: 'collect_gems',
                title: 'Gem Collector',
                description: 'Collect 5 gems',
                type: 'collect',
                target: 'gem',
                amount: 5,
                current: 0,
                reward: { type: 'xp', amount: 100 }
            },
            {
                id: 'explore_biomes',
                title: 'Explorer',
                description: 'Visit 3 different biomes',
                type: 'explore',
                target: ['grass', 'sand', 'water'],
                visited: [],
                reward: { type: 'xp', amount: 150 }
            },
            {
                id: 'talk_to_npcs',
                title: 'Social Butterfly',
                description: 'Talk to 3 different NPCs',
                type: 'social',
                target: 3,
                current: 0,
                talkedTo: [],
                reward: { type: 'xp', amount: 75 }
            }
        ];
    }

    startQuest(questId) {
        const quest = this.availableQuests.find(q => q.id === questId);
        if (quest && !this.activeQuests.find(q => q.id === questId)) {
            this.activeQuests.push({...quest});
            return true;
        }
        return false;
    }

    updateQuest(type, data) {
        this.activeQuests.forEach(quest => {
            if (quest.type === type) {
                switch (type) {
                    case 'collect':
                        if (data === quest.target) {
                            quest.current++;
                            if (quest.current >= quest.amount) {
                                this.completeQuest(quest);
                            }
                        }
                        break;
                    case 'explore':
                        if (quest.target.includes(data) && !quest.visited.includes(data)) {
                            quest.visited.push(data);
                            if (quest.visited.length >= quest.target.length) {
                                this.completeQuest(quest);
                            }
                        }
                        break;
                    case 'social':
                        if (!quest.talkedTo.includes(data)) {
                            quest.talkedTo.push(data);
                            quest.current++;
                            if (quest.current >= quest.target) {
                                this.completeQuest(quest);
                            }
                        }
                        break;
                }
            }
        });
    }

    completeQuest(quest) {
        this.activeQuests = this.activeQuests.filter(q => q.id !== quest.id);
        this.completedQuests.push(quest);
        this.scene.progressionSystem.addXP(quest.reward.amount);
        
        // Show completion effect
        this.scene.showQuestComplete(quest);
    }
}

// Player progression system
class ProgressionSystem {
    constructor(scene) {
        this.scene = scene;
        this.level = 1;
        this.xp = 0;
        this.xpToNext = 100;
        this.abilities = {
            speedBoost: false,
            itemMagnet: false,
            enhancedVision: false,
            fastTravel: false
        };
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
        if (this.level === 2) this.abilities.speedBoost = true;
        if (this.level === 3) this.abilities.itemMagnet = true;
        if (this.level === 4) this.abilities.enhancedVision = true;
        if (this.level === 5) this.abilities.fastTravel = true;
        
        this.scene.showLevelUp();
        
        // Check for win condition
        if (this.level >= 10) {
            this.scene.showWinScreen();
        }
    }

    getProgressPercent() {
        return (this.xp / this.xpToNext) * 100;
    }
}

// Enhanced terrain generator with items
class TerrainGenerator {
    constructor(scene) {
        this.scene = scene;
        this.tileSize = 64;
        this.biomes = {
            grass: { color: 0x27ae60, lightColor: 0x2ecc71, features: ['tree', 'flower', 'rock'] },
            sand: { color: 0xf39c12, lightColor: 0xf1c40f, features: ['cactus', 'rock', 'tumbleweed'] },
            water: { color: 0x3498db, lightColor: 0x5dade2, features: ['seashell', 'rock'] },
            dirt: { color: 0x8b4513, lightColor: 0xa0522d, features: ['rock', 'flower'] },
            mud: { color: 0x654321, lightColor: 0x7d5a3a, features: ['rock', 'tree'] }
        };
        this.generatedChunks = new Map();
        this.chunkSize = 512;
    }

    generateChunk(chunkX, chunkY) {
        const chunkKey = `${chunkX},${chunkY}`;
        if (this.generatedChunks.has(chunkKey)) {
            return this.generatedChunks.get(chunkKey);
        }

        const chunk = {
            x: chunkX * this.chunkSize,
            y: chunkY * this.chunkSize,
            size: this.chunkSize,
            biome: this.getBiome(chunkX, chunkY),
            features: [],
            npcs: [],
            items: []
        };

        this.generateFeatures(chunk);
        this.generateNPCs(chunk);
        this.scene.itemSystem.generateItems(chunk);

        this.generatedChunks.set(chunkKey, chunk);
        return chunk;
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
        const biome = this.biomes[chunk.biome];
        const featureCount = Math.floor(Math.random() * 8) + 2;
        
        for (let i = 0; i < featureCount; i++) {
            const feature = biome.features[Math.floor(Math.random() * biome.features.length)];
            chunk.features.push({
                type: feature,
                x: chunk.x + Math.random() * this.chunkSize,
                y: chunk.y + Math.random() * this.chunkSize
            });
        }
    }

    generateNPCs(chunk) {
        if (Math.random() < 0.3) {
            chunk.npcs.push({
                id: `npc_${chunk.x}_${chunk.y}`,
                x: chunk.x + Math.random() * this.chunkSize,
                y: chunk.y + Math.random() * this.chunkSize,
                conversationId: Math.floor(Math.random() * 5)
            });
        }
    }
}

// Enhanced dialog system with quest integration
class DialogSystem {
    constructor(scene) {
        this.scene = scene;
        this.isActive = false;
        this.currentConversation = null;
        this.currentNode = null;
        this.dialogBox = null;
        this.dialogText = null;
        this.optionTexts = [];
        this.selectedOption = 0;
        
        this.conversations = {
            0: {
                start: {
                    text: "Hello there, traveler! What brings you to these lands?",
                    options: [
                        { text: "Just exploring", next: "exploring" },
                        { text: "Looking for adventure", next: "adventure" },
                        { text: "Need a quest?", next: "quest" },
                        { text: "Goodbye", next: "exit" }
                    ]
                },
                exploring: {
                    text: "Ah, a fellow explorer! These lands hold many secrets and treasures.",
                    options: [
                        { text: "What kind of treasures?", next: "treasures" },
                        { text: "Thanks for the info", next: "exit" }
                    ]
                },
                adventure: {
                    text: "Adventure, you say? I have just the thing for you!",
                    options: [
                        { text: "I'm listening", next: "quest" },
                        { text: "Maybe later", next: "exit" }
                    ]
                },
                quest: {
                    text: "I could use someone to collect some gems for me. Interested?",
                    options: [
                        { text: "Accept quest", next: "accept_quest", action: "start_quest:collect_gems" },
                        { text: "Not now", next: "exit" }
                    ]
                },
                treasures: {
                    text: "Gems, crystals, even star fragments! They're scattered everywhere.",
                    options: [
                        { text: "Where can I find them?", next: "locations" },
                        { text: "Fascinating!", next: "exit" }
                    ]
                },
                locations: {
                    text: "Look around different biomes - each has its own treasures!",
                    options: [
                        { text: "Thank you!", next: "exit" }
                    ]
                },
                accept_quest: {
                    text: "Excellent! Bring me 5 gems and I'll reward you handsomely!",
                    options: [
                        { text: "I'll get right on it", next: "exit" }
                    ]
                }
            },
            1: {
                start: {
                    text: "Greetings, wanderer! Beautiful day, isn't it?",
                    options: [
                        { text: "Yes, it is!", next: "weather" },
                        { text: "Any quests available?", next: "quest" },
                        { text: "Goodbye", next: "exit" }
                    ]
                },
                weather: {
                    text: "I love days like these - perfect for exploring new biomes!",
                    options: [
                        { text: "Tell me about the biomes", next: "biomes" },
                        { text: "Agreed!", next: "exit" }
                    ]
                },
                quest: {
                    text: "I'm studying the different regions. Could you help me explore?",
                    options: [
                        { text: "Sure, I'll help", next: "accept_quest", action: "start_quest:explore_biomes" },
                        { text: "Not interested", next: "exit" }
                    ]
                },
                biomes: {
                    text: "Each biome has unique features - grass has trees, sand has cacti, water has shells!",
                    options: [
                        { text: "I'll explore them all", next: "exit" }
                    ]
                },
                accept_quest: {
                    text: "Perfect! Visit grass, sand, and water biomes, then come back!",
                    options: [
                        { text: "Consider it done", next: "exit" }
                    ]
                }
            },
            2: {
                start: {
                    text: "Ho there! You look like you've met some interesting people!",
                    options: [
                        { text: "I have indeed", next: "social" },
                        { text: "Want me to meet more?", next: "quest" },
                        { text: "Must go", next: "exit" }
                    ]
                },
                social: {
                    text: "I love hearing about social adventures! People are fascinating.",
                    options: [
                        { text: "They certainly are", next: "exit" }
                    ]
                },
                quest: {
                    text: "Actually, yes! I'm studying social patterns. Talk to 3 people for me?",
                    options: [
                        { text: "I'll do it", next: "accept_quest", action: "start_quest:talk_to_npcs" },
                        { text: "Not today", next: "exit" }
                    ]
                },
                accept_quest: {
                    text: "Wonderful! Just have conversations with 3 different people!",
                    options: [
                        { text: "Easy enough", next: "exit" }
                    ]
                }
            },
            3: {
                start: {
                    text: "Well met, traveler! Care for some wisdom about this world?",
                    options: [
                        { text: "Always!", next: "wisdom" },
                        { text: "Not right now", next: "exit" }
                    ]
                },
                wisdom: {
                    text: "Time flows differently here - watch the sky change colors as day turns to night!",
                    options: [
                        { text: "Amazing!", next: "exit" }
                    ]
                }
            },
            4: {
                start: {
                    text: "Ah, another soul on the endless journey of discovery!",
                    options: [
                        { text: "What have you discovered?", next: "discoveries" },
                        { text: "I should go", next: "exit" }
                    ]
                },
                discoveries: {
                    text: "Items with magical properties, the rhythm of day and night, hidden powers within!",
                    options: [
                        { text: "Tell me more!", next: "powers" },
                        { text: "Fascinating", next: "exit" }
                    ]
                },
                powers: {
                    text: "As you explore and grow, you'll unlock new abilities. The world responds to your progress!",
                    options: [
                        { text: "I'll keep exploring", next: "exit" }
                    ]
                }
            }
        };
    }

    startConversation(conversationId, npcId) {
        if (this.isActive) return;
        
        this.isActive = true;
        this.currentConversation = this.conversations[conversationId] || this.conversations[0];
        this.currentNode = this.currentConversation.start;
        this.selectedOption = 0;
        this.currentNpcId = npcId;
        
        this.createDialogUI();
        this.updateDialogDisplay();
        
        // Update social quest
        this.scene.questSystem.updateQuest('social', npcId);
    }

    createDialogUI() {
        const gameWidth = this.scene.game.config.width;
        const gameHeight = this.scene.game.config.height;
        
        const dialogWidth = Math.min(gameWidth - 40, 800);
        const dialogHeight = 200;
        const dialogX = gameWidth / 2;
        const dialogY = gameHeight - dialogHeight / 2 - 20;
        
        this.dialogBox = this.scene.add.rectangle(dialogX, dialogY, dialogWidth, dialogHeight, 0x000000, 0.8)
            .setScrollFactor(0)
            .setDepth(1000);
        
        const textX = dialogX - dialogWidth / 2 + 20;
        const textY = dialogY - dialogHeight / 2 + 20;
        
        this.dialogText = this.scene.add.text(textX, textY, '', {
            fontSize: '18px',
            fill: '#ffffff',
            wordWrap: { width: dialogWidth - 40 }
        }).setScrollFactor(0).setDepth(1001);
        
        for (let i = 0; i < 4; i++) {
            const optionText = this.scene.add.text(textX + 20, textY + 60 + i * 25, '', {
                fontSize: '16px',
                fill: '#cccccc'
            }).setScrollFactor(0).setDepth(1001);
            this.optionTexts.push(optionText);
        }
    }

    updateDialogDisplay() {
        if (!this.currentNode) return;
        
        this.dialogText.setText(this.currentNode.text);
        
        this.optionTexts.forEach((text, index) => {
            if (index < this.currentNode.options.length) {
                const option = this.currentNode.options[index];
                const prefix = index === this.selectedOption ? '> ' : '  ';
                text.setText(prefix + option.text);
                text.setFill(index === this.selectedOption ? '#ffffff' : '#cccccc');
                text.setVisible(true);
            } else {
                text.setVisible(false);
            }
        });
    }

    handleInput(key) {
        if (!this.isActive) return;
        
        if (key === 'up' && this.selectedOption > 0) {
            this.selectedOption--;
            this.updateDialogDisplay();
        } else if (key === 'down' && this.selectedOption < this.currentNode.options.length - 1) {
            this.selectedOption++;
            this.updateDialogDisplay();
        } else if (key === 'space') {
            const selectedOption = this.currentNode.options[this.selectedOption];
            
            // Handle quest actions
            if (selectedOption.action) {
                this.handleDialogAction(selectedOption.action);
            }
            
            if (selectedOption.next === 'exit') {
                this.endConversation();
            } else {
                this.currentNode = this.currentConversation[selectedOption.next];
                this.selectedOption = 0;
                this.updateDialogDisplay();
            }
        }
    }

    handleDialogAction(action) {
        const [actionType, questId] = action.split(':');
        
        if (actionType === 'start_quest') {
            this.scene.questSystem.startQuest(questId);
        }
    }

    endConversation() {
        this.isActive = false;
        this.currentConversation = null;
        this.currentNode = null;
        
        if (this.dialogBox) this.dialogBox.destroy();
        if (this.dialogText) this.dialogText.destroy();
        this.optionTexts.forEach(text => text.destroy());
        this.optionTexts = [];
        
        this.dialogBox = null;
        this.dialogText = null;
    }
}

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    preload() {
        // Create distinctive sprites using graphics API
        this.createAllSprites();
        
        // Create some basic sound effects using Web Audio API
        this.createSounds();
    }

    createAllSprites() {
        this.createPlayerSprite();
        this.createNPCSprites();
        this.createItemSprites();
        this.createFeatureSprites();
    }

    createPlayerSprite() {
        // Create a simple humanoid figure
        const graphics = this.add.graphics();
        
        // Body (blue shirt)
        graphics.fillStyle(0x3498db);
        graphics.fillRect(12, 16, 8, 12);
        
        // Head (skin tone)
        graphics.fillStyle(0xfdbcb4);
        graphics.fillCircle(16, 12, 6);
        
        // Hair (brown)
        graphics.fillStyle(0x8b4513);
        graphics.fillCircle(16, 10, 5);
        
        // Eyes (black dots)
        graphics.fillStyle(0x000000);
        graphics.fillCircle(14, 11, 1);
        graphics.fillCircle(18, 11, 1);
        
        // Arms (skin tone)
        graphics.fillStyle(0xfdbcb4);
        graphics.fillRect(8, 18, 3, 8);
        graphics.fillRect(21, 18, 3, 8);
        
        // Legs (blue pants)
        graphics.fillStyle(0x2c3e50);
        graphics.fillRect(13, 28, 3, 4);
        graphics.fillRect(16, 28, 3, 4);
        
        graphics.generateTexture('player', 32, 32);
        graphics.destroy();
    }

    createNPCSprites() {
        // Create multiple NPC variants
        const npcVariants = [
            { shirt: 0xe74c3c, hair: 0x8b4513, name: 'npc' },      // Red shirt, brown hair
            { shirt: 0x9b59b6, hair: 0xf39c12, name: 'npc_alt1' }, // Purple shirt, blonde hair
            { shirt: 0x16a085, hair: 0x2c3e50, name: 'npc_alt2' }  // Teal shirt, black hair
        ];

        npcVariants.forEach(variant => {
            const graphics = this.add.graphics();
            
            // Body
            graphics.fillStyle(variant.shirt);
            graphics.fillRect(12, 16, 8, 12);
            
            // Head
            graphics.fillStyle(0xfdbcb4);
            graphics.fillCircle(16, 12, 6);
            
            // Hair
            graphics.fillStyle(variant.hair);
            graphics.fillCircle(16, 10, 5);
            
            // Eyes
            graphics.fillStyle(0x000000);
            graphics.fillCircle(14, 11, 1);
            graphics.fillCircle(18, 11, 1);
            
            // Arms
            graphics.fillStyle(0xfdbcb4);
            graphics.fillRect(8, 18, 3, 8);
            graphics.fillRect(21, 18, 3, 8);
            
            // Legs
            graphics.fillStyle(0x34495e);
            graphics.fillRect(13, 28, 3, 4);
            graphics.fillRect(16, 28, 3, 4);
            
            // Add a distinguishing hat/accessory
            graphics.fillStyle(variant.shirt);
            graphics.fillRect(12, 8, 8, 2); // Hat brim
            
            graphics.generateTexture(variant.name, 32, 32);
            graphics.destroy();
        });
    }

    createItemSprites() {
        // Gem - Diamond shape
        const gemGraphics = this.add.graphics();
        gemGraphics.fillStyle(0xFF1493);
        gemGraphics.fillTriangle(8, 4, 16, 12, 24, 4); // Top triangle
        gemGraphics.fillTriangle(8, 12, 16, 20, 24, 12); // Bottom triangle
        gemGraphics.fillStyle(0xFF69B4); // Highlight
        gemGraphics.fillTriangle(12, 6, 16, 8, 20, 6);
        gemGraphics.generateTexture('gem', 32, 24);
        gemGraphics.destroy();

        // Coin - Circular with $ symbol
        const coinGraphics = this.add.graphics();
        coinGraphics.fillStyle(0xFFD700);
        coinGraphics.fillCircle(12, 12, 10);
        coinGraphics.fillStyle(0xFFA500); // Inner circle
        coinGraphics.fillCircle(12, 12, 8);
        // Dollar sign
        coinGraphics.lineStyle(2, 0x000000);
        coinGraphics.beginPath();
        coinGraphics.moveTo(12, 6);
        coinGraphics.lineTo(12, 18);
        coinGraphics.moveTo(8, 9);
        coinGraphics.lineTo(16, 9);
        coinGraphics.moveTo(8, 15);
        coinGraphics.lineTo(16, 15);
        coinGraphics.strokePath();
        coinGraphics.generateTexture('coin', 24, 24);
        coinGraphics.destroy();

        // Crystal - Pointed crystal shape
        const crystalGraphics = this.add.graphics();
        crystalGraphics.fillStyle(0x9400D3);
        crystalGraphics.fillTriangle(12, 2, 8, 12, 16, 12); // Top point
        crystalGraphics.fillTriangle(8, 12, 16, 12, 12, 22); // Bottom point
        crystalGraphics.fillStyle(0xDA70D6); // Highlight
        crystalGraphics.fillTriangle(12, 4, 10, 10, 14, 10);
        crystalGraphics.generateTexture('crystal', 24, 24);
        crystalGraphics.destroy();

        // Star Fragment - Simple 4-pointed star
        const starGraphics = this.add.graphics();
        starGraphics.fillStyle(0xFFFFFF);
        // Create cross shape for star
        starGraphics.fillTriangle(12, 2, 10, 10, 14, 10); // Top point
        starGraphics.fillTriangle(12, 22, 10, 14, 14, 14); // Bottom point
        starGraphics.fillTriangle(2, 12, 10, 10, 10, 14); // Left point
        starGraphics.fillTriangle(22, 12, 14, 10, 14, 14); // Right point
        starGraphics.fillStyle(0xF0E68C); // Inner glow
        starGraphics.fillCircle(12, 12, 3);
        starGraphics.generateTexture('star', 24, 24);
        starGraphics.destroy();
    }

    createFeatureSprites() {
        // Tree - Brown trunk with green leaves
        const treeGraphics = this.add.graphics();
        // Trunk
        treeGraphics.fillStyle(0x8b4513);
        treeGraphics.fillRect(6, 12, 4, 8);
        // Leaves (3 green circles)
        treeGraphics.fillStyle(0x228B22);
        treeGraphics.fillCircle(8, 8, 6);
        treeGraphics.fillCircle(5, 10, 4);
        treeGraphics.fillCircle(11, 10, 4);
        treeGraphics.generateTexture('tree', 16, 20);
        treeGraphics.destroy();

        // Rock - Gray irregular shape
        const rockGraphics = this.add.graphics();
        rockGraphics.fillStyle(0x696969);
        rockGraphics.fillEllipse(6, 8, 10, 6);
        rockGraphics.fillStyle(0x808080); // Highlight
        rockGraphics.fillEllipse(5, 6, 6, 4);
        rockGraphics.generateTexture('rock', 12, 12);
        rockGraphics.destroy();

        // Flower - Stem with colorful petals
        const flowerGraphics = this.add.graphics();
        // Stem
        flowerGraphics.fillStyle(0x228B22);
        flowerGraphics.fillRect(3, 4, 2, 4);
        // Petals (pink)
        flowerGraphics.fillStyle(0xFF69B4);
        flowerGraphics.fillCircle(2, 2, 2);
        flowerGraphics.fillCircle(6, 2, 2);
        flowerGraphics.fillCircle(2, 6, 2);
        flowerGraphics.fillCircle(6, 6, 2);
        // Center
        flowerGraphics.fillStyle(0xFFD700);
        flowerGraphics.fillCircle(4, 4, 1);
        flowerGraphics.generateTexture('flower', 8, 8);
        flowerGraphics.destroy();

        // Cactus - Green with spikes
        const cactusGraphics = this.add.graphics();
        // Main body
        cactusGraphics.fillStyle(0x9ACD32);
        cactusGraphics.fillRect(5, 4, 4, 10);
        // Arms
        cactusGraphics.fillRect(1, 8, 4, 3);
        cactusGraphics.fillRect(9, 8, 4, 3);
        // Spikes (white lines)
        cactusGraphics.lineStyle(1, 0xFFFFFF);
        for (let i = 0; i < 5; i++) {
            cactusGraphics.strokeRect(6, 5 + i * 2, 2, 1);
        }
        cactusGraphics.generateTexture('cactus', 14, 14);
        cactusGraphics.destroy();

        // Tumbleweed - Brown circular with spiky texture
        const tumbleweedGraphics = this.add.graphics();
        tumbleweedGraphics.fillStyle(0xDEB887);
        tumbleweedGraphics.fillCircle(5, 5, 4);
        // Add spiky texture with simple lines
        tumbleweedGraphics.lineStyle(1, 0x8b7355);
        tumbleweedGraphics.beginPath();
        tumbleweedGraphics.moveTo(2, 3);
        tumbleweedGraphics.lineTo(8, 7);
        tumbleweedGraphics.moveTo(3, 2);
        tumbleweedGraphics.lineTo(7, 8);
        tumbleweedGraphics.moveTo(8, 3);
        tumbleweedGraphics.lineTo(2, 7);
        tumbleweedGraphics.moveTo(7, 2);
        tumbleweedGraphics.lineTo(3, 8);
        tumbleweedGraphics.strokePath();
        tumbleweedGraphics.generateTexture('tumbleweed', 10, 10);
        tumbleweedGraphics.destroy();

        // Seashell - Spiral shell shape
        const seashellGraphics = this.add.graphics();
        seashellGraphics.fillStyle(0xF0E68C);
        seashellGraphics.fillCircle(3, 4, 3);
        seashellGraphics.fillStyle(0xFFE4B5); // Highlight
        seashellGraphics.fillCircle(2, 3, 2);
        // Spiral lines
        seashellGraphics.lineStyle(1, 0xDEB887);
        seashellGraphics.beginPath();
        seashellGraphics.moveTo(1, 2);
        seashellGraphics.lineTo(4, 5);
        seashellGraphics.moveTo(2, 1);
        seashellGraphics.lineTo(5, 4);
        seashellGraphics.strokePath();
        seashellGraphics.generateTexture('seashell', 6, 6);
        seashellGraphics.destroy();
    }

    createSounds() {
        // Simple sound effects using oscillators
        this.sounds = {
            pickup: () => this.playTone(800, 0.1, 'sine'),
            levelup: () => this.playTone(600, 0.3, 'square'),
            questComplete: () => this.playTone(1000, 0.5, 'triangle')
        };
    }

    playTone(frequency, duration, type = 'sine') {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    create() {
        // Initialize all systems
        this.itemSystem = new ItemSystem(this);
        this.dayNightCycle = new DayNightCycle(this);
        this.questSystem = new QuestSystem(this);
        this.progressionSystem = new ProgressionSystem(this);
        this.terrainGenerator = new TerrainGenerator(this);
        this.dialogSystem = new DialogSystem(this);
        
        // Set world bounds
        this.physics.world.setBounds(-5000, -5000, 10000, 10000);
        
        // Create terrain textures
        this.createTerrainTextures();
        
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
        this.iKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);
        
        // Game state
        this.playerSpeed = 200;
        this.itemMagnetism = false;
        this.activeChunks = new Map();
        this.worldObjects = this.physics.add.group();
        this.npcs = this.physics.add.group();
        this.items = this.physics.add.group();
        this.lastBiome = null;
        this.gameWon = false;
        
        // UI
        this.createUI();
        
        // Generate initial terrain
        this.updateTerrain();
        
        // Start auto-quest
        this.questSystem.startQuest('collect_gems');
    }

    createUI() {
        // Position text
        this.positionText = this.add.text(10, 10, '', {
            fontSize: '16px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0).setDepth(2000);
        
        // Time display
        this.timeText = this.add.text(10, 40, '', {
            fontSize: '16px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0).setDepth(2000);
        
        // Level and XP
        this.levelText = this.add.text(10, 70, '', {
            fontSize: '16px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0).setDepth(2000);
        
        // Quest display
        this.questText = this.add.text(10, 100, '', {
            fontSize: '14px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 },
            wordWrap: { width: 300 }
        }).setScrollFactor(0).setDepth(2000);
        
        // Items collected
        this.itemsText = this.add.text(10, 160, '', {
            fontSize: '14px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0).setDepth(2000);
        
        // Effects display
        this.effectsText = this.add.text(10, 190, '', {
            fontSize: '14px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0).setDepth(2000);
    }

    createTerrainTextures() {
        Object.entries(this.terrainGenerator.biomes).forEach(([name, biome]) => {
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

    updateTerrain() {
        const playerChunkX = Math.floor(this.player.x / this.terrainGenerator.chunkSize);
        const playerChunkY = Math.floor(this.player.y / this.terrainGenerator.chunkSize);
        
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 2; dy++) {
                const chunkX = playerChunkX + dx;
                const chunkY = playerChunkY + dy;
                const chunkKey = `${chunkX},${chunkY}`;
                
                if (!this.activeChunks.has(chunkKey)) {
                    const chunk = this.terrainGenerator.generateChunk(chunkX, chunkY);
                    this.renderChunk(chunk);
                    this.activeChunks.set(chunkKey, chunk);
                }
            }
        }
        
        // Check current biome for quest updates
        const currentChunk = this.terrainGenerator.generateChunk(playerChunkX, playerChunkY);
        if (currentChunk.biome !== this.lastBiome) {
            this.questSystem.updateQuest('explore', currentChunk.biome);
            this.lastBiome = currentChunk.biome;
        }
    }

    renderChunk(chunk) {
        const bg = this.add.tileSprite(chunk.x, chunk.y, 
            this.terrainGenerator.chunkSize, this.terrainGenerator.chunkSize, chunk.biome);
        bg.setOrigin(0, 0);
        bg.setDepth(-1);
        
        chunk.features.forEach(feature => {
            const obj = this.add.image(feature.x, feature.y, feature.type);
            obj.setDepth(1);
            this.worldObjects.add(obj);
        });
        
        chunk.npcs.forEach((npc, index) => {
            // Choose NPC variant based on conversation ID
            const npcVariants = ['npc', 'npc_alt1', 'npc_alt2'];
            const variantIndex = npc.conversationId % npcVariants.length;
            const npcType = npcVariants[variantIndex];
            
            const npcSprite = this.physics.add.sprite(npc.x, npc.y, npcType);
            npcSprite.setDepth(2);
            npcSprite.conversationId = npc.conversationId;
            npcSprite.npcId = npc.id;
            this.npcs.add(npcSprite);
        });
        
        chunk.items.forEach(item => {
            const itemSprite = this.physics.add.sprite(item.x, item.y, item.type);
            itemSprite.setDepth(2);
            itemSprite.itemType = item.type;
            itemSprite.itemId = item.id;
            this.items.add(itemSprite);
            
            // Add sparkle animation for rare items
            if (this.itemSystem.items[item.type].rarity !== 'common') {
                this.tweens.add({
                    targets: itemSprite,
                    scaleX: 1.2,
                    scaleY: 1.2,
                    duration: 1000,
                    yoyo: true,
                    repeat: -1
                });
            }
        });
    }

    update() {
        // Handle restart after winning
        if (this.gameWon) {
            if (this.restartKey && Phaser.Input.Keyboard.JustDown(this.restartKey)) {
                this.scene.restart();
            }
            return;
        }
        
        // Update systems
        this.dayNightCycle.update();
        this.itemSystem.updateEffects();
        
        // Handle dialog input
        if (this.dialogSystem.isActive) {
            if (Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
                this.dialogSystem.handleInput('up');
            } else if (Phaser.Input.Keyboard.JustDown(this.cursors.down)) {
                this.dialogSystem.handleInput('down');
            } else if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
                this.dialogSystem.handleInput('space');
            }
            return;
        }
        
        // Movement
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
        
        // Interaction
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            this.checkInteractions();
        }
        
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
        
        // Check item collection
        this.items.children.entries.forEach(item => {
            const distance = Phaser.Math.Distance.Between(
                this.player.x, this.player.y, item.x, item.y
            );
            
            if (distance < 20) {
                this.collectItem(item);
            }
        });
        
        // Update terrain
        this.updateTerrain();
        
        // Update UI
        this.updateUI();
    }

    collectItem(itemSprite) {
        if (this.itemSystem.collectItem(itemSprite.itemType)) {
            itemSprite.destroy();
            this.sounds.pickup();
            
            // Add XP
            this.progressionSystem.addXP(this.itemSystem.items[itemSprite.itemType].value);
            
            // Update quest
            this.questSystem.updateQuest('collect', itemSprite.itemType);
            
            // Show collection effect
            this.showItemEffect(itemSprite.x, itemSprite.y, '+' + this.itemSystem.items[itemSprite.itemType].value);
        }
    }

    checkInteractions() {
        this.npcs.children.entries.forEach(npc => {
            const distance = Phaser.Math.Distance.Between(
                this.player.x, this.player.y, npc.x, npc.y
            );
            
            if (distance < 50) {
                this.dialogSystem.startConversation(npc.conversationId, npc.npcId);
            }
        });
    }

    updateUI() {
        const x = Math.round(this.player.x);
        const y = Math.round(this.player.y);
        this.positionText.setText(`Position: (${x}, ${y})`);
        
        this.timeText.setText(`Time: ${this.dayNightCycle.getTimeString()} (${this.dayNightCycle.currentPhase})`);
        
        this.levelText.setText(`Level: ${this.progressionSystem.level} | XP: ${this.progressionSystem.xp}/${this.progressionSystem.xpToNext}`);
        
        // Quest display
        let questDisplay = 'Active Quests:\n';
        this.questSystem.activeQuests.forEach(quest => {
            if (quest.type === 'collect') {
                questDisplay += `${quest.title}: ${quest.current}/${quest.amount}\n`;
            } else if (quest.type === 'explore') {
                questDisplay += `${quest.title}: ${quest.visited.length}/${quest.target.length}\n`;
            } else if (quest.type === 'social') {
                questDisplay += `${quest.title}: ${quest.current}/${quest.target}\n`;
            }
        });
        this.questText.setText(questDisplay);
        
        // Items display
        const itemCounts = {};
        this.itemSystem.inventory.forEach(item => {
            itemCounts[item.name] = (itemCounts[item.name] || 0) + 1;
        });
        
        let itemDisplay = 'Inventory:\n';
        Object.entries(itemCounts).forEach(([name, count]) => {
            itemDisplay += `${name}: ${count}\n`;
        });
        this.itemsText.setText(itemDisplay);
        
        // Effects display
        let effectDisplay = 'Active Effects:\n';
        this.itemSystem.activeEffects.forEach((endTime, effect) => {
            const timeLeft = Math.ceil((endTime - Date.now()) / 1000);
            effectDisplay += `${effect}: ${timeLeft}s\n`;
        });
        this.effectsText.setText(effectDisplay);
    }

    showItemEffect(x, y, text) {
        const effectText = this.add.text(x, y, text, {
            fontSize: '16px',
            fill: '#FFD700',
            stroke: '#000',
            strokeThickness: 2
        }).setDepth(3000);
        
        this.tweens.add({
            targets: effectText,
            y: y - 50,
            alpha: 0,
            duration: 1000,
            onComplete: () => effectText.destroy()
        });
    }

    showLevelUp() {
        this.sounds.levelup();
        
        const levelUpText = this.add.text(this.player.x, this.player.y - 30, 'LEVEL UP!', {
            fontSize: '24px',
            fill: '#FFD700',
            stroke: '#000',
            strokeThickness: 3
        }).setDepth(3000);
        
        this.tweens.add({
            targets: levelUpText,
            y: this.player.y - 80,
            alpha: 0,
            duration: 2000,
            onComplete: () => levelUpText.destroy()
        });
    }

    showQuestComplete(quest) {
        this.sounds.questComplete();
        
        const questText = this.add.text(this.player.x, this.player.y - 30, 'QUEST COMPLETE!', {
            fontSize: '20px',
            fill: '#00FF00',
            stroke: '#000',
            strokeThickness: 2
        }).setDepth(3000);
        
        this.tweens.add({
            targets: questText,
            y: this.player.y - 70,
            alpha: 0,
            duration: 2000,
            onComplete: () => questText.destroy()
        });
    }

    showWinScreen() {
        // Disable player movement
        this.gameWon = true;
        
        // Play victory sound
        this.playTone(1200, 1.0, 'triangle');
        
        // Create victory overlay
        const gameWidth = this.game.config.width;
        const gameHeight = this.game.config.height;
        
        const winOverlay = this.add.rectangle(gameWidth / 2, gameHeight / 2, gameWidth, gameHeight, 0x000000, 0.8)
            .setScrollFactor(0)
            .setDepth(5000);
        
        const winText = this.add.text(gameWidth / 2, gameHeight / 2 - 100, 'CONGRATULATIONS!', {
            fontSize: '48px',
            fill: '#FFD700',
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5).setScrollFactor(0).setDepth(5001);
        
        const subText = this.add.text(gameWidth / 2, gameHeight / 2 - 20, 'You reached Level 10!', {
            fontSize: '24px',
            fill: '#ffffff',
            stroke: '#000',
            strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0).setDepth(5001);
        
        const scoreText = this.add.text(gameWidth / 2, gameHeight / 2 + 20, `Final Score: ${this.progressionSystem.xp} XP`, {
            fontSize: '20px',
            fill: '#ffffff',
            stroke: '#000',
            strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0).setDepth(5001);
        
        const restartText = this.add.text(gameWidth / 2, gameHeight / 2 + 80, 'Press R to restart', {
            fontSize: '18px',
            fill: '#cccccc',
            stroke: '#000',
            strokeThickness: 2
        }).setOrigin(0.5).setScrollFactor(0).setDepth(5001);
        
        // Add sparkle effects
        for (let i = 0; i < 20; i++) {
            const sparkle = this.add.circle(
                Math.random() * gameWidth, 
                Math.random() * gameHeight, 
                3, 
                0xFFD700
            ).setScrollFactor(0).setDepth(5002);
            
            this.tweens.add({
                targets: sparkle,
                alpha: 0,
                scaleX: 2,
                scaleY: 2,
                duration: 2000 + Math.random() * 1000,
                repeat: -1,
                yoyo: true
            });
        }
        
        // Set up restart functionality
        this.restartKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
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
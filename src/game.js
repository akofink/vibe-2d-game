// Terrain and biome generation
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
            biome: this.getBiome(chunkX, chunkY),
            features: [],
            npcs: []
        };

        // Generate features for this chunk
        this.generateFeatures(chunk);
        this.generateNPCs(chunk);

        this.generatedChunks.set(chunkKey, chunk);
        return chunk;
    }

    getBiome(chunkX, chunkY) {
        // Simple biome generation based on position
        const biomeTypes = Object.keys(this.biomes);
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
        // 30% chance to have an NPC in this chunk
        if (Math.random() < 0.3) {
            chunk.npcs.push({
                id: `npc_${chunk.x}_${chunk.y}`,
                x: chunk.x + Math.random() * this.chunkSize,
                y: chunk.y + Math.random() * this.chunkSize,
                conversationId: Math.floor(Math.random() * 5) // 5 different conversation sets
            });
        }
    }
}

// Dialog system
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
                        { text: "I'm lost", next: "lost" },
                        { text: "Goodbye", next: "exit" }
                    ]
                },
                exploring: {
                    text: "Ah, a fellow explorer! These lands hold many secrets.",
                    options: [
                        { text: "What kind of secrets?", next: "secrets" },
                        { text: "Thanks for the info", next: "exit" }
                    ]
                },
                adventure: {
                    text: "Adventure, you say? Be careful out there!",
                    options: [
                        { text: "Any tips?", next: "tips" },
                        { text: "I'll be fine", next: "exit" }
                    ]
                },
                lost: {
                    text: "Lost? Don't worry, you'll find your way eventually!",
                    options: [
                        { text: "Can you help me?", next: "help" },
                        { text: "I'll figure it out", next: "exit" }
                    ]
                },
                secrets: {
                    text: "Ancient ruins, hidden treasures, mysterious creatures...",
                    options: [
                        { text: "Fascinating!", next: "exit" },
                        { text: "Sounds dangerous", next: "exit" }
                    ]
                },
                tips: {
                    text: "Always keep moving, and trust your instincts!",
                    options: [
                        { text: "Good advice", next: "exit" }
                    ]
                },
                help: {
                    text: "Just keep exploring - you'll find what you're looking for!",
                    options: [
                        { text: "Thank you", next: "exit" }
                    ]
                }
            },
            1: {
                start: {
                    text: "Greetings, wanderer! Beautiful day, isn't it?",
                    options: [
                        { text: "Yes, it is!", next: "weather" },
                        { text: "I suppose", next: "neutral" },
                        { text: "Goodbye", next: "exit" }
                    ]
                },
                weather: {
                    text: "I love days like these - perfect for traveling!",
                    options: [
                        { text: "Agreed!", next: "exit" }
                    ]
                },
                neutral: {
                    text: "Fair enough. Safe travels, friend!",
                    options: [
                        { text: "You too", next: "exit" }
                    ]
                }
            },
            2: {
                start: {
                    text: "Ho there! You look like you've seen some sights!",
                    options: [
                        { text: "I have indeed", next: "stories" },
                        { text: "Just wandering", next: "wandering" },
                        { text: "Must go", next: "exit" }
                    ]
                },
                stories: {
                    text: "I'd love to hear your tales sometime!",
                    options: [
                        { text: "Perhaps another time", next: "exit" }
                    ]
                },
                wandering: {
                    text: "Wandering is good for the soul, they say!",
                    options: [
                        { text: "So true", next: "exit" }
                    ]
                }
            },
            3: {
                start: {
                    text: "Well met, traveler! Care for some friendly advice?",
                    options: [
                        { text: "Always!", next: "advice" },
                        { text: "Not right now", next: "exit" }
                    ]
                },
                advice: {
                    text: "The world is full of wonders - don't rush past them!",
                    options: [
                        { text: "Wise words", next: "exit" }
                    ]
                }
            },
            4: {
                start: {
                    text: "Ah, another soul on the endless journey!",
                    options: [
                        { text: "Endless indeed", next: "journey" },
                        { text: "I should go", next: "exit" }
                    ]
                },
                journey: {
                    text: "May your path be filled with wonder and discovery!",
                    options: [
                        { text: "Thank you", next: "exit" }
                    ]
                }
            }
        };
    }

    startConversation(conversationId) {
        if (this.isActive) return;
        
        this.isActive = true;
        this.currentConversation = this.conversations[conversationId] || this.conversations[0];
        this.currentNode = this.currentConversation.start;
        this.selectedOption = 0;
        
        this.createDialogUI();
        this.updateDialogDisplay();
    }

    createDialogUI() {
        // Get game dimensions
        const gameWidth = this.scene.game.config.width;
        const gameHeight = this.scene.game.config.height;
        
        // Create dialog box - position at bottom of screen
        const dialogWidth = Math.min(gameWidth - 40, 800);
        const dialogHeight = 200;
        const dialogX = gameWidth / 2;
        const dialogY = gameHeight - dialogHeight / 2 - 20;
        
        this.dialogBox = this.scene.add.rectangle(dialogX, dialogY, dialogWidth, dialogHeight, 0x000000, 0.8)
            .setScrollFactor(0)
            .setDepth(1000);
        
        // Position text elements relative to dialog box
        const textX = dialogX - dialogWidth / 2 + 20;
        const textY = dialogY - dialogHeight / 2 + 20;
        
        this.dialogText = this.scene.add.text(textX, textY, '', {
            fontSize: '18px',
            fill: '#ffffff',
            wordWrap: { width: dialogWidth - 40 }
        }).setScrollFactor(0).setDepth(1001);
        
        // Create option texts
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
        
        // Update options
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
            if (selectedOption.next === 'exit') {
                this.endConversation();
            } else {
                this.currentNode = this.currentConversation[selectedOption.next];
                this.selectedOption = 0;
                this.updateDialogDisplay();
            }
        }
    }

    endConversation() {
        this.isActive = false;
        this.currentConversation = null;
        this.currentNode = null;
        
        // Clean up UI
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
        // Create player circle
        this.load.image('player', 'data:image/svg+xml;base64,' + btoa(`
            <svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="14" fill="#3498db" stroke="#2980b9" stroke-width="2"/>
            </svg>
        `));
        
        // Create NPC circle
        this.load.image('npc', 'data:image/svg+xml;base64,' + btoa(`
            <svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="14" fill="#e74c3c" stroke="#c0392b" stroke-width="2"/>
            </svg>
        `));
    }

    create() {
        // Initialize systems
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
        
        // Game state
        this.playerSpeed = 200;
        this.activeChunks = new Map();
        this.worldObjects = this.physics.add.group();
        this.npcs = this.physics.add.group();
        
        // UI
        this.positionText = this.add.text(10, 10, '', {
            fontSize: '16px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0);
        
        this.instructionText = this.add.text(10, 40, 'WASD/Arrow Keys: Move | Space: Interact', {
            fontSize: '14px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0);
        
        // Generate initial terrain
        this.updateTerrain();
    }

    createTerrainTextures() {
        Object.entries(this.terrainGenerator.biomes).forEach(([name, biome]) => {
            const pattern = this.add.graphics();
            pattern.fillStyle(biome.color);
            pattern.fillRect(0, 0, 64, 64);
            
            // Add texture variation
            pattern.fillStyle(biome.lightColor);
            for (let i = 0; i < 15; i++) {
                const x = Math.random() * 64;
                const y = Math.random() * 64;
                pattern.fillCircle(x, y, 2);
            }
            
            pattern.generateTexture(name, 64, 64);
            pattern.destroy();
        });
        
        // Create feature textures
        this.createFeatureTextures();
    }

    createFeatureTextures() {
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
    }

    updateTerrain() {
        const playerChunkX = Math.floor(this.player.x / this.terrainGenerator.chunkSize);
        const playerChunkY = Math.floor(this.player.y / this.terrainGenerator.chunkSize);
        
        // Generate chunks around player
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
    }

    renderChunk(chunk) {
        // Create background tile
        const bg = this.add.tileSprite(chunk.x, chunk.y, 
            this.terrainGenerator.chunkSize, this.terrainGenerator.chunkSize, chunk.biome);
        bg.setOrigin(0, 0);
        bg.setDepth(-1);
        
        // Add features
        chunk.features.forEach(feature => {
            const obj = this.add.image(feature.x, feature.y, feature.type);
            obj.setDepth(1);
            this.worldObjects.add(obj);
        });
        
        // Add NPCs
        chunk.npcs.forEach(npc => {
            const npcSprite = this.physics.add.sprite(npc.x, npc.y, 'npc');
            npcSprite.setDepth(2);
            npcSprite.conversationId = npc.conversationId;
            this.npcs.add(npcSprite);
        });
    }

    update() {
        // Handle dialog input
        if (this.dialogSystem.isActive) {
            if (Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
                this.dialogSystem.handleInput('up');
            } else if (Phaser.Input.Keyboard.JustDown(this.cursors.down)) {
                this.dialogSystem.handleInput('down');
            } else if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
                this.dialogSystem.handleInput('space');
            }
            return; // Don't process movement when in dialog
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
        
        // Update terrain
        this.updateTerrain();
        
        // Update UI
        const x = Math.round(this.player.x);
        const y = Math.round(this.player.y);
        this.positionText.setText(`Position: (${x}, ${y})`);
    }

    checkInteractions() {
        // Check for nearby NPCs
        this.npcs.children.entries.forEach(npc => {
            const distance = Phaser.Math.Distance.Between(
                this.player.x, this.player.y, npc.x, npc.y
            );
            
            if (distance < 50) {
                this.dialogSystem.startConversation(npc.conversationId);
            }
        });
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
// Test-driven debugging: Sprite generation works in isolation but fails in main game
// This test should reproduce the integration issue

jest.mock('phaser', () => {
    // Mock that tracks the order and timing of operations
    const operationLog = [];
    let textureGenerationSuccess = true;
    
    const mockGraphics = {
        fillStyle: jest.fn().mockImplementation(function(color) {
            operationLog.push(`fillStyle(${color.toString(16)})`);
            return this;
        }),
        fillRect: jest.fn().mockImplementation(function(...args) {
            operationLog.push(`fillRect(${args.join(',')})`);
            return this;
        }),
        fillCircle: jest.fn().mockImplementation(function(...args) {
            operationLog.push(`fillCircle(${args.join(',')})`);
            return this;
        }),
        fillTriangle: jest.fn().mockReturnThis(),
        fillEllipse: jest.fn().mockReturnThis(),
        lineStyle: jest.fn().mockReturnThis(),
        beginPath: jest.fn().mockReturnThis(),
        moveTo: jest.fn().mockReturnThis(),
        lineTo: jest.fn().mockReturnThis(),
        strokePath: jest.fn().mockReturnThis(),
        strokeRect: jest.fn().mockReturnThis(),
        generateTexture: jest.fn().mockImplementation(function(name, width, height) {
            operationLog.push(`generateTexture(${name}, ${width}, ${height})`);
            if (!textureGenerationSuccess) {
                throw new Error(`Failed to generate texture: ${name}`);
            }
            return this;
        }),
        destroy: jest.fn().mockImplementation(function() {
            operationLog.push(`graphics.destroy()`);
            return this;
        }),
        getOperationLog: () => operationLog,
        setTextureGenerationSuccess: (success) => { textureGenerationSuccess = success; }
    };

    return {
        Scene: class MockScene {
            add = {
                sprite: jest.fn().mockReturnValue({
                    setOrigin: jest.fn().mockReturnThis(),
                    setDepth: jest.fn().mockReturnThis(),
                    setData: jest.fn().mockReturnThis(),
                    getData: jest.fn().mockReturnValue({}),
                    setPosition: jest.fn().mockReturnThis(),
                    setScale: jest.fn().mockReturnThis(),
                    destroy: jest.fn(),
                    x: 0,
                    y: 0
                }),
                graphics: jest.fn().mockReturnValue(mockGraphics),
                container: jest.fn().mockReturnValue({
                    add: jest.fn().mockReturnThis(),
                    setScrollFactor: jest.fn().mockReturnThis(),
                    setDepth: jest.fn().mockReturnThis(),
                    destroy: jest.fn().mockReturnThis()
                }),
                text: jest.fn().mockReturnValue({
                    setOrigin: jest.fn().mockReturnThis(),
                    setScrollFactor: jest.fn().mockReturnThis(),
                    setDepth: jest.fn().mockReturnThis(),
                    setText: jest.fn().mockReturnThis()
                }),
                rectangle: jest.fn().mockReturnValue({
                    setOrigin: jest.fn().mockReturnThis(),
                    setScale: jest.fn().mockReturnThis()
                })
            };
            input = {
                keyboard: {
                    createCursorKeys: jest.fn().mockReturnValue({}),
                    addKeys: jest.fn().mockReturnValue({}),
                    addKey: jest.fn().mockReturnValue({})
                }
            };
            cameras = {
                main: {
                    setBounds: jest.fn(),
                    startFollow: jest.fn(),
                    setZoom: jest.fn()
                }
            };
            time = { delayedCall: jest.fn() };
            game = { loop: { delta: 16 } };
        },
        AUTO: 'auto',
        Scale: {
            RESIZE: 'resize',
            CENTER_BOTH: 'center_both'
        },
        Math: {
            RandomDataGenerator: class MockRandom {
                constructor(seeds) {}
                integerInRange = jest.fn().mockReturnValue(5);
                realInRange = jest.fn().mockReturnValue(1.0);
                frac = jest.fn().mockReturnValue(0.5);
                pick = jest.fn().mockImplementation((array) => array[0]);
            },
            Distance: {
                Between: jest.fn().mockReturnValue(100)
            }
        },
        Input: {
            Keyboard: {
                KeyCodes: { SPACE: 32 },
                JustDown: jest.fn().mockReturnValue(false)
            }
        },
        Game: jest.fn(),
        Types: {
            Core: {
                GameConfig: {}
            }
        }
    };
});

import { GameScene } from '../src/GameScene';

describe('Bug Fix: Sprite Generation Integration Issue', () => {
    test('should identify timing differences between working debug and failing main game', () => {
        console.log('🔍 INTEGRATION ANALYSIS:');
        console.log('✅ debug-sprites.html works (sprite generation in isolation)');
        console.log('❌ main game fails (sprite generation in complex scene)');
        console.log('🎯 Testing integration differences...\n');

        const gameScene = new GameScene();
        
        // Act - Run the full game initialization
        gameScene.create();
        
        // Analyze the operation sequence
        const graphicsMock = gameScene.add.graphics();
        const operationLog = (graphicsMock as any).getOperationLog();
        
        console.log('📋 OPERATION SEQUENCE:');
        operationLog.slice(0, 20).forEach((op, i) => {
            console.log(`${i + 1}. ${op}`);
        });
        
        if (operationLog.length > 20) {
            console.log(`... and ${operationLog.length - 20} more operations`);
        }
        
        // Verify sprite generation happens in correct sequence
        const playerTextureOp = operationLog.find(op => op.includes('generateTexture(player'));
        expect(playerTextureOp).toBeDefined();
        
        // Count how many texture generation calls happen
        const textureOps = operationLog.filter(op => op.includes('generateTexture'));
        console.log(`\n🎨 TEXTURE OPERATIONS: ${textureOps.length} total`);
        textureOps.forEach(op => console.log(`   ${op}`));
        
        // Verify graphics are properly destroyed after texture generation
        const destroyOps = operationLog.filter(op => op.includes('graphics.destroy'));
        console.log(`\n🗑️  CLEANUP OPERATIONS: ${destroyOps.length} total`);
        
        expect(textureOps.length).toBeGreaterThan(5); // Should generate multiple textures
        expect(destroyOps.length).toBeGreaterThan(0); // Should clean up graphics objects
    });

    test('should reproduce potential texture generation timing issues', () => {
        const gameScene = new GameScene();
        
        // Test scenario: What if texture generation fails partway through?
        const graphicsMock = gameScene.add.graphics();
        
        // Set up to fail texture generation on the 3rd call
        let callCount = 0;
        const originalGenerateTexture = (graphicsMock as any).generateTexture;
        (graphicsMock as any).generateTexture = jest.fn().mockImplementation(function(name, width, height) {
            callCount++;
            if (callCount === 3) {
                console.log(`❌ Simulating texture generation failure for: ${name}`);
                throw new Error(`Texture generation failed for ${name}`);
            }
            return originalGenerateTexture.call(this, name, width, height);
        });
        
        // This should reveal if partial texture generation could cause gray screen
        try {
            gameScene.create();
            console.log('✅ No texture generation failures detected');
        } catch (error) {
            console.log(`🔍 Caught error during scene creation: ${error.message}`);
            // In real browser, this might cause silent failure resulting in gray screen
        }
    });

    test('should compare debug version vs main game sprite creation patterns', () => {
        console.log('\n🔬 COMPARING SPRITE CREATION PATTERNS:');
        console.log('Debug version: Single sprite, simple scene');
        console.log('Main game: Multiple sprites, complex scene with chunks/systems');
        
        const gameScene = new GameScene();
        gameScene.create();
        
        // Analyze sprite creation patterns
        const spriteCalls = (gameScene.add.sprite as jest.Mock).mock.calls;
        const playerSpriteCall = spriteCalls.find(call => call[2] === 'player');
        
        console.log('\n📊 SPRITE CREATION ANALYSIS:');
        console.log(`Total sprites created: ${spriteCalls.length}`);
        console.log(`Player sprite call:`, playerSpriteCall);
        
        // Check for potential issues:
        // 1. Player sprite created before textures are generated?
        expect(playerSpriteCall).toBeDefined();
        
        // 2. Too many sprites created simultaneously?
        const featureSprites = spriteCalls.filter(call => 
            ['tree', 'rock', 'flower', 'cactus'].includes(call[2])
        );
        console.log(`Feature sprites: ${featureSprites.length}`);
        
        // 3. Sprites created with invalid coordinates?
        const invalidSprites = spriteCalls.filter(call => 
            typeof call[0] !== 'number' || typeof call[1] !== 'number'
        );
        expect(invalidSprites.length).toBe(0);
        
        console.log('\n🎯 KEY DIFFERENCES IDENTIFIED:');
        console.log('1. Volume: Debug creates 1 sprite, Main creates', spriteCalls.length);
        console.log('2. Timing: Debug creates sprite after texture, Main creates many simultaneously');
        console.log('3. Complexity: Debug has simple scene, Main has complex chunk system');
        
        // The most likely issue: Race condition or resource exhaustion
        if (spriteCalls.length > 100) {
            console.log('⚠️  HIGH SPRITE COUNT: Possible WebGL resource exhaustion');
        }
    });

    test('should verify critical difference - sprite creation order', () => {
        const gameScene = new GameScene();
        
        // Track the exact order of operations
        const operationOrder = [];
        
        // Override methods to track order
        const originalAddSprite = gameScene.add.sprite;
        const originalAddGraphics = gameScene.add.graphics;
        
        gameScene.add.sprite = jest.fn().mockImplementation((...args) => {
            operationOrder.push(`CREATE_SPRITE(${args[2]})`);
            return originalAddSprite.call(gameScene.add, ...args);
        });
        
        const graphicsMock = gameScene.add.graphics();
        const originalGenerateTexture = (graphicsMock as any).generateTexture;
        (graphicsMock as any).generateTexture = jest.fn().mockImplementation(function(name) {
            operationOrder.push(`GENERATE_TEXTURE(${name})`);
            return originalGenerateTexture.call(this, name);
        });
        
        // Act
        gameScene.create();
        
        console.log('\n⏱️  OPERATION ORDER ANALYSIS:');
        console.log('First 10 operations:');
        operationOrder.slice(0, 10).forEach((op, i) => {
            console.log(`${i + 1}. ${op}`);
        });
        
        // Critical check: Are sprites created before their textures are generated?
        const firstSpriteIndex = operationOrder.findIndex(op => op.includes('CREATE_SPRITE(player)'));
        const playerTextureIndex = operationOrder.findIndex(op => op.includes('GENERATE_TEXTURE(player)'));
        
        if (firstSpriteIndex !== -1 && playerTextureIndex !== -1) {
            console.log(`\n🔍 TIMING CHECK:`);
            console.log(`Player texture generated at step: ${playerTextureIndex + 1}`);
            console.log(`Player sprite created at step: ${firstSpriteIndex + 1}`);
            
            if (firstSpriteIndex < playerTextureIndex) {
                console.log('❌ ISSUE FOUND: Player sprite created BEFORE texture generated!');
                console.log('This would cause invisible sprite in browser');
            } else {
                console.log('✅ Correct order: Texture generated before sprite created');
            }
        }
        
        // Verify textures are generated before sprites use them
        expect(playerTextureIndex).toBeLessThan(firstSpriteIndex);
    });
});
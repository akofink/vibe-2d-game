// Test specifically for the gray screen bug
jest.mock('phaser', () => {
    // Track all rendering calls to identify what's missing
    const renderingCalls = {
        rectangles: [],
        sprites: [],
        containers: [],
        textures: []
    };
    
    return {
        Scene: class MockScene {
            add = {
                rectangle: jest.fn().mockImplementation((...args) => {
                    renderingCalls.rectangles.push(args);
                    return { setOrigin: jest.fn(), setScale: jest.fn() };
                }),
                sprite: jest.fn().mockImplementation((...args) => {
                    renderingCalls.sprites.push(args);
                    return {
                        setOrigin: jest.fn().mockReturnThis(),
                        setDepth: jest.fn().mockReturnThis(),
                        setData: jest.fn().mockReturnThis(),
                        getData: jest.fn().mockReturnValue({}),
                        setPosition: jest.fn().mockReturnThis(),
                        setScale: jest.fn().mockReturnThis(),
                        destroy: jest.fn(),
                        x: args[0] || 0,
                        y: args[1] || 0
                    };
                }),
                container: jest.fn().mockImplementation(() => {
                    renderingCalls.containers.push('container');
                    return {
                        add: jest.fn(),
                        setScrollFactor: jest.fn(),
                        setDepth: jest.fn(),
                        destroy: jest.fn()
                    };
                }),
                graphics: jest.fn().mockReturnValue({
                    fillStyle: jest.fn().mockReturnThis(),
                    fillRect: jest.fn().mockReturnThis(),
                    fillCircle: jest.fn().mockReturnThis(),
                    fillTriangle: jest.fn().mockReturnThis(),
                    fillEllipse: jest.fn().mockReturnThis(),
                    lineStyle: jest.fn().mockReturnThis(),
                    beginPath: jest.fn().mockReturnThis(),
                    moveTo: jest.fn().mockReturnThis(),
                    lineTo: jest.fn().mockReturnThis(),
                    strokePath: jest.fn().mockReturnThis(),
                    strokeRect: jest.fn().mockReturnThis(),
                    generateTexture: jest.fn().mockImplementation((name) => {
                        renderingCalls.textures.push(name);
                        return this;
                    }),
                    destroy: jest.fn().mockReturnThis()
                }),
                text: jest.fn().mockReturnValue({
                    setOrigin: jest.fn(),
                    setScrollFactor: jest.fn(),
                    setDepth: jest.fn(),
                    setText: jest.fn()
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
            
            // Expose rendering calls for testing
            getRenderingCalls() {
                return renderingCalls;
            }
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

describe('Bug Fix: Gray Screen Issue', () => {
    test('should identify what rendering elements are missing', () => {
        // Arrange
        const gameScene = new GameScene();
        
        // Act
        gameScene.create();
        
        // Get rendering calls
        const calls = (gameScene as any).getRenderingCalls?.() || {
            rectangles: (gameScene.add.rectangle as jest.Mock).mock.calls,
            sprites: (gameScene.add.sprite as jest.Mock).mock.calls,
            containers: (gameScene.add.container as jest.Mock).mock.calls,
            textures: []
        };
        
        // Debug: Log all rendering calls
        console.log('=== RENDERING ANALYSIS ===');
        console.log('Rectangle calls:', calls.rectangles.length);
        console.log('Sprite calls:', calls.sprites.length);
        console.log('Container calls:', calls.containers.length);
        console.log('Texture calls:', calls.textures.length);
        
        // Analyze terrain rectangles
        console.log('\n=== TERRAIN ANALYSIS ===');
        const terrainRectangles = calls.rectangles.filter(call => 
            call[2] === 512 && call[3] === 512 // CHUNK_SIZE
        );
        console.log('Terrain rectangles:', terrainRectangles.length);
        console.log('Sample terrain call:', terrainRectangles[0]);
        
        // Analyze player sprite
        console.log('\n=== PLAYER ANALYSIS ===');
        const playerSprite = calls.sprites.find(call => 
            call[2] === 'player' // sprite key
        );
        console.log('Player sprite call:', playerSprite);
        
        // Analyze sprite textures
        console.log('\n=== TEXTURE ANALYSIS ===');
        const expectedTextures = ['player', 'npc', 'npc_alt1', 'npc_alt2', 'gem', 'coin', 'crystal', 'star'];
        expectedTextures.forEach(texture => {
            const hasTexture = calls.textures.includes(texture);
            console.log(`${texture}: ${hasTexture ? '✓' : '✗'}`);
        });
        
        // Assert minimum requirements for visible game
        expect(terrainRectangles.length).toBeGreaterThanOrEqual(1); // Center chunk only initially
        expect(playerSprite).toBeDefined();
        expect(calls.textures.length).toBeGreaterThan(5);
        
        // Critical assertion: Game should have enough elements to be visible (progressive loading reduces initial count)
        const totalVisibleElements = calls.rectangles.length + calls.sprites.length;
        expect(totalVisibleElements).toBeGreaterThan(5); // Lower threshold due to progressive loading
    });

    test('should verify camera setup prevents off-screen rendering', () => {
        const gameScene = new GameScene();
        gameScene.create();
        
        // Camera should be properly configured
        expect(gameScene.cameras.main.setBounds).toHaveBeenCalledWith(-10000, -10000, 20000, 20000);
        expect(gameScene.cameras.main.startFollow).toHaveBeenCalledWith(gameScene.player);
        expect(gameScene.cameras.main.setZoom).toHaveBeenCalledWith(1);
        
        // Player should be at a visible position
        expect(gameScene.playerState.x).toBe(400);
        expect(gameScene.playerState.y).toBe(300);
    });

    test('should verify terrain is generated at visible coordinates', () => {
        const gameScene = new GameScene();
        gameScene.create();
        
        // Check that terrain is generated around player position
        const chunks = Array.from(gameScene.chunks.keys());
        console.log('Generated chunks:', chunks);
        
        // Should include center chunk (0,0)
        expect(chunks).toContain('0,0');
        
        // With progressive loading, only center chunk loads initially
        expect(chunks).toContain('0,0'); // Center chunk should always be present
        
        // Verify chunk coordinates make sense for camera view
        const centerChunk = gameScene.chunks.get('0,0');
        expect(centerChunk).toBeDefined();
        expect(centerChunk!.x).toBe(0);
        expect(centerChunk!.y).toBe(0);
        expect(centerChunk!.size).toBe(512);
    });

    test('should reproduce gray screen conditions', () => {
        // This test represents what we expect to see working
        // If this passes but we still get gray screen, the issue is browser-specific
        
        const gameScene = new GameScene();
        gameScene.create();
        
        // Verify all the conditions that should prevent gray screen
        const conditions = {
            // Game initialized
            gameInitialized: gameScene.itemSystem !== undefined,
            
            // Player created and positioned
            playerExists: gameScene.player !== undefined,
            playerPositioned: gameScene.playerState.x === 400 && gameScene.playerState.y === 300,
            
            // Terrain generated
            chunksGenerated: gameScene.chunks.size >= 1,
            
            // Sprites should be created
            spritesCreated: (gameScene.add.sprite as jest.Mock).mock.calls.length > 0,
            
            // Rectangles should be created for terrain
            terrainCreated: (gameScene.add.rectangle as jest.Mock).mock.calls.length >= 1,
            
            // Camera should follow player
            cameraConfigured: (gameScene.cameras.main.startFollow as jest.Mock).mock.calls.length > 0
        };
        
        console.log('\n=== GRAY SCREEN DIAGNOSIS ===');
        Object.entries(conditions).forEach(([condition, result]) => {
            console.log(`${condition}: ${result ? '✓' : '✗'}`);
        });
        
        // All conditions should be true
        const allConditionsMet = Object.values(conditions).every(condition => condition === true);
        expect(allConditionsMet).toBe(true);
        
        if (allConditionsMet) {
            console.log('\n🎯 CONCLUSION: Game logic is correct. Gray screen is likely:');
            console.log('1. Sprite texture generation failing in browser');
            console.log('2. Camera/viewport positioning issue');
            console.log('3. Phaser scene not starting properly');
            console.log('4. CSS/HTML preventing canvas display');
        }
    });
});
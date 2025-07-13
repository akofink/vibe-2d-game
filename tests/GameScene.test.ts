// Mock Phaser globally before any imports
const mockSprite = {
    setOrigin: jest.fn().mockReturnThis(),
    setDepth: jest.fn().mockReturnThis(),
    setData: jest.fn().mockReturnThis(),
    getData: jest.fn().mockReturnValue({}),
    setPosition: jest.fn().mockReturnThis(),
    setScale: jest.fn().mockReturnThis(),
    destroy: jest.fn(),
    x: 0,
    y: 0
};

const mockGraphics = {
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
    generateTexture: jest.fn().mockReturnThis(),
    destroy: jest.fn().mockReturnThis()
};

const mockContainer = {
    add: jest.fn().mockReturnThis(),
    setScrollFactor: jest.fn().mockReturnThis(),
    setDepth: jest.fn().mockReturnThis(),
    destroy: jest.fn().mockReturnThis()
};

const mockText = {
    setOrigin: jest.fn().mockReturnThis(),
    setScrollFactor: jest.fn().mockReturnThis(),
    setDepth: jest.fn().mockReturnThis(),
    setText: jest.fn().mockReturnThis()
};

const mockRectangle = {
    setOrigin: jest.fn().mockReturnThis(),
    setScale: jest.fn().mockReturnThis()
};

jest.mock('phaser', () => ({
    Scene: class MockScene {
        add = {
            sprite: jest.fn().mockReturnValue(mockSprite),
            graphics: jest.fn().mockReturnValue(mockGraphics),
            container: jest.fn().mockReturnValue(mockContainer),
            text: jest.fn().mockReturnValue(mockText),
            rectangle: jest.fn().mockReturnValue(mockRectangle)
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
        time = {
            delayedCall: jest.fn()
        };
        game = {
            loop: { delta: 16 }
        };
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
}));

import { GameScene } from '../src/GameScene';
import { BiomeType } from '../src/types/GameTypes';

describe('GameScene', () => {
    let gameScene;

    beforeEach(() => {
        gameScene = new GameScene();
        jest.clearAllMocks();
    });

    describe('Terrain Rendering', () => {
        test('should generate initial chunks on create', () => {
            // Act
            gameScene.create();

            // Assert - should generate 5x5 grid of chunks (RENDER_DISTANCE = 2)
            expect(gameScene.chunks.size).toBeGreaterThan(0);
            
            // Should have center chunk plus surrounding chunks
            const expectedChunkCount = 1; // Center chunk only initially (progressive loading fix)
            expect(gameScene.chunks.size).toBe(expectedChunkCount);
        });

        test('should render terrain rectangles for each chunk', () => {
            // Act
            gameScene.create();

            // Assert - should create rectangle for each chunk's ground
            expect(gameScene.add.rectangle).toHaveBeenCalled();
            
            // Should have called rectangle for each generated chunk (1 chunk initially)
            const rectangleCalls = gameScene.add.rectangle.mock.calls;
            expect(rectangleCalls.length).toBeGreaterThanOrEqual(1);
        });

        test('should assign correct biome colors to terrain', () => {
            // Arrange
            gameScene.create();

            // Act - test biome color assignment
            const forestColor = gameScene.getBiomeColor(BiomeType.FOREST);
            const plainsColor = gameScene.getBiomeColor(BiomeType.PLAINS);
            const desertColor = gameScene.getBiomeColor(BiomeType.DESERT);

            // Assert
            expect(forestColor).toBe(0x228B22); // Green
            expect(plainsColor).toBe(0x9ACD32); // Yellow-green
            expect(desertColor).toBe(0xF4A460); // Sandy brown
        });

        test('should create sprites for terrain features', () => {
            // Act
            gameScene.create();

            // Assert - should create sprites for features like trees, rocks, etc.
            expect(gameScene.add.sprite).toHaveBeenCalled();
            
            // Should create multiple sprites (features, NPCs, items, plus player)
            const spriteCalls = gameScene.add.sprite.mock.calls;
            expect(spriteCalls.length).toBeGreaterThan(1); // At least player + some features
        });

        test('should generate different biomes based on distance from center', () => {
            // Arrange
            gameScene.create();

            // Act
            const centerBiome = gameScene.getBiomeForChunk(0, 0);
            const nearBiome = gameScene.getBiomeForChunk(1, 1);
            const farBiome = gameScene.getBiomeForChunk(10, 10);

            // Assert
            expect(centerBiome).toBe(BiomeType.FOREST); // Center should be forest
            expect(nearBiome).toBe(BiomeType.FOREST); // Near center still forest
            expect(farBiome).toBe(BiomeType.MOUNTAINS); // Far from center should be mountains
        });

        test('should create player sprite on terrain', () => {
            // Act
            gameScene.create();

            // Assert - player sprite should be created at starting position
            expect(gameScene.add.sprite).toHaveBeenCalledWith(
                gameScene.playerState.x,
                gameScene.playerState.y,
                'player'
            );
        });

        test('should setup camera to follow player', () => {
            // Act
            gameScene.create();

            // Assert
            expect(gameScene.cameras.main.setBounds).toHaveBeenCalledWith(-10000, -10000, 20000, 20000);
            expect(gameScene.cameras.main.startFollow).toHaveBeenCalledWith(gameScene.player);
            expect(gameScene.cameras.main.setZoom).toHaveBeenCalledWith(1);
        });
    });

    describe('Sprite Creation', () => {
        test('should create all sprite textures during initialization', () => {
            // Act
            gameScene.create();

            // Assert - should call generateTexture for various sprite types
            expect(mockGraphics.generateTexture).toHaveBeenCalled();
            
            // Should generate multiple textures (player, NPCs, items, features)
            const generateTextureCalls = mockGraphics.generateTexture.mock.calls;
            expect(generateTextureCalls.length).toBeGreaterThan(5);
        });
    });

    describe('Game Systems Integration', () => {
        test('should initialize all game systems', () => {
            // Act
            gameScene.create();

            // Assert
            expect(gameScene.itemSystem).toBeDefined();
            expect(gameScene.dayNightCycle).toBeDefined();
            expect(gameScene.questSystem).toBeDefined();
            expect(gameScene.progressionSystem).toBeDefined();
            expect(gameScene.spriteCreator).toBeDefined();
        });
    });
});

// Test specifically for the rendering issue that causes gray screen
describe('Visual Rendering Integration', () => {
    test('should create all visible game elements that prevent gray screen', () => {
        const gameScene = new GameScene();
        
        // Act
        gameScene.create();

        // Assert - these are the key elements that should make the game visible
        
        // 1. Terrain rectangles should be rendered (one per chunk + UI elements)
        expect(gameScene.add.rectangle).toHaveBeenCalled();
        const rectangleCalls = gameScene.add.rectangle.mock.calls;
        expect(rectangleCalls.length).toBeGreaterThanOrEqual(3); // Center chunk + UI rectangles
        
        // 2. Player sprite should be created
        expect(gameScene.add.sprite).toHaveBeenCalledWith(
            expect.any(Number), 
            expect.any(Number), 
            'player'
        );
        
        // 3. Sprite textures should be generated (preventing missing texture errors)
        expect(mockGraphics.generateTexture).toHaveBeenCalled();
        const generateTextureCalls = mockGraphics.generateTexture.mock.calls;
        expect(generateTextureCalls.length).toBeGreaterThan(5);
        
        // 4. Game containers should be created for chunk rendering
        expect(gameScene.add.container).toHaveBeenCalled();
        const containerCalls = gameScene.add.container.mock.calls;
        expect(containerCalls.length).toBeGreaterThanOrEqual(2); // UI containers + at least 1 chunk container (progressive loading)
        
        // 5. Camera should be properly configured
        expect(gameScene.cameras.main.startFollow).toHaveBeenCalledWith(gameScene.player);
        
        // 6. UI elements should be created
        expect(gameScene.add.text).toHaveBeenCalled();
        
        // 7. Verify that the game would have visible content
        const totalVisibleElements = 
            rectangleCalls.length + // terrain
            gameScene.add.sprite.mock.calls.length + // sprites  
            containerCalls.length + // containers
            gameScene.add.text.mock.calls.length; // UI
            
        expect(totalVisibleElements).toBeGreaterThan(10); // Progressive loading reduces initial elements but still ensures visibility
    });

    test('should have proper chunk data structure for rendering', () => {
        const gameScene = new GameScene();
        gameScene.create();

        // Get a chunk and verify it has the right structure
        const chunks = Array.from(gameScene.chunks.values());
        expect(chunks.length).toBe(1);

        const chunk = chunks[0];
        expect(chunk).toHaveProperty('x');
        expect(chunk).toHaveProperty('y');
        expect(chunk).toHaveProperty('size');
        expect(chunk).toHaveProperty('biome');
        expect(chunk).toHaveProperty('features');
        expect(chunk).toHaveProperty('npcs');
        expect(chunk).toHaveProperty('items');
        
        // Verify chunk has content that would be rendered
        expect(chunk.features.length).toBeGreaterThan(0);
    });
});
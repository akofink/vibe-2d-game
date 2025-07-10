import * as Phaser from 'phaser';

export class SpriteCreator {
    private scene: Phaser.Scene;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    public createAllSprites(): void {
        this.createPlayerSprite();
        this.createNPCSprites();
        this.createItemSprites();
        this.createFeatureSprites();
    }

    private createPlayerSprite(): void {
        // Create a simple humanoid figure
        const graphics = this.scene.add.graphics();
        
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

    private createNPCSprites(): void {
        interface NPCVariant {
            shirt: number;
            hair: number;
            name: string;
        }

        const npcVariants: NPCVariant[] = [
            { shirt: 0xe74c3c, hair: 0x8b4513, name: 'npc' },      // Red shirt, brown hair
            { shirt: 0x9b59b6, hair: 0xf39c12, name: 'npc_alt1' }, // Purple shirt, blonde hair
            { shirt: 0x16a085, hair: 0x2c3e50, name: 'npc_alt2' }  // Teal shirt, black hair
        ];

        npcVariants.forEach(variant => {
            const graphics = this.scene.add.graphics();
            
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

    private createItemSprites(): void {
        // Gem - Diamond shape
        const gemGraphics = this.scene.add.graphics();
        gemGraphics.fillStyle(0xFF1493);
        gemGraphics.fillTriangle(8, 4, 16, 12, 24, 4); // Top triangle
        gemGraphics.fillTriangle(8, 12, 16, 20, 24, 12); // Bottom triangle
        gemGraphics.fillStyle(0xFF69B4); // Highlight
        gemGraphics.fillTriangle(12, 6, 16, 8, 20, 6);
        gemGraphics.generateTexture('gem', 32, 24);
        gemGraphics.destroy();

        // Coin - Circular with $ symbol
        const coinGraphics = this.scene.add.graphics();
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
        const crystalGraphics = this.scene.add.graphics();
        crystalGraphics.fillStyle(0x9400D3);
        crystalGraphics.fillTriangle(12, 2, 8, 12, 16, 12); // Top point
        crystalGraphics.fillTriangle(8, 12, 16, 12, 12, 22); // Bottom point
        crystalGraphics.fillStyle(0xDA70D6); // Highlight
        crystalGraphics.fillTriangle(12, 4, 10, 10, 14, 10);
        crystalGraphics.generateTexture('crystal', 24, 24);
        crystalGraphics.destroy();

        // Star Fragment - Simple 4-pointed star
        const starGraphics = this.scene.add.graphics();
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

    private createFeatureSprites(): void {
        // Tree - Brown trunk with green leaves
        const treeGraphics = this.scene.add.graphics();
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
        const rockGraphics = this.scene.add.graphics();
        rockGraphics.fillStyle(0x696969);
        rockGraphics.fillEllipse(6, 8, 10, 6);
        rockGraphics.fillStyle(0x808080); // Highlight
        rockGraphics.fillEllipse(5, 6, 6, 4);
        rockGraphics.generateTexture('rock', 12, 12);
        rockGraphics.destroy();

        // Flower - Stem with colorful petals
        const flowerGraphics = this.scene.add.graphics();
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
        const cactusGraphics = this.scene.add.graphics();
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
        const tumbleweedGraphics = this.scene.add.graphics();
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
        const seashellGraphics = this.scene.add.graphics();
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
}
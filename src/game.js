class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    preload() {
        // Create a simple circle texture for the player
        this.load.image('circle', 'data:image/svg+xml;base64,' + btoa(`
            <svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="14" fill="#3498db" stroke="#2980b9" stroke-width="2"/>
            </svg>
        `));
    }

    create() {
        // Set world bounds to be very large for infinite scrolling feel
        this.physics.world.setBounds(-5000, -5000, 10000, 10000);
        
        // Create infinite green background using tiled sprites
        this.createBackground();
        
        // Create player character
        this.player = this.physics.add.sprite(0, 0, 'circle');
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(28, 28); // Slightly smaller hitbox
        
        // Set up camera to follow player
        this.cameras.main.startFollow(this.player);
        this.cameras.main.setZoom(1.5); // Zoom in a bit for better view
        
        // Set up keyboard controls
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys('W,S,A,D');
        
        // Player movement speed
        this.playerSpeed = 200;
        
        // Add some debug info
        this.add.text(10, 10, 'Position: (0, 0)', {
            fontSize: '16px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0);
        
        this.positionText = this.add.text(10, 10, '', {
            fontSize: '16px',
            fill: '#000',
            backgroundColor: '#fff',
            padding: { x: 5, y: 5 }
        }).setScrollFactor(0);
    }

    createBackground() {
        // Create a repeating green pattern
        const grassPattern = this.add.graphics();
        grassPattern.fillStyle(0x27ae60); // Nice green color
        grassPattern.fillRect(0, 0, 64, 64);
        
        // Add some texture variation
        grassPattern.fillStyle(0x2ecc71); // Slightly lighter green
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * 64;
            const y = Math.random() * 64;
            grassPattern.fillCircle(x, y, 2);
        }
        
        // Generate texture from graphics
        grassPattern.generateTexture('grass', 64, 64);
        grassPattern.destroy();
        
        // Create large tiled background
        const bgSize = 10000;
        this.background = this.add.tileSprite(-bgSize/2, -bgSize/2, bgSize, bgSize, 'grass');
        this.background.setDepth(-1);
    }

    update() {
        // Reset velocity
        this.player.body.setVelocity(0);
        
        // Handle movement input
        let isMoving = false;
        
        // Horizontal movement
        if (this.cursors.left.isDown || this.wasd.A.isDown) {
            this.player.body.setVelocityX(-this.playerSpeed);
            isMoving = true;
        } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
            this.player.body.setVelocityX(this.playerSpeed);
            isMoving = true;
        }
        
        // Vertical movement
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
        
        // Update position display
        const x = Math.round(this.player.x);
        const y = Math.round(this.player.y);
        this.positionText.setText(`Position: (${x}, ${y})`);
        
        // Update background position for seamless scrolling
        this.background.tilePositionX = this.cameras.main.scrollX * 0.1;
        this.background.tilePositionY = this.cameras.main.scrollY * 0.1;
    }
}

// Game configuration
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    backgroundColor: '#27ae60',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: GameScene
};

// Initialize the game
const game = new Phaser.Game(config);
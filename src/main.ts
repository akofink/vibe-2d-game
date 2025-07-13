import * as Phaser from 'phaser';
import { GameScene } from './GameScene.js';

console.log('🎬 Game initialization starting...');

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    parent: 'game-container',
    backgroundColor: '#2c3e50',
    scene: GameScene,
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        // Ensure smooth resizing
        width: window.innerWidth,
        height: window.innerHeight
    },
    physics: {
        default: 'arcade',
        arcade: {
            debug: false
        }
    }
};

console.log('🎯 Creating Phaser game with config:', config);
const game = new Phaser.Game(config);
console.log('✅ Phaser game created:', game);

// Handle window resize (including dev tools open/close)
window.addEventListener('resize', () => {
    const newWidth = window.innerWidth;
    const newHeight = window.innerHeight;
    console.log(`🔄 Window resized to ${newWidth}x${newHeight}`);
    game.scale.resize(newWidth, newHeight);
});

// Also handle orientation changes on mobile
window.addEventListener('orientationchange', () => {
    // Give time for orientation change to complete
    setTimeout(() => {
        const newWidth = window.innerWidth;
        const newHeight = window.innerHeight;
        console.log(`📱 Orientation changed, resizing to ${newWidth}x${newHeight}`);
        game.scale.resize(newWidth, newHeight);
    }, 100);
});
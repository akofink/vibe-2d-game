// Test setup file
global.Phaser = {
    Scene: class Scene {
        constructor() {}
    },
    Game: class Game {
        constructor() {}
    },
    AUTO: 'AUTO',
    Input: {
        Keyboard: {
            KeyCodes: {
                SPACE: 32,
                W: 87,
                A: 65,
                S: 83,
                D: 68,
                R: 82,
                I: 73
            }
        }
    },
    Scale: {
        RESIZE: 'RESIZE',
        CENTER_BOTH: 'CENTER_BOTH'
    },
    Math: {
        Distance: {
            Between: (x1, y1, x2, y2) => Math.sqrt((x2-x1)**2 + (y2-y1)**2)
        }
    }
};

// Mock Audio API
global.AudioContext = class MockAudioContext {
    constructor() {
        this.currentTime = 0;
    }
    createOscillator() {
        return {
            connect: () => {},
            start: () => {},
            stop: () => {},
            frequency: { value: 0 },
            type: 'sine'
        };
    }
    createGain() {
        return {
            connect: () => {},
            gain: {
                setValueAtTime: () => {},
                exponentialRampToValueAtTime: () => {}
            }
        };
    }
};

global.webkitAudioContext = global.AudioContext;
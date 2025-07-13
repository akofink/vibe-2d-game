import { TimePhase } from '../types/GameTypes.js';
export class DayNightCycle {
    constructor(scene) {
        this.time = 0; // 0-24 hour cycle
        this.speed = 0.01; // How fast time passes
        this.currentPhase = TimePhase.DAY;
        this.scene = scene;
    }
    update() {
        this.time += this.speed;
        if (this.time >= 24)
            this.time = 0;
        const oldPhase = this.currentPhase;
        if (this.time >= 6 && this.time < 18) {
            this.currentPhase = TimePhase.DAY;
        }
        else if (this.time >= 18 && this.time < 20) {
            this.currentPhase = TimePhase.SUNSET;
        }
        else if (this.time >= 20 || this.time < 6) {
            this.currentPhase = TimePhase.NIGHT;
        }
        else {
            this.currentPhase = TimePhase.SUNRISE;
        }
        if (oldPhase !== this.currentPhase) {
            this.updateLighting();
        }
    }
    updateLighting() {
        // Create or update lighting overlay
        if (!this.lightingOverlay) {
            const gameConfig = this.scene.game.config;
            this.lightingOverlay = this.scene.add.rectangle(gameConfig.width / 2, gameConfig.height / 2, gameConfig.width * 2, gameConfig.height * 2, 0xffffff, 0.0).setScrollFactor(0).setDepth(10000);
        }
        switch (this.currentPhase) {
            case TimePhase.DAY:
                this.lightingOverlay.setFillStyle(0xffffff, 0.0);
                break;
            case TimePhase.SUNSET:
                this.lightingOverlay.setFillStyle(0xff8c42, 0.2);
                break;
            case TimePhase.NIGHT:
                this.lightingOverlay.setFillStyle(0x1a1a2e, 0.4);
                break;
            case TimePhase.SUNRISE:
                this.lightingOverlay.setFillStyle(0xffeaa7, 0.1);
                break;
        }
    }
    getTimeString() {
        const hours = Math.floor(this.time);
        const minutes = Math.floor((this.time % 1) * 60);
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }
    getCurrentPhase() {
        return this.currentPhase;
    }
    getCurrentTime() {
        return this.time;
    }
    setTimeSpeed(speed) {
        this.speed = speed;
    }
}
//# sourceMappingURL=DayNightCycle.js.map
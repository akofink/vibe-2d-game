import * as Phaser from 'phaser';
import { TimePhase } from '../types/GameTypes.js';
export declare class DayNightCycle {
    private scene;
    private time;
    private speed;
    private currentPhase;
    private lightingOverlay?;
    constructor(scene: Phaser.Scene);
    update(): void;
    private updateLighting;
    getTimeString(): string;
    getCurrentPhase(): TimePhase;
    getCurrentTime(): number;
    setTimeSpeed(speed: number): void;
}
//# sourceMappingURL=DayNightCycle.d.ts.map
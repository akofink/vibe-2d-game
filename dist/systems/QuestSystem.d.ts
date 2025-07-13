import * as Phaser from 'phaser';
import { QuestData, QuestType } from '../types/GameTypes.js';
export declare class QuestSystem {
    private scene;
    private activeQuests;
    private completedQuests;
    private readonly availableQuests;
    constructor(scene: Phaser.Scene);
    startQuest(questId: string): boolean;
    updateQuest(type: QuestType, data: string): void;
    private completeQuest;
    getActiveQuests(): QuestData[];
    getCompletedQuests(): QuestData[];
    getQuestProgress(questId: string): string;
    generateDialog(npcName: string): string;
}
//# sourceMappingURL=QuestSystem.d.ts.map
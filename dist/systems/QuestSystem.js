import { QuestType } from '../types/GameTypes.js';
export class QuestSystem {
    constructor(scene) {
        this.activeQuests = [];
        this.completedQuests = [];
        this.availableQuests = [
            {
                id: 'collect_gems',
                title: 'Gem Collector',
                description: 'Collect 5 gems',
                type: QuestType.COLLECT,
                target: 'gem',
                amount: 5,
                current: 0,
                reward: { type: 'xp', amount: 100 }
            },
            {
                id: 'explore_biomes',
                title: 'Explorer',
                description: 'Visit 3 different biomes',
                type: QuestType.EXPLORE,
                target: ['grass', 'sand', 'water'],
                visited: [],
                reward: { type: 'xp', amount: 150 }
            },
            {
                id: 'talk_to_npcs',
                title: 'Social Butterfly',
                description: 'Talk to 3 different NPCs',
                type: QuestType.SOCIAL,
                target: '3',
                current: 0,
                talkedTo: [],
                reward: { type: 'xp', amount: 75 }
            }
        ];
        this.scene = scene;
    }
    startQuest(questId) {
        const quest = this.availableQuests.find(q => q.id === questId);
        if (quest && !this.activeQuests.find(q => q.id === questId)) {
            this.activeQuests.push({ ...quest });
            return true;
        }
        return false;
    }
    updateQuest(type, data) {
        this.activeQuests.forEach(quest => {
            if (quest.type === type) {
                switch (type) {
                    case QuestType.COLLECT:
                        if (data === quest.target && typeof quest.current === 'number' && typeof quest.amount === 'number') {
                            quest.current++;
                            if (quest.current >= quest.amount) {
                                this.completeQuest(quest);
                            }
                        }
                        break;
                    case QuestType.EXPLORE:
                        if (Array.isArray(quest.target) && quest.visited &&
                            quest.target.includes(data) && !quest.visited.includes(data)) {
                            quest.visited.push(data);
                            if (quest.visited.length >= quest.target.length) {
                                this.completeQuest(quest);
                            }
                        }
                        break;
                    case QuestType.SOCIAL:
                        if (quest.talkedTo && !quest.talkedTo.includes(data) &&
                            typeof quest.current === 'number' && typeof quest.target === 'string') {
                            quest.talkedTo.push(data);
                            quest.current++;
                            if (quest.current >= parseInt(quest.target)) {
                                this.completeQuest(quest);
                            }
                        }
                        break;
                }
            }
        });
    }
    completeQuest(quest) {
        this.activeQuests = this.activeQuests.filter(q => q.id !== quest.id);
        this.completedQuests.push(quest);
        // Notify the game scene
        const gameScene = this.scene;
        if (gameScene.progressionSystem) {
            gameScene.progressionSystem.addXP(quest.reward.amount);
        }
        if (gameScene.showQuestComplete) {
            gameScene.showQuestComplete(quest);
        }
    }
    getActiveQuests() {
        return [...this.activeQuests];
    }
    getCompletedQuests() {
        return [...this.completedQuests];
    }
    getQuestProgress(questId) {
        const quest = this.activeQuests.find(q => q.id === questId);
        if (!quest)
            return '';
        switch (quest.type) {
            case QuestType.COLLECT:
                return `${quest.current}/${quest.amount}`;
            case QuestType.EXPLORE:
                return `${quest.visited?.length || 0}/${Array.isArray(quest.target) ? quest.target.length : 0}`;
            case QuestType.SOCIAL:
                return `${quest.current}/${typeof quest.target === 'string' ? quest.target : quest.target.length}`;
            default:
                return '';
        }
    }
    generateDialog(npcName) {
        const greetings = [
            `Hello there, traveler! I'm ${npcName}.`,
            `Greetings! The name's ${npcName}.`,
            `Oh hello! I'm ${npcName}, nice to meet you!`,
            `Well hello there! ${npcName} at your service.`
        ];
        const topics = [
            "The weather has been quite pleasant lately.",
            "I've been exploring these lands for years.",
            "Have you seen any interesting items around here?",
            "The day and night cycle here is fascinating.",
            "There are many biomes to explore in this world.",
            "I wonder what treasures lie hidden in distant lands.",
            "The gems here seem to have magical properties.",
            "I've heard there are rare crystals in the mountains."
        ];
        const ending = [
            "Safe travels, friend!",
            "May your journey be fruitful!",
            "Hope to see you again soon!",
            "Take care out there!"
        ];
        const greeting = greetings[Math.floor(Math.random() * greetings.length)];
        const topic = topics[Math.floor(Math.random() * topics.length)];
        const farewell = ending[Math.floor(Math.random() * ending.length)];
        return `${greeting} ${topic} ${farewell}`;
    }
}
//# sourceMappingURL=QuestSystem.js.map
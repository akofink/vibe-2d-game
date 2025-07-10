// Game type definitions
export interface GameConfig {
    width: number;
    height: number;
}

export interface ChunkData {
    x: number;
    y: number;
    size: number;
    biome: BiomeType;
    features: FeatureData[];
    npcs: NPCData[];
    items: ItemData[];
}

export interface FeatureData {
    type: string;
    x: number;
    y: number;
    scale: number;
}

export interface NPCData {
    id: string;
    name: string;
    sprite: string;
    x: number;
    y: number;
    dialog: string;
    questId: string | null;
}

export interface ItemData {
    id: string;
    type: ItemType;
    x: number;
    y: number;
    collected: boolean;
}

export interface QuestData {
    id: string;
    title: string;
    description: string;
    type: QuestType;
    target: string | string[];
    amount?: number;
    current?: number;
    visited?: string[];
    talkedTo?: string[];
    reward: { type: string; amount: number };
}

export interface ItemDefinition {
    name: string;
    color: number;
    value: number;
    effect: EffectType;
    rarity: RarityType;
}

export interface BiomeDefinition {
    color: number;
    lightColor: number;
    features: FeatureType[];
}

// Enums for type safety
export enum BiomeType {
    FOREST = 'forest',
    PLAINS = 'plains',
    DESERT = 'desert',
    BEACH = 'beach',
    MOUNTAINS = 'mountains'
}

export enum FeatureType {
    TREE = 'tree',
    ROCK = 'rock',
    FLOWER = 'flower',
    CACTUS = 'cactus',
    TUMBLEWEED = 'tumbleweed',
    SEASHELL = 'seashell'
}

export enum ItemType {
    GEM = 'gem',
    COIN = 'coin',
    CRYSTAL = 'crystal',
    STAR = 'star'
}

export enum EffectType {
    NONE = 'none',
    SPEED = 'speed',
    VISION = 'vision',
    MAGNETISM = 'magnetism'
}

export enum RarityType {
    COMMON = 'common',
    RARE = 'rare',
    LEGENDARY = 'legendary'
}

export enum QuestType {
    COLLECT = 'collect',
    EXPLORE = 'explore',
    SOCIAL = 'social'
}

export enum TimePhase {
    DAY = 'day',
    SUNSET = 'sunset',
    NIGHT = 'night',
    SUNRISE = 'sunrise'
}

export enum NPCVariant {
    DEFAULT = 'npc',
    ALT1 = 'npc_alt1',
    ALT2 = 'npc_alt2'
}
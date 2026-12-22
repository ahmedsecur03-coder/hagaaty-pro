
export const RANKS = [
    { name: 'مستكشف نجمي', spend: 0, discount: 0, reward: 0 },
    { name: 'قائد صاروخي', spend: 500, discount: 5, reward: 5 },
    { name: 'سيد المجرة', spend: 2500, discount: 10, reward: 20 },
    { name: 'سيد كوني', spend: 10000, discount: 15, reward: 50 }
] as const;

export const AFFILIATE_LEVELS: Record<string, { commission: number; requirement: number; nextLevel: string | null }> = {
    'برونزي': { commission: 5, requirement: 10, nextLevel: 'فضي' },
    'فضي': { commission: 7, requirement: 50, nextLevel: 'ذهبي' },
    'ذهبي': { commission: 10, requirement: 150, nextLevel: 'ماسي' },
    'ماسي': { commission: 12, requirement: 0, nextLevel: null },
};

// Commissions for level 2, 3, 4, 5
export const MULTI_LEVEL_COMMISSIONS = [3, 2, 1, 0.5];

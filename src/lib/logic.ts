
'use server';

import type { User } from '@/lib/types';
import { AFFILIATE_LEVELS, RANKS } from './service-constants';


export async function getRankForSpend(spend: number | null | undefined): Promise<(typeof RANKS)[number]> {
    let currentRank = RANKS[0];
    for (const rank of RANKS) {
        if ((spend ?? 0) >= rank.spend) {
            currentRank = rank;
        } else {
            break;
        }
    }
    return currentRank;
};


export async function getAffiliateLevelDetails(referralsCount: number) {
    let currentLevelKey: keyof typeof AFFILIATE_LEVELS = 'برونزي';
    const sortedLevels = Object.entries(AFFILIATE_LEVELS).sort(([, a], [, b]) => a.requirement - b.requirement);

    for (const [levelName, levelDetails] of sortedLevels) {
        if (referralsCount >= levelDetails.requirement) {
            currentLevelKey = levelName as keyof typeof AFFILIATE_LEVELS;
        }
    }
    
    const currentLevel = AFFILIATE_LEVELS[currentLevelKey];
    const nextLevelKey = currentLevel.nextLevel;
    const requirement = currentLevel.requirement;
    
    let progressToNextLevel = 100;
    if (nextLevelKey && AFFILIATE_LEVELS[nextLevelKey]) {
        const nextLevelRequirement = AFFILIATE_LEVELS[nextLevelKey]!.requirement;
        const currentLevelRequirement = currentLevel.requirement;
        const range = nextLevelRequirement - currentLevelRequirement;
        const progressInRange = referralsCount - currentLevelRequirement;
        progressToNextLevel = range > 0 ? Math.min((progressInRange / range) * 100, 100) : 100;
    }

    const remainingForNextLevel = nextLevelKey && AFFILIATE_LEVELS[nextLevelKey] ? Math.max(0, AFFILIATE_LEVELS[nextLevelKey]!.requirement - referralsCount) : 0;

    return {
        currentLevelKey,
        currentLevel,
        nextLevelKey,
        progressToNextLevel,
        remainingForNextLevel,
        requirement: nextLevelKey ? AFFILIATE_LEVELS[nextLevelKey]!.requirement : requirement,
    };
}

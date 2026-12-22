'use server';
import type { Campaign } from './types';

// --- Simulation Configuration ---
const BASE_IMPRESSIONS_PER_HOUR = 200; // Base impressions for a $1/hr spend rate
const CLICK_THROUGH_RATE_RANGE = { min: 0.01, max: 0.05 }; // 1% to 5%

/**
 * Calculates simulated campaign stats based on time elapsed since the last update.
 * This is a "lazy" simulation, meaning it calculates the progress on-demand
 * rather than running a background process.
 * 
 * @param campaign The original campaign object from Firestore.
 * @returns A new campaign object with updated (but not saved) stats.
 */
export async function getUpdatedCampaign(campaign: Campaign): Promise<Campaign> {
    // If the campaign is not active or has finished, no need to simulate.
    if (campaign.status !== 'نشط' || campaign.spend >= campaign.budget) {
        return {
            ...campaign,
            status: campaign.spend >= campaign.budget ? 'مكتمل' : campaign.status,
        };
    }

    const now = new Date();
    const lastUpdated = new Date(campaign.lastUpdated || campaign.startDate);
    const hoursElapsed = Math.max(0, (now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60));

    if (hoursElapsed < 0.01) { // Don't simulate for very short intervals
        return campaign;
    }

    // --- Core Simulation Logic ---

    // 1. Calculate Spend
    const dailyBudget = campaign.budget / 10; // Assume campaign runs for ~10 days for simplicity
    const hourlySpendRate = dailyBudget / 24;
    let newSpend = campaign.spend + (hourlySpendRate * hoursElapsed);
    
    // Clamp spend to budget
    const budgetReached = newSpend >= campaign.budget;
    newSpend = Math.min(newSpend, campaign.budget);
    
    const spendDelta = newSpend - campaign.spend;

    // 2. Simulate Impressions
    // More spend = more impressions. We add some randomness to make it feel more real.
    const impressionsForDelta = (spendDelta / hourlySpendRate) * BASE_IMPRESSIONS_PER_HOUR * (Math.random() * 0.4 + 0.8); // +/- 20% randomness
    const newImpressions = Math.floor(campaign.impressions + impressionsForDelta);
    
    // 3. Simulate Clicks
    const ctr = Math.random() * (CLICK_THROUGH_RATE_RANGE.max - CLICK_THROUGH_RATE_RANGE.min) + CLICK_THROUGH_RATE_RANGE.min;
    const newClicks = Math.floor(campaign.clicks + (impressionsForDelta * ctr));

    // 4. Calculate Derived Metrics
    const totalCtr = (newClicks / (newImpressions || 1)) * 100;
    const totalCpc = newSpend / (newClicks || 1);

    // 5. Simulate Results based on Goal (simplified)
    // We assume a certain percentage of clicks convert to the desired result.
    const conversionRate = 0.1; // 10% of clicks become a "result"
    const newResults = Math.floor(campaign.results + ((newClicks - campaign.clicks) * conversionRate));

    return {
        ...campaign,
        spend: newSpend,
        impressions: newImpressions,
        clicks: newClicks,
        ctr: totalCtr,
        cpc: totalCpc,
        results: newResults,
        status: budgetReached ? 'مكتمل' : campaign.status,
        // The `lastUpdated` field is only actually changed in Firestore when an admin *approves* or *resumes* it.
        // This function just calculates what the state *should* be if it were to be updated now.
    };
}

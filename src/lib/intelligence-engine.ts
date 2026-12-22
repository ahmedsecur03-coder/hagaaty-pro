
'use server';
import type { Service } from './types';


/**
 * Automatically selects the best "Deal of the Day" from a list of services.
 * This function simulates an intelligent choice based on a scoring system.
 * @param allServices A list of all available SMM services.
 * @returns The ID of the chosen service, or null if none are suitable.
 */
export async function getDealOfTheDay(allServices: Service[]): Promise<string | null> {
    if (!allServices || allServices.length === 0) {
        return null;
    }

    let bestService: Service | null = null;
    let maxScore = -1;

    for (const service of allServices) {
        if (!service || typeof service.id !== 'string') continue; // Ensure service and its ID are valid

        let score = 0;

        // Scoring criteria:
        // 1. Lower price is better (inverse relationship to score)
        if (service.price > 0) {
            score += (1 / service.price) * 50; // Price is a strong factor
        }

        // 2. Guarantee is a huge plus
        if (service.guarantee) {
            score += 30;
        }

        // 3. Refill is good
        if (service.refill) {
            score += 15;
        }

        // 4. Fast speed is a plus
        if (service.speed && (service.speed.includes('K/Day') || service.speed.includes('M/Day'))) {
            score += 10;
        }

        // 5. Penalize services with no description
        if (!service.description || service.description.length < 10) {
            score -= 20;
        }
        
        // 6. Give a slight bonus to popular platforms
        if (['Instagram', 'TikTok', 'Facebook'].includes(service.platform)) {
            score += 5;
        }

        if (score > maxScore) {
            maxScore = score;
            bestService = service;
        }
    }

    return bestService?.id || null;
}

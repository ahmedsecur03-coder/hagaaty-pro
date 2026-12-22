
'use server';

import type { User, Order, Service } from '@/lib/types';
import { collection, doc, Firestore, Transaction, getDocs, query, where, limit, runTransaction } from 'firebase/firestore';
import { AFFILIATE_LEVELS, MULTI_LEVEL_COMMISSIONS, RANKS } from './service-constants';
import { getAffiliateLevelDetails, getRankForSpend } from './logic';


/**
 * Processes a new order within a Firestore transaction. This is the critical financial part.
 * It calculates the cost, handles balance deduction, creates the order, applies rank promotions, and distributes affiliate commissions.
 * 
 * @param firestore The Firestore instance.
 * @param userId The ID of the user placing the order.
 * @param orderData The partial data for the new order, must include serviceId and quantity.
 * @param service The full service object to calculate the charge.
 * @returns A promise that resolves with the final cost and an optional promotion message.
 */
export async function processOrderInTransaction(
    firestore: Firestore,
    userId: string,
    orderData: Omit<Order, 'id' | 'charge' | 'serviceName'>,
    service: Service,
): Promise<{ orderId: string; finalCost: number; promotion: { title: string; description: string; } | null }> {
    const userRef = doc(firestore, "users", userId);
    let finalCost = 0;
    let promotion: { title: string; description: string; } | null = null;
    let newOrderRef = doc(collection(firestore, `users/${userId}/orders`)); // pre-generate ref

    await runTransaction(firestore, async (transaction) => {
        const userDoc = await transaction.get(userRef);

        if (!userDoc.exists()) {
            throw new Error("User performing the transaction does not exist.");
        }

        const userData = userDoc.data() as User;
        
        // --- Centralized Cost Calculation ---
        const rank = await getRankForSpend(userData.totalSpent);
        const discountPercentage = rank.discount / 100;
        const baseCost = (orderData.quantity / 1000) * service.price;
        const discount = baseCost * discountPercentage;
        finalCost = baseCost - discount;
        // --- End of Centralized Cost Calculation ---

        if (userData.balance < finalCost) {
            throw new Error("رصيدك غير كافٍ لإتمام هذا الطلب.");
        }

        const newBalance = userData.balance - finalCost;
        const newTotalSpent = userData.totalSpent + finalCost;

        const userUpdates: Partial<User> = {
            balance: newBalance,
            totalSpent: newTotalSpent,
        };
        
        // Handle Rank Promotion
        const oldRank = await getRankForSpend(userData.totalSpent);
        const newRank = await getRankForSpend(newTotalSpent);

        if (newRank.name !== oldRank.name) {
            userUpdates.rank = newRank.name;
            if (newRank.reward > 0) {
                userUpdates.adBalance = (userData.adBalance || 0) + newRank.reward;
                promotion = {
                    title: `🎉 ترقية! أهلاً بك في رتبة ${newRank.name}`,
                    description: `لقد حصلت على مكافأة ${newRank.reward}$ في رصيد إعلاناتك!`,
                };
            }
        }

        // Create the order with the server-calculated charge
        const finalOrderData: Omit<Order, 'id'> = {
            ...orderData,
            charge: finalCost,
            serviceName: `${service.platform} - ${service.category}`
        };
        transaction.set(newOrderRef, { ...finalOrderData, id: newOrderRef.id });

        // Handle Affiliate Commissions
        let currentReferrerId = userData.referrerId;

        // Level 1 Commission (Direct Referrer)
        if (currentReferrerId) {
            const directReferrerRef = doc(firestore, 'users', currentReferrerId);
            // Important: Read the referrer doc within the transaction
            const directReferrerDoc = await transaction.get(directReferrerRef);

            if (directReferrerDoc.exists()) {
                const referrerData = directReferrerDoc.data() as User;
                const affiliateLevelDetails = await getAffiliateLevelDetails(referrerData.referralsCount || 0);
                const directCommissionRate = affiliateLevelDetails.currentLevel.commission / 100;
                const directCommissionAmount = finalCost * directCommissionRate;

                if (directCommissionAmount > 0) {
                    transaction.update(directReferrerRef, {
                        affiliateEarnings: (referrerData.affiliateEarnings || 0) + directCommissionAmount
                    });
                    const txLogRef = doc(collection(firestore, `users/${currentReferrerId}/affiliateTransactions`));
                    transaction.set(txLogRef, {
                        id: txLogRef.id,
                        userId: currentReferrerId,
                        referralId: userId,
                        orderId: newOrderRef.id,
                        amount: directCommissionAmount,
                        transactionDate: new Date().toISOString(),
                        level: 1,
                    });
                }
                // Prepare for the next level in the chain
                currentReferrerId = referrerData.referrerId;
            } else {
                 currentReferrerId = null; // Referrer doesn't exist, stop commission chain
            }
        }

        // Levels 2+ Commissions (Multi-Level Marketing)
        for (let i = 0; i < MULTI_LEVEL_COMMISSIONS.length && currentReferrerId; i++) {
            const commissionRate = MULTI_LEVEL_COMMISSIONS[i] / 100;
            const commissionAmount = finalCost * commissionRate;
            const level = i + 2;

            if (commissionAmount > 0) {
                const referrerRef = doc(firestore, 'users', currentReferrerId);
                const referrerDoc = await transaction.get(referrerRef);

                if (referrerDoc.exists()) {
                    const referrerData = referrerDoc.data() as User;
                    transaction.update(referrerRef, {
                        affiliateEarnings: (referrerData.affiliateEarnings || 0) + commissionAmount
                    });
                    const txLogRef = doc(collection(firestore, `users/${currentReferrerId}/affiliateTransactions`));
                    transaction.set(txLogRef, {
                        id: txLogRef.id,
                        userId: currentReferrerId,
                        referralId: userId,
                        orderId: newOrderRef.id,
                        amount: commissionAmount,
                        transactionDate: new Date().toISOString(),
                        level: level,
                    });
                    // Move to the next referrer up the chain
                    currentReferrerId = referrerData.referrerId;
                } else {
                    // If a referrer in the chain doesn't exist, stop processing commissions
                    break;
                }
            }
        }

        // Finally, update the user who made the purchase
        transaction.update(userRef, userUpdates);
    });

    return { orderId: newOrderRef.id, finalCost, promotion };
}

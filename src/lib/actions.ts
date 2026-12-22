'use server';

import { doc, updateDoc, Firestore, FieldValue } from 'firebase/firestore';

/**
 * Handles the logic for a user claiming their daily reward.
 * This is designed to be called from a server-side context if possible,
 * or securely from the client with proper Firestore security rules.
 * 
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user claiming the reward.
 */
export async function claimDailyReward(firestore: Firestore, userId: string): Promise<void> {
  if (!firestore) {
    throw new Error("Firestore service is not available.");
  }
  
  const userDocRef = doc(firestore, 'users', userId);

  // Note: For a production app, this logic should ideally be handled
  // by a secure backend (like a Cloud Function) to prevent client-side manipulation.
  // The security rules should also enforce the 24-hour constraint.
  
  // This is a simplified implementation for prototype purposes.
  // Security rules must enforce that `lastRewardClaimedAt` can only be set
  // if the new timestamp is at least 24 hours after the old one.
  
  const updatedData = {
    lastRewardClaimedAt: new Date().toISOString(),
    // Use FieldValue.increment for atomic and secure updates.
    adBalance: FieldValue.increment(1)
  };

  // The security rules now prevent the user from calling this themselves.
  // It must be called from a trusted server environment (which server actions provide).
  await updateDoc(userDocRef, updatedData);
}

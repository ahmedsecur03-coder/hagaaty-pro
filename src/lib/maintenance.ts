'use server';

import {
  Firestore,
  collectionGroup,
  query,
  where,
  getDocs,
  writeBatch,
} from 'firebase/firestore';

export type CleanupType = 'orders' | 'deposits' | 'withdrawals' | 'systemLogs' | 'notifications';

/**
 * Cleans up old records from a specified collection group based on a date threshold.
 * @param firestore The Firestore instance.
 * @param type The type of records to clean up.
 * @param days The number of days old records must be to be deleted.
 * @returns The number of documents deleted.
 */
export async function cleanupOldRecords(
  firestore: Firestore,
  type: CleanupType,
  days: number
): Promise<number> {
  const batch = writeBatch(firestore);
  let collectionRef;
  let q: any;

  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - days);
  const timestampThreshold = dateThreshold.toISOString();

  switch (type) {
    case 'orders':
      collectionRef = collectionGroup(firestore, 'orders');
      q = query(
        collectionRef,
        where('status', '==', 'مكتمل'),
        where('orderDate', '<', timestampThreshold)
      );
      break;
    case 'deposits':
      collectionRef = collectionGroup(firestore, 'deposits');
      q = query(
        collectionRef,
        where('status', '==', 'مرفوض'),
        where('depositDate', '<', timestampThreshold)
      );
      break;
    case 'withdrawals':
        collectionRef = collectionGroup(firestore, 'withdrawals');
        q = query(
            collectionRef,
            where('status', '==', 'مرفوض'),
            where('requestDate', '<', timestampThreshold)
        );
        break;
    case 'systemLogs':
        collectionRef = collectionGroup(firestore, 'systemLogs');
        q = query(
            collectionRef,
            where('timestamp', '<', timestampThreshold)
        );
        break;
    case 'notifications':
         collectionRef = collectionGroup(firestore, 'notifications');
         q = query(
             collectionRef,
             where('timestamp', '<', timestampThreshold)
         );
         break;
    default:
        throw new Error('Invalid cleanup type specified.');
  }

  const snapshot = await getDocs(q);
  if (snapshot.empty) {
    return 0;
  }

  snapshot.forEach(doc => {
    batch.delete(doc.ref);
  });

  await batch.commit();
  return snapshot.size;
}

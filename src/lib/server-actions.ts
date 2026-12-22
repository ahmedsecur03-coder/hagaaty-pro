'use server';

import { collection, addDoc, Firestore } from 'firebase/firestore';
import type { SystemLog } from './types';

export async function logSystemEvent(firestore: Firestore, event: Omit<SystemLog, 'id' | 'timestamp'>) {
    if (!firestore) return;
    try {
        const logData: Omit<SystemLog, 'id'> = {
            ...event,
            timestamp: new Date().toISOString()
        };
        await addDoc(collection(firestore, 'systemLogs'), logData);
    } catch (e) {
        console.error("System logging failed:", e);
        // In a real app, you might have a fallback logging mechanism here.
    }
}

export async function notifyUser(firestore: Firestore, userId: string, notification: Omit<SystemLog, 'id' | 'timestamp' | 'event'>) {
    if (!firestore || !userId) return;
    try {
        const notificationData = {
            ...notification,
            event: 'user_notification',
            timestamp: new Date().toISOString()
        };
        await addDoc(collection(firestore, `users/${userId}/notifications`), notificationData);
    } catch (e) {
        console.error("User notification failed:", e);
    }
}

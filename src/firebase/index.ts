
'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
// Helper function to initialize Firebase and get SDKs
function initializeFirebase(): { firebaseApp: FirebaseApp; auth: Auth; firestore: Firestore; } | null {
  // Check if the necessary Firebase config keys are provided via the imported config object.
  // If not, we can't initialize Firebase.
  if (!firebaseConfig) {
    if (typeof window !== 'undefined') {
      console.error("Firebase API Key is missing. Firebase cannot be initialized.");
    }
    return null; // Return null if config is incomplete
  }

  if (typeof window !== 'undefined') {
    if (!getApps().length) {
      // Standard initialization using the config object.
      const app = initializeApp(firebaseConfig);
      const auth = getAuth(app);
      const firestore = getFirestore(app);
      return { firebaseApp: app, auth, firestore };
    }
    // If already initialized, return the existing app and services.
    const app = getApp();
    const auth = getAuth(app);
    const firestore = getFirestore(app);
    return { firebaseApp: app, auth, firestore };
  }
  return null;
}

const firebaseServices = initializeFirebase();

export const firebaseApp = firebaseServices?.firebaseApp ?? null;
export const auth = firebaseServices?.auth ?? null;
export const firestore = firebaseServices?.firestore ?? null;

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './errors';
export * from './error-emitter';

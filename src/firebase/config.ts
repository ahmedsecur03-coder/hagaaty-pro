

// This function checks if the core Firebase config values are present.
function isFirebaseConfigValid(config: any): boolean {
  return !!config.apiKey && !!config.projectId && !!config.authDomain;
}

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Export the config only if it's valid, otherwise export null.
// This allows other parts of the app to safely check for configuration existence.
export const firebaseConfig = isFirebaseConfigValid(config) ? config : null;

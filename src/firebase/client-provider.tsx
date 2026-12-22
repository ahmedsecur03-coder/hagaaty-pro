
'use client';

import React, { type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { firebaseApp, auth, firestore } from '@/firebase';
import { AudioProvider } from '@/components/AppClientProvider';
import { AudioController } from '@/components/AudioController';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  // A simple fallback UI if Firebase is not configured at all.
  // This helps in debugging setup issues without crashing the entire app.
  if (!firebaseApp || !auth || !firestore) {
    return (
      <div style={{ padding: '20px', backgroundColor: '#ffcdd2', color: '#b71c1c', textAlign: 'center', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <h1>خطأ في إعداد Firebase</h1>
        <p>لم يتمكن التطبيق من الاتصال بخدمات Firebase. يرجى التأكد من صحة متغيرات البيئة (environment variables) في ملف <code>.env.local</code>.</p>
        <p>التطبيق لن يعمل بشكل صحيح بدون Firebase.</p>
      </div>
    );
  }

  return (
    <FirebaseProvider
      firebaseApp={firebaseApp}
      auth={auth}
      firestore={firestore}
    >
        {children}
    </FirebaseProvider>
  );
}

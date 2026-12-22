'use client';

import React, { type ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { firebaseApp, auth, firestore } from '@/firebase';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (mounted && (!firebaseApp || !auth || !firestore)) {
    return (
      <div
        style={{
          padding: '20px',
          backgroundColor: '#fef2f2',
          color: '#991b1b',
          textAlign: 'center',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <h1>خطأ في إعداد Firebase</h1>
        <p>
          لم يتمكن التطبيق من الاتصال بخدمات Firebase. يرجى التأكد من صحة متغيرات البيئة (environment variables) في إعدادات Vercel.
        </p>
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

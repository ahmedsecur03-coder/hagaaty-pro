'use client';

import React, { useState, useCallback, useRef } from 'react';
import { FirebaseClientProvider } from '@/firebase';
import { AudioContext, AudioContextType } from '@/hooks/use-audio-feedback';
import { AudioController } from './AudioController';

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const ctxRef = useRef<AudioContext | null>(null);

  const toggleAudioEnabled = useCallback(() => {
    setIsAudioEnabled((prev) => {
      const next = !prev;
      if (!next) setIsMusicPlaying(false);
      return next;
    });
  }, []);

  const playClickSound = useCallback(() => {
    if (!isAudioEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const ctx = ctxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, ctx.currentTime);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch {
      // Ignore blocked audio contexts cleanly
    }
  }, [isAudioEnabled]);

  const toggleMusic = useCallback(() => {
    if (!isAudioEnabled) return;
    setIsMusicPlaying((prev) => !prev);
  }, [isAudioEnabled]);

  const contextValue: AudioContextType = {
    playClickSound,
    toggleMusic,
    isMusicPlaying,
    isAudioEnabled,
    toggleAudioEnabled,
  };

  return <AudioContext.Provider value={contextValue}>{children}</AudioContext.Provider>;
};

export function AppClientProvider({ children }: { children: React.ReactNode }) {
  return (
    <AudioProvider>
      <FirebaseClientProvider>
        {children}
        <AudioController />
      </FirebaseClientProvider>
    </AudioProvider>
  );
}

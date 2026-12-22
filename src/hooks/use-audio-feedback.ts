'use client';

import React from 'react';

// Define the shape of the audio context
export interface AudioContextType {
  playClickSound: () => void;
  toggleMusic: () => void;
  isMusicPlaying: boolean;
  isAudioEnabled: boolean;
  toggleAudioEnabled: () => void;
}

export const AudioContext = React.createContext<AudioContextType | undefined>(undefined);

// Custom hook to use the audio context
export const useAudio = () => {
  const context = React.useContext(AudioContext);
  if (context === undefined) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};

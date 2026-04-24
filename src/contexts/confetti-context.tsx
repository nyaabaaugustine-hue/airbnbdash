'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import ReactConfetti from 'react-confetti';
import { useWindowSize } from '@/hooks/use-window-size';

type ConfettiContextType = {
  fire: () => void;
};

const ConfettiContext = createContext<ConfettiContextType | undefined>(undefined);

export const ConfettiProvider = ({ children }: { children: ReactNode }) => {
  const [showConfetti, setShowConfetti] = useState(false);
  const { width, height } = useWindowSize();

  const fire = () => {
    setShowConfetti(true);
    setTimeout(() => {
      setShowConfetti(false);
    }, 6000); // Confetti runs for 6 seconds
  };

  return (
    <ConfettiContext.Provider value={{ fire }}>
      {children}
      {showConfetti && width && height && (
        <ReactConfetti
          width={width}
          height={height}
          numberOfPieces={400}
          recycle={false}
          gravity={0.15}
        />
      )}
    </ConfettiContext.Provider>
  );
};

export const useConfetti = () => {
  const context = useContext(ConfettiContext);
  if (!context) {
    throw new Error('useConfetti must be used within a ConfettiProvider');
  }
  return context;
};

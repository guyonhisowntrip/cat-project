import React, { useState, useEffect } from 'react';
import { PetSpecies } from '../types';

interface Props {
  isVisible: boolean;
  messages: string[];
  species?: PetSpecies;
}

const LoadingOverlay: React.FC<Props> = ({ isVisible, messages, species = PetSpecies.DOG }) => {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [petPosition, setPetPosition] = useState({ top: 50, left: 50 });
  const [direction, setDirection] = useState(1); // 1 = facing right, -1 = facing left

  useEffect(() => {
    if (!isVisible) return;
    
    // 1. Message Rotation
    setCurrentMessageIndex(0);
    const msgInterval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2500);

    // 2. Random Pet Movement
    const movePet = () => {
      // Calculate random position between 10% and 90% of container dimensions
      const newTop = Math.random() * 80 + 10; 
      const newLeft = Math.random() * 80 + 10; 
      
      setPetPosition(prev => {
        // Face the direction of movement
        setDirection(newLeft > prev.left ? 1 : -1);
        return { top: newTop, left: newLeft };
      });
    };

    // Initial move
    movePet();
    
    // Move every 2 seconds
    const moveInterval = setInterval(movePet, 2000); 

    return () => {
        clearInterval(msgInterval);
        clearInterval(moveInterval);
    };
  }, [isVisible, messages]);

  if (!isVisible) return null;

  const petEmoji = species === PetSpecies.CAT ? '🐈' : '🐕';

  return (
    <div className="absolute inset-0 z-50 bg-white/90 backdrop-blur-sm flex items-center justify-center rounded-2xl transition-all duration-300 overflow-hidden">
      
      {/* Moving Pet - Absolute positioned and moves randomly */}
      <div 
        className="absolute transition-all duration-[2000ms] ease-in-out z-10"
        style={{
          top: `${petPosition.top}%`,
          left: `${petPosition.left}%`,
          transform: `translate(-50%, -50%) scaleX(${direction})` 
        }}
      >
         <div className="text-6xl pet-bouncer select-none drop-shadow-lg">
           {petEmoji}
         </div>
      </div>

      {/* Static Message Box - Centered & on top of the pet */}
      <div className="relative z-20 text-center px-8 py-6 max-w-md animate-fade-in bg-white/90 rounded-3xl shadow-xl border border-teal-100 backdrop-blur-md mx-4">
        <h3 className="text-xl font-bold text-teal-800 mb-2">Just a moment...</h3>
        <p className="text-lg text-teal-600 font-medium min-h-[3rem] transition-opacity duration-500 flex items-center justify-center">
          {messages[currentMessageIndex]}
        </p>
        
        {/* Loading Dots */}
        <div className="mt-4 flex gap-2 justify-center">
            <span className="w-2.5 h-2.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0s'}}></span>
            <span className="w-2.5 h-2.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s'}}></span>
            <span className="w-2.5 h-2.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s'}}></span>
        </div>
        
        <p className="text-xs text-gray-400 mt-4 font-medium">Powered by Pawrently AI</p>
      </div>
    </div>
  );
};

export default LoadingOverlay;
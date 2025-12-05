import { PetSpecies } from '../types';

export const playPetSound = (species: PetSpecies) => {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  // Cancel any currently playing speech to avoid overlap
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance();
  
  if (species === PetSpecies.CAT) {
    const sounds = ["Meow!", "Meow meow.", "Prrrrr... Meow!"];
    utterance.text = sounds[Math.floor(Math.random() * sounds.length)];
    utterance.pitch = 1.3;
    utterance.rate = 1.1;
  } else {
    // Default to Dog
    const sounds = ["Woof!", "Woof woof!", "Bark!"];
    utterance.text = sounds[Math.floor(Math.random() * sounds.length)];
    utterance.pitch = 0.8;
    utterance.rate = 1.2;
  }
  
  utterance.volume = 1.0;
  window.speechSynthesis.speak(utterance);
};

export const playEatingSound = (species: PetSpecies) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance();
    
    if (species === PetSpecies.CAT) {
        utterance.text = "Yum yum! Meow!";
        utterance.pitch = 1.4;
    } else {
        utterance.text = "Yum yum! Woof!";
        utterance.pitch = 0.8;
    }
    
    utterance.rate = 1.3; 
    window.speechSynthesis.speak(utterance);
};
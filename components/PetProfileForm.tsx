import React, { useState } from 'react';
import { PetProfile, PetSpecies, Environment } from '../types';

interface Props {
  initialProfile: PetProfile;
  onSave: (profile: PetProfile) => void;
}

const PetProfileForm: React.FC<Props> = ({ initialProfile, onSave }) => {
  const [profile, setProfile] = useState<PetProfile>(initialProfile);
  const [step, setStep] = useState(1);

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const handleSubmit = () => {
    onSave(profile);
  };

  // Prevent form submission on Enter key to stop accidental skips
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-lg border border-teal-50 relative overflow-hidden">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 h-2 bg-teal-50 w-full">
         <div 
           className="h-full bg-teal-500 transition-all duration-500 ease-out"
           style={{ width: `${(step / 3) * 100}%` }}
         ></div>
      </div>

      <div className="mt-4" onKeyDown={handleKeyDown}>
        {/* STEP 1: SPECIES */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-xl font-bold text-center text-teal-800">Who is the lucky pet we're helping today?</h3>
            <p className="text-center text-gray-500 text-sm -mt-4">Let's start with the basics so we can tailor everything for them.</p>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setProfile({ ...profile, species: PetSpecies.DOG })}
                className={`p-6 rounded-2xl border-2 transition-all duration-200 flex flex-col items-center ${
                  profile.species === PetSpecies.DOG 
                    ? 'border-teal-500 bg-teal-50 shadow-md ring-2 ring-teal-200' 
                    : 'border-gray-200 hover:border-teal-200 bg-white'
                }`}
              >
                <span className="text-6xl mb-4">🐶</span>
                <span className="font-bold text-lg text-gray-700">A Dog</span>
              </button>
              <button
                onClick={() => setProfile({ ...profile, species: PetSpecies.CAT })}
                className={`p-6 rounded-2xl border-2 transition-all duration-200 flex flex-col items-center ${
                  profile.species === PetSpecies.CAT 
                    ? 'border-teal-500 bg-teal-50 shadow-md ring-2 ring-teal-200' 
                    : 'border-gray-200 hover:border-teal-200 bg-white'
                }`}
              >
                <span className="text-6xl mb-4">🐱</span>
                <span className="font-bold text-lg text-gray-700">A Cat</span>
              </button>
            </div>
            <div className="flex justify-end pt-4">
               <button 
                   onClick={handleNext} 
                   className="bg-teal-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-teal-700 transition shadow-sm"
                >
                  Next Step →
                </button>
            </div>
          </div>
        )}

        {/* STEP 2: DETAILS */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
             <h3 className="text-xl font-bold text-center text-teal-800">Tell us a bit more about your {profile.species === PetSpecies.DOG ? 'pup' : 'kitty'}</h3>
             
             <div className="space-y-5">
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">How do you call them?</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none text-lg bg-white text-gray-900 shadow-sm"
                    placeholder="e.g. Bella"
                    value={profile.name}
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    autoFocus
                  />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">What breed or mix are they?</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none text-lg bg-white text-gray-900 shadow-sm"
                    placeholder={profile.species === PetSpecies.DOG ? "e.g. Golden Retriever" : "e.g. Siamese"}
                    value={profile.breed}
                    onChange={(e) => setProfile({...profile, breed: e.target.value})}
                  />
               </div>
               <div className="flex gap-4">
                   <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">How young are they? (Years)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none text-lg bg-white text-gray-900 shadow-sm"
                        value={profile.ageYears}
                        onChange={(e) => setProfile({...profile, ageYears: Number(e.target.value)})}
                      />
                   </div>
                   <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Current Weight (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none text-lg bg-white text-gray-900 shadow-sm"
                        value={profile.weightKg}
                        onChange={(e) => setProfile({...profile, weightKg: Number(e.target.value)})}
                      />
                   </div>
               </div>
             </div>

             <div className="flex justify-between pt-4">
                <button onClick={handleBack} className="text-gray-500 font-medium hover:text-gray-700 px-4 py-2">← Back</button>
                <button 
                   onClick={handleNext} 
                   disabled={!profile.name || !profile.breed}
                   className="bg-teal-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition"
                >
                  Next Step →
                </button>
             </div>
          </div>
        )}

        {/* STEP 3: ENVIRONMENT */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
             <h3 className="text-xl font-bold text-center text-teal-800">What is {profile.name || 'their'}'s lifestyle like?</h3>
             <div className="space-y-3">
                {[Environment.INDOOR, Environment.OUTDOOR, Environment.BOTH].map((env) => (
                   <button
                     key={env}
                     onClick={() => setProfile({...profile, environment: env})}
                     className={`w-full p-4 rounded-xl border-2 flex items-center transition-all bg-white ${
                       profile.environment === env 
                         ? 'border-teal-500 bg-teal-50 shadow-sm ring-1 ring-teal-200' 
                         : 'border-gray-200 hover:border-teal-200'
                     }`}
                   >
                      <span className="text-2xl mr-4">
                          {env === Environment.INDOOR ? '🛋️' : env === Environment.OUTDOOR ? '🌳' : '🏡'}
                      </span>
                      <span className="font-medium text-gray-800">
                        {env === Environment.INDOOR ? 'Mostly Indoor' : env === Environment.OUTDOOR ? 'Mostly Outdoor' : 'A Mix of Both'}
                      </span>
                      {profile.environment === env && <span className="ml-auto text-teal-600 font-bold">✓</span>}
                   </button>
                ))}
             </div>

             <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                 <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500 border-gray-300 bg-white"
                      checked={profile.isNeutered}
                      onChange={(e) => setProfile({ ...profile, isNeutered: e.target.checked })}
                    />
                    <div className="flex flex-col">
                        <span className="text-gray-700 font-medium">Neutered or Spayed?</span>
                        <span className="text-xs text-gray-500">This helps us calculate their metabolism accurately.</span>
                    </div>
                 </label>
             </div>

             <div className="flex justify-between pt-4">
                <button onClick={handleBack} className="text-gray-500 font-medium hover:text-gray-700 px-4 py-2">← Back</button>
                <button 
                  onClick={handleSubmit} 
                  className="bg-teal-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-teal-700 shadow-lg transform transition hover:-translate-y-0.5"
                >
                  Create {profile.name}'s Plan ✨
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PetProfileForm;
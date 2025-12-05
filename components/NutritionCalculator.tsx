import React, { useState, useEffect } from 'react';
import { PetProfile, NutritionPlan, ActivityLevel } from '../types';
import { generateNutritionPlan } from '../services/geminiService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import LoadingOverlay from './LoadingOverlay';
import FeedbackWidget from './FeedbackWidget';

interface Props {
  petProfile: PetProfile;
  onUpdateProfile: (profile: PetProfile) => void;
  username: string;
}

const NutritionCalculator: React.FC<Props> = ({ petProfile, onUpdateProfile, username }) => {
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Local state for slider to control UI immediately
  const [activityValue, setActivityValue] = useState(50);

  // Map ActivityLevel enum to slider value
  const getActivityValue = (level: ActivityLevel) => {
    switch (level) {
      case ActivityLevel.LOW: return 0;
      case ActivityLevel.HIGH: return 100;
      default: return 50;
    }
  };

  // Map slider value back to ActivityLevel enum
  const getActivityLevel = (value: number) => {
    if (value <= 33) return ActivityLevel.LOW;
    if (value >= 66) return ActivityLevel.HIGH;
    return ActivityLevel.MODERATE;
  };

  useEffect(() => {
    setActivityValue(getActivityValue(petProfile.activityLevel));
  }, [petProfile.activityLevel]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = Number(e.target.value);
    setActivityValue(newVal);
  };

  const handleSliderCommit = () => {
    const newLevel = getActivityLevel(activityValue);
    if (newLevel !== petProfile.activityLevel) {
      onUpdateProfile({ ...petProfile, activityLevel: newLevel });
      // The update to petProfile will trigger the main useEffect below
    }
  };

  const calculatePlan = async () => {
    if (!petProfile.name) return;
    setLoading(true);
    setError(null);
    try {
      const result = await generateNutritionPlan(petProfile);
      setPlan(result);
    } catch (err) {
      setError("Failed to generate nutrition plan. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    calculatePlan();
  };

  useEffect(() => {
    // Only auto-calculate if we have valid data and no plan yet (or if profile changed significantly)
    if (petProfile.name) {
       calculatePlan();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [petProfile]); 

  const COLORS = ['#14b8a6', '#f97316']; // Teal and Orange

  const loadingMessages = [
    `Analyzing ${petProfile.breed} metabolic rates...`,
    "Measuring portions for indoor/outdoor needs...",
    "Consulting nutritional databases...",
    "Formulating the perfect meal plan...",
  ];

  if (!petProfile.name) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm text-center border border-gray-100 h-full flex items-center justify-center">
        <p className="text-gray-500">Please complete the pet profile to see nutrition advice.</p>
      </div>
    );
  }

  const getActivityLabel = (val: number) => {
    if (val <= 33) return "😴 Couch Potato";
    if (val >= 66) return "⚡ High Energy (Zoomies!)";
    return "🎾 Moderate (Daily Play)";
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-teal-100 overflow-hidden relative min-h-[500px]">
      <LoadingOverlay isVisible={loading} messages={loadingMessages} species={petProfile.species} />
      
      <div className="bg-teal-600 px-6 py-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-white">Daily Nutrition Plan for {petProfile.name}</h2>
        <button onClick={handleRefresh} className="text-teal-100 hover:text-white text-sm bg-teal-700 px-3 py-1 rounded-full flex items-center transition">
          <span className="mr-1">🔄</span> Refresh
        </button>
      </div>

      {error && !loading && (
          <div className="p-6">
            <div className="bg-red-50 p-6 rounded-2xl text-center border border-red-200">
                <p className="text-red-600">{error}</p>
                <button onClick={handleRefresh} className="mt-4 text-red-700 font-semibold underline">Try Again</button>
            </div>
          </div>
      )}

      {/* Activity Slider Section */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
        <label className="block text-sm font-bold text-gray-700 mb-2">Adjust Activity Level</label>
        <div className="flex flex-col space-y-2">
            <div className="flex justify-between items-center">
                 <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Lazy</span>
                 <span className="text-sm font-bold text-teal-700">{getActivityLabel(activityValue)}</span>
                 <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active</span>
            </div>
            <input 
                type="range" 
                min="0" 
                max="100" 
                step="50"
                value={activityValue} 
                onChange={handleSliderChange}
                onMouseUp={handleSliderCommit} // Only update profile on release
                onTouchEnd={handleSliderCommit}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
            />
            <p className="text-xs text-gray-400 text-center">Slide to update plan instantly</p>
        </div>
      </div>

      {plan && !loading && (
        <div className="p-6 animate-fade-in space-y-8">
           
           {/* Summary Stats */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                  <div className="bg-teal-50 p-4 rounded-xl border border-teal-100 flex items-center justify-between">
                     <div>
                       <p className="text-teal-600 text-sm font-semibold uppercase">Daily Calories</p>
                       <p className="text-2xl font-bold text-teal-900">{plan.dailyCalories} <span className="text-sm font-normal">kcal</span></p>
                     </div>
                     <span className="text-3xl">🔥</span>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-center justify-between">
                     <div>
                       <p className="text-blue-600 text-sm font-semibold uppercase">Water Intake</p>
                       <p className="text-2xl font-bold text-blue-900">{plan.waterIntakeMl} <span className="text-sm font-normal">ml</span></p>
                     </div>
                     <span className="text-3xl">💧</span>
                  </div>
                  
                  <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex items-center justify-between">
                     <div>
                       <p className="text-orange-600 text-sm font-semibold uppercase">Frequency</p>
                       <p className="text-2xl font-bold text-orange-900">{plan.frequency} <span className="text-sm font-normal">meals/day</span></p>
                     </div>
                     <span className="text-3xl">🍽️</span>
                  </div>
              </div>

              <div className="flex flex-col items-center justify-center bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <p className="text-gray-600 font-semibold mb-2">Recommended Mix</p>
                  <div className="w-full h-40">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Wet Food', value: plan.wetFoodGrams },
                            { name: 'Dry Food', value: plan.dryFoodGrams },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={60}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          <Cell key="cell-0" fill={COLORS[0]} />
                          <Cell key="cell-1" fill={COLORS[1]} />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex w-full justify-around mt-2">
                      <div className="text-center">
                          <div className="w-3 h-3 bg-teal-500 rounded-full mx-auto mb-1"></div>
                          <p className="text-xs text-gray-500">Wet Food</p>
                          <p className="font-bold text-gray-800">{plan.wetFoodGrams}g</p>
                      </div>
                      <div className="text-center">
                          <div className="w-3 h-3 bg-orange-500 rounded-full mx-auto mb-1"></div>
                          <p className="text-xs text-gray-500">Dry Food</p>
                          <p className="font-bold text-gray-800">{plan.dryFoodGrams}g</p>
                      </div>
                  </div>
              </div>
           </div>

           {/* Reasoning Section */}
           <div className="bg-indigo-50 border border-indigo-100 p-5 rounded-xl">
              <h3 className="font-bold text-indigo-900 mb-2 flex items-center">
                <span className="mr-2">🤔</span> Why this plan?
              </h3>
              <p className="text-indigo-800 text-sm leading-relaxed italic">
                "{plan.planExplanation}"
              </p>
           </div>

           {/* Tips Section */}
           <div className="border-t border-gray-100 pt-6">
              <h3 className="font-bold text-gray-800 mb-3">💡 Tailored Tips for {petProfile.name}</h3>
              <ul className="space-y-2">
                {plan.tips?.map((tip, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-teal-500 mr-2 mt-1">✓</span>
                    <p className="text-gray-600 text-sm leading-relaxed">{tip}</p>
                  </li>
                )) || <li className="text-gray-500 text-sm">No tips available.</li>}
              </ul>
           </div>
           
           {/* Feedback Section */}
           <FeedbackWidget 
             context="Nutrition" 
             relatedData={`${petProfile.species} - ${petProfile.breed}`}
             username={username}
             petProfile={petProfile}
           />
        </div>
      )}
    </div>
  );
};

export default NutritionCalculator;
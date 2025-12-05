import React, { useState, useRef } from 'react';
import { FoodAnalysis, PetSpecies, PetProfile } from '../types';
import { analyzeFood } from '../services/geminiService';
import { saveFoodScan } from '../services/storageService';
import LoadingOverlay from './LoadingOverlay';
import FeedbackWidget from './FeedbackWidget';

interface EnhancedProps {
  petSpecies?: PetSpecies;
  username: string;
  petProfile?: PetProfile;
}

const FoodAnalyzer: React.FC<EnhancedProps> = ({ petSpecies = PetSpecies.DOG, username, petProfile }) => {
  const [brandName, setBrandName] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!brandName && !image) return;
    setLoading(true);
    setAnalysis(null);
    setError(null);
    try {
      const result = await analyzeFood(brandName, image || undefined);
      setAnalysis(result);
      
      // Auto-save the scan result to database
      saveFoodScan(
        username,
        result.brandName || brandName,
        result,
        image || undefined,
        petProfile
      );

    } catch (error) {
      console.error(error);
      setError("Oops! We couldn't analyze that. Please check your connection or try a different brand/image.");
    } finally {
      setLoading(false);
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 8) return 'text-green-600 bg-green-50 border-green-200';
    if (rating >= 5) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getCategoryStyles = (category: string) => {
    const lower = category.toLowerCase();
    if (lower.includes('protein') || lower.includes('meat')) return 'bg-rose-50 border-rose-100 text-rose-800';
    if (lower.includes('fat') || lower.includes('oil')) return 'bg-amber-50 border-amber-100 text-amber-800';
    if (lower.includes('carb') || lower.includes('grain') || lower.includes('fiber')) return 'bg-blue-50 border-blue-100 text-blue-800';
    if (lower.includes('veg') || lower.includes('fruit')) return 'bg-emerald-50 border-emerald-100 text-emerald-800';
    return 'bg-gray-50 border-gray-100 text-gray-700';
  };

  const loadingMessages = [
    "Reading the packaging...",
    "Scanning for hidden ingredients...",
    "Categorizing protein sources...",
    "Checking for common allergens...",
    "Consulting the nutrition database...",
    "Formulating the verdict..."
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-teal-100 overflow-hidden h-full flex flex-col relative">
      <LoadingOverlay isVisible={loading} messages={loadingMessages} species={petSpecies} />

      <div className="bg-orange-500 px-6 py-4">
        <h2 className="text-xl font-bold text-white flex items-center">
          <span className="mr-2">🔍</span> Food Brand Analyzer
        </h2>
      </div>

      <div className="p-6 flex-1 overflow-y-auto">
        {/* Input Section */}
        <div className="space-y-4 mb-8">
           <div className="relative">
             <input 
               type="text"
               value={brandName}
               onChange={(e) => setBrandName(e.target.value)}
               placeholder="Enter Brand Name (e.g. Royal Canin)"
               className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none bg-white text-gray-900"
             />
             <span className="absolute left-3 top-3.5 text-gray-400">🏷️</span>
           </div>

           <div className="flex items-center space-x-4">
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-3 px-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-orange-400 hover:text-orange-500 transition flex justify-center items-center bg-white"
             >
                {image ? '📷 Image Selected' : '📷 Scan Label / Upload Photo'}
             </button>
             <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleImageUpload}
             />
             {image && (
               <button onClick={() => setImage(null)} className="text-red-500 text-sm hover:underline">Clear</button>
             )}
           </div>

           <button
             onClick={handleAnalyze}
             disabled={loading || (!brandName && !image)}
             className={`w-full py-3 rounded-xl font-bold text-white shadow-md transition ${loading || (!brandName && !image) ? 'bg-gray-300 cursor-not-allowed' : 'bg-orange-500 hover:bg-orange-600'}`}
           >
             Analyze Nutrition
           </button>
        </div>

        {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 mb-6 text-center">
                {error}
            </div>
        )}

        {/* Results Section */}
        {analysis && !loading && (
          <div className="animate-fade-in-up">
            <div className="flex items-start justify-between mb-6">
              <div>
                 <h3 className="text-2xl font-bold text-gray-800">{analysis.brandName}</h3>
                 <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 mt-2">
                   {analysis.nutritionalCompleteness}
                 </span>
              </div>
              <div className={`flex flex-col items-center justify-center w-20 h-20 rounded-full border-4 ${getRatingColor(analysis.rating)}`}>
                 <span className="text-2xl font-bold">{analysis.rating}</span>
                 <span className="text-[10px] font-medium uppercase">Score</span>
              </div>
            </div>

            {/* Reasoning */}
            <div className="mb-6 bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                <h4 className="font-bold text-yellow-800 text-sm mb-1">🧐 How we rated this</h4>
                <p className="text-yellow-900 text-sm italic">{analysis.ratingExplanation}</p>
            </div>

            <div className="mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
               <h4 className="font-semibold text-gray-700 mb-2">Verdict</h4>
               <p className="text-gray-600 italic">"{analysis.verdict}"</p>
            </div>

            {/* Pros & Cons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
               <div className="space-y-2">
                  <h4 className="font-semibold text-green-700 flex items-center"><span className="mr-1">👍</span> Pros</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {analysis.pros?.map((p, i) => <li key={i}>• {p}</li>) || <li className="italic text-gray-400">None listed</li>}
                  </ul>
               </div>
               <div className="space-y-2">
                  <h4 className="font-semibold text-red-700 flex items-center"><span className="mr-1">👎</span> Cons</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {analysis.cons?.map((c, i) => <li key={i}>• {c}</li>) || <li className="italic text-gray-400">None listed</li>}
                  </ul>
               </div>
            </div>

            {/* Detailed Ingredient Breakdown */}
            <div className="mb-6">
               <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                 <span className="mr-2">🍲</span> Ingredient Breakdown
               </h4>
               
               {analysis.ingredientBreakdown && analysis.ingredientBreakdown.length > 0 ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {analysis.ingredientBreakdown.map((category, idx) => (
                      <div key={idx} className={`p-4 rounded-xl border ${getCategoryStyles(category.category)}`}>
                        <h5 className="font-bold text-sm mb-2 opacity-90">{category.category}</h5>
                        <div className="flex flex-wrap gap-2">
                          {category.items?.map((item, i) => (
                            <span key={i} className="text-xs bg-white/60 px-2 py-1 rounded-md font-medium">
                              {item}
                            </span>
                          )) || <span className="text-xs opacity-50">None</span>}
                        </div>
                      </div>
                    ))}
                 </div>
               ) : (
                 // Fallback to simple list if breakdown isn't available
                 <div className="flex flex-wrap gap-2">
                   {analysis.keyIngredients?.map((ing, i) => (
                     <span key={i} className="px-3 py-1 bg-white border border-gray-200 rounded-full text-sm text-gray-600 shadow-sm">
                       {ing}
                     </span>
                   ))}
                 </div>
               )}
            </div>
            
            {/* Feedback Widget */}
            <FeedbackWidget 
              context="FoodAnalyzer" 
              relatedData={analysis.brandName} 
              username={username}
              petProfile={petProfile} 
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodAnalyzer;
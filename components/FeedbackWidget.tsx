import React, { useState } from 'react';
import { saveFeedback } from '../services/storageService';
import { PetProfile } from '../types';

interface Props {
  context: 'Nutrition' | 'FoodAnalyzer' | 'Chat';
  relatedData?: string;
  username: string;
  petProfile?: PetProfile;
}

const FeedbackWidget: React.FC<Props> = ({ context, relatedData, username, petProfile }) => {
  const [rating, setRating] = useState<'up' | 'down' | null>(null);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!rating) return;
    
    saveFeedback({
      username,
      context,
      rating,
      comment,
      relatedData,
    }, petProfile);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-center animate-fade-in">
        <p className="text-teal-600 font-medium">Thank you for your feedback! 🐾</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm mt-6">
      <h4 className="text-sm font-bold text-gray-700 mb-3">Was this helpful?</h4>
      
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex gap-3">
          <button
            onClick={() => setRating('up')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg border flex items-center justify-center gap-2 transition-all ${
              rating === 'up' 
                ? 'bg-teal-50 border-teal-500 text-teal-700 ring-1 ring-teal-500' 
                : 'border-gray-200 hover:border-teal-300 hover:bg-teal-50 text-gray-600'
            }`}
          >
            <span>👍</span> Helpful
          </button>
          
          <button
            onClick={() => setRating('down')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg border flex items-center justify-center gap-2 transition-all ${
              rating === 'down' 
                ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500' 
                : 'border-gray-200 hover:border-red-300 hover:bg-red-50 text-gray-600'
            }`}
          >
            <span>👎</span> Not really
          </button>
        </div>

        {rating && (
          <div className="flex-1 animate-fade-in flex gap-2">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Any additional comments? (Optional)"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none bg-white text-gray-900"
            />
            <button
              onClick={handleSubmit}
              className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition"
            >
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackWidget;
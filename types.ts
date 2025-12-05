export enum PetSpecies {
  DOG = 'Dog',
  CAT = 'Cat',
}

export enum ActivityLevel {
  LOW = 'Low (Couch Potato)',
  MODERATE = 'Moderate (Daily Walks/Play)',
  HIGH = 'High (Working/Agility)',
}

export enum Environment {
  INDOOR = 'Indoor',
  OUTDOOR = 'Outdoor',
  BOTH = 'Mixed (Indoor & Outdoor)'
}

export interface PetProfile {
  name: string;
  species: PetSpecies;
  breed: string;
  ageYears: number;
  weightKg: number;
  environment: Environment;
  activityLevel: ActivityLevel;
  isNeutered: boolean;
}

export interface NutritionPlan {
  dailyCalories: number;
  waterIntakeMl: number;
  wetFoodGrams: number;
  dryFoodGrams: number;
  frequency: number;
  tips: string[];
  planExplanation: string; // Explains the reasoning behind the calculation
}

export interface IngredientCategory {
  category: string;
  items: string[];
}

export interface FoodAnalysis {
  brandName: string;
  rating: number; // 1-10
  nutritionalCompleteness: string;
  pros: string[];
  cons: string[];
  keyIngredients: string[];
  ingredientBreakdown: IngredientCategory[];
  verdict: string;
  ratingExplanation: string; // Explains how the score was derived
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

// Auth & Feedback Types
export interface User {
  username: string;
  isLoggedIn: boolean;
  loginTime?: string;
}

export interface FeedbackItem {
  id: string;
  username: string;
  timestamp: string;
  context: 'Nutrition' | 'FoodAnalyzer' | 'Chat';
  rating: 'up' | 'down';
  comment: string;
  relatedData?: string; 
  // Pet Profile Snapshot
  petSpecies?: string;
  petBreed?: string;
  petAge?: number;
  petWeight?: number;
  petActivity?: string;
}

export interface LoginLog {
  username: string;
  timestamp: string;
  // Pet Profile Snapshot
  petSpecies?: string;
  petBreed?: string;
  petAge?: number;
  petWeight?: number;
  petActivity?: string;
}
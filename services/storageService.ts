import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { FeedbackItem, LoginLog, PetProfile, FoodAnalysis } from '../types';

// --- CONFIGURATION ---
// Keys are hardcoded directly here as requested.
const SUPABASE_URL = "https://pyrpzlppjmejlohiqoyc.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB5cnB6bHBwam1lamxvaGlxb3ljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ5MjM1NzcsImV4cCI6MjA4MDQ5OTU3N30.wREHqbUvRhBZoeN4IxPMZVc27FfYeFQNMysKQ7icy0I";

const FEEDBACK_LOCAL_KEY = 'pawrently_feedback_logs';
const LOGIN_LOCAL_KEY = 'pawrently_login_logs';

let supabase: SupabaseClient | null = null;

try {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  console.log('✅ Connected to Supabase Database');
} catch (err) {
  console.error('❌ Failed to initialize Supabase:', err);
}

// --- LOGIN LOGGING ---

export const logLogin = async (username: string, profile?: PetProfile) => {
  const timestamp = new Date().toISOString();

  // 1. Try Supabase
  if (supabase) {
    try {
      const payload: any = { username, created_at: timestamp };
      
      // Map profile to DB columns if exists (even partially)
      if (profile) {
          if (profile.name) payload.pet_name = profile.name;
          if (profile.species) payload.pet_species = profile.species;
          if (profile.breed) payload.pet_breed = profile.breed;
          if (profile.ageYears !== undefined) payload.pet_age = profile.ageYears;
          if (profile.weightKg !== undefined) payload.pet_weight = profile.weightKg;
          if (profile.activityLevel) payload.pet_activity = profile.activityLevel;
          if (profile.environment) payload.pet_environment = profile.environment;
      }

      const { error } = await supabase.from('logins').insert([payload]);
      
      if (error) {
        console.error('Supabase Login Error:', error.message);
      } else {
        console.log('Saved login to Supabase');
      }
    } catch (e) {
      console.error('Failed to log login to Supabase', e);
    }
  }

  // 2. Always save to LocalStorage as backup/immediacy
  const newLog: LoginLog = { 
      username, 
      timestamp,
      petSpecies: profile?.species,
      petBreed: profile?.breed,
      petAge: profile?.ageYears,
      petWeight: profile?.weightKg,
      petActivity: profile?.activityLevel
  };

  const existingLogs: LoginLog[] = JSON.parse(localStorage.getItem(LOGIN_LOCAL_KEY) || '[]');
  existingLogs.push(newLog);
  localStorage.setItem(LOGIN_LOCAL_KEY, JSON.stringify(existingLogs));
};

export const getLoginLogs = async (): Promise<LoginLog[]> => {
  // 1. Try Fetching from Supabase
  if (supabase) {
    const { data, error } = await supabase
      .from('logins')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((item: any) => ({
        username: item.username,
        timestamp: item.created_at,
        petSpecies: item.pet_species,
        petBreed: item.pet_breed,
        petAge: item.pet_age,
        petWeight: item.pet_weight,
        petActivity: item.pet_activity
      }));
    } else if (error) {
        console.error("Error fetching logins:", error);
    }
  }

  // 2. Fallback to LocalStorage
  return JSON.parse(localStorage.getItem(LOGIN_LOCAL_KEY) || '[]');
};

// --- FEEDBACK LOGGING ---

export const saveFeedback = async (
    feedback: Omit<FeedbackItem, 'id' | 'timestamp'>, 
    profile?: PetProfile
) => {
  const timestamp = new Date().toISOString();

  // 1. Try Supabase
  if (supabase) {
    try {
      const payload: any = {
          username: feedback.username,
          context: feedback.context,
          rating: feedback.rating,
          comment: feedback.comment,
          related_data: feedback.relatedData,
          created_at: timestamp
      };

      if (profile) {
          if (profile.species) payload.pet_species = profile.species;
          if (profile.breed) payload.pet_breed = profile.breed;
          if (profile.ageYears !== undefined) payload.pet_age = profile.ageYears;
          if (profile.weightKg !== undefined) payload.pet_weight = profile.weightKg;
          if (profile.activityLevel) payload.pet_activity = profile.activityLevel;
      }

      const { error } = await supabase.from('feedback').insert([payload]);
      if (error) {
        console.error('Supabase Feedback Error:', error.message);
      } else {
         console.log('Saved feedback to Supabase');
      }
    } catch (e) {
      console.error('Failed to save feedback to Supabase', e);
    }
  }

  // 2. LocalStorage Backup
  const newFeedback: FeedbackItem = {
    ...feedback,
    id: Date.now().toString(),
    timestamp: timestamp,
    petSpecies: profile?.species,
    petBreed: profile?.breed,
    petAge: profile?.ageYears,
    petWeight: profile?.weightKg,
    petActivity: profile?.activityLevel
  };
  const existingFeedback: FeedbackItem[] = JSON.parse(localStorage.getItem(FEEDBACK_LOCAL_KEY) || '[]');
  existingFeedback.push(newFeedback);
  localStorage.setItem(FEEDBACK_LOCAL_KEY, JSON.stringify(existingFeedback));
};

export const getFeedbackLogs = async (): Promise<FeedbackItem[]> => {
  // 1. Try Fetching from Supabase
  if (supabase) {
    const { data, error } = await supabase
      .from('feedback')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((item: any) => ({
        id: item.id.toString(),
        username: item.username,
        timestamp: item.created_at,
        context: item.context,
        rating: item.rating,
        comment: item.comment,
        relatedData: item.related_data,
        petSpecies: item.pet_species,
        petBreed: item.pet_breed,
        petAge: item.pet_age,
        petWeight: item.pet_weight,
        petActivity: item.pet_activity
      }));
    } else if (error) {
        console.error("Error fetching feedback:", error);
    }
  }

  // 2. Fallback to LocalStorage
  return JSON.parse(localStorage.getItem(FEEDBACK_LOCAL_KEY) || '[]');
};

// --- FOOD SCAN LOGGING ---

export const saveFoodScan = async (
  username: string,
  brandName: string,
  analysis: FoodAnalysis,
  imageBase64?: string,
  profile?: PetProfile
) => {
  if (!supabase) return;

  try {
    const payload: any = {
      username,
      brand_name: brandName,
      ai_response: analysis, // Store full JSON object
      image_base64: imageBase64 || null,
    };

    if (profile) {
      if (profile.species) payload.pet_species = profile.species;
      if (profile.breed) payload.pet_breed = profile.breed;
      if (profile.ageYears !== undefined) payload.pet_age = profile.ageYears;
      if (profile.weightKg !== undefined) payload.pet_weight = profile.weightKg;
    }

    const { error } = await supabase.from('food_scans').insert([payload]);
    
    if (error) {
      console.error('Supabase Food Scan Error:', error.message);
    } else {
      console.log('Saved food scan to Supabase');
    }
  } catch (e) {
    console.error('Failed to save food scan', e);
  }
};

export const getFoodScans = async () => {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('food_scans')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching food scans:", error);
    return [];
  }
  return data;
};
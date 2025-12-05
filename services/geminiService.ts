import { GoogleGenAI, Type } from "@google/genai";
import { PetProfile, NutritionPlan, FoodAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

// Helper to clean JSON string if model adds markdown formatting
const cleanJson = (text: string) => {
  if (!text) return "{}";
  let clean = text.trim();
  if (clean.startsWith('```json')) {
    clean = clean.replace(/^```json/, '').replace(/```$/, '');
  } else if (clean.startsWith('```')) {
    clean = clean.replace(/^```/, '').replace(/```$/, '');
  }
  return clean;
};

export const generateNutritionPlan = async (profile: PetProfile): Promise<NutritionPlan> => {
  const prompt = `
    Generate a daily nutrition plan for a ${profile.species} named ${profile.name}.
    Details:
    - Breed: ${profile.breed || 'Unknown/Mixed'}
    - Weight: ${profile.weightKg} kg
    - Age: ${profile.ageYears} years
    - Environment: ${profile.environment}
    - Activity: ${profile.activityLevel}
    - Neutered: ${profile.isNeutered}

    Return a JSON object with:
    - dailyCalories: Total kcal/day
    - waterIntakeMl: Recommended water in ml
    - wetFoodGrams: Recommended amount of wet food (assuming standard commercial wet food)
    - dryFoodGrams: Recommended amount of dry food (assuming standard commercial kibble) to complement the wet food
    - frequency: Meals per day
    - tips: A list of 3 specific nutritional tips for this specific pet profile.
    - planExplanation: A paragraph explaining exactly WHY these calories and ratios were chosen. Mention how the breed, environment (indoor/outdoor), and activity level influenced the calculation.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dailyCalories: { type: Type.NUMBER },
            waterIntakeMl: { type: Type.NUMBER },
            wetFoodGrams: { type: Type.NUMBER },
            dryFoodGrams: { type: Type.NUMBER },
            frequency: { type: Type.NUMBER },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            planExplanation: { type: Type.STRING },
          },
          required: ["dailyCalories", "waterIntakeMl", "wetFoodGrams", "dryFoodGrams", "frequency", "tips", "planExplanation"],
        },
      },
    });

    const jsonText = cleanJson(response.text || "");
    const result = JSON.parse(jsonText);

    // Safety: Ensure array exists
    if (!result.tips || !Array.isArray(result.tips)) {
      result.tips = ["Maintain a balanced diet.", "Ensure fresh water is available.", "Monitor weight regularly."];
    }
    if (!result.tips) result.tips = [];

    return result;
  } catch (error) {
    console.error("Error generating nutrition plan:", error);
    throw error;
  }
};

export const analyzeFood = async (brandName: string, imageBase64?: string): Promise<FoodAnalysis> => {
  let promptText = `Analyze the pet food brand "${brandName || 'Unknown'}" based on general knowledge.`;
  
  if (imageBase64) {
    promptText += " Also analyze the provided image of the food label/packaging to extract key nutritional info.";
  }

  promptText += `
    Provide a detailed nutritional analysis.
    Return JSON with:
    - brandName: The confirmed brand name
    - rating: A score from 1-10 on quality
    - nutritionalCompleteness: A short string describing if it's "Complete & Balanced", "Complementary", etc.
    - pros: List of 3 good things (ingredients/sourcing)
    - cons: List of 3 potential downsides (fillers/allergens)
    - keyIngredients: List of top 5 primary ingredients
    - ingredientBreakdown: A list of categories (e.g., 'Proteins', 'Fats', 'Carbs/Grains', 'Additives/Vitamins') and the specific ingredients that fall into them.
    - verdict: A 2-sentence summary for a pet parent.
    - ratingExplanation: A paragraph explaining the logic behind the 1-10 rating. What ingredients or factors increased the score? What lowered it? Be transparent about the criteria (e.g., protein source, fillers, recall history).
  `;

  const parts: any[] = [{ text: promptText }];
  
  if (imageBase64) {
    const match = imageBase64.match(/^data:(image\/[a-zA-Z]+);base64,(.+)$/);
    let mimeType = 'image/jpeg';
    let data = imageBase64;

    if (match) {
        mimeType = match[1];
        data = match[2];
    }

    parts.push({
      inlineData: {
        mimeType: mimeType,
        data: data,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            brandName: { type: Type.STRING },
            rating: { type: Type.NUMBER },
            nutritionalCompleteness: { type: Type.STRING },
            pros: { type: Type.ARRAY, items: { type: Type.STRING } },
            cons: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            ingredientBreakdown: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            },
            verdict: { type: Type.STRING },
            ratingExplanation: { type: Type.STRING },
          },
        },
      },
    });

    const jsonText = cleanJson(response.text || "");
    const result = JSON.parse(jsonText);
    
    if (!result.brandName && brandName) {
        result.brandName = brandName;
    }

    // Safety: Ensure arrays exist to prevent map errors
    if (!result.pros || !Array.isArray(result.pros)) result.pros = [];
    if (!result.cons || !Array.isArray(result.cons)) result.cons = [];
    if (!result.keyIngredients || !Array.isArray(result.keyIngredients)) result.keyIngredients = [];
    if (!result.ingredientBreakdown || !Array.isArray(result.ingredientBreakdown)) result.ingredientBreakdown = [];
    
    // Additional safety for nested arrays in breakdown
    result.ingredientBreakdown.forEach((cat: any) => {
        if (!cat.items || !Array.isArray(cat.items)) cat.items = [];
    });

    return result;

  } catch (error) {
    console.error("Error analyzing food:", error);
    throw new Error("Failed to analyze food data.");
  }
};

export const chatWithVetAI = async (message: string, context?: string): Promise<string> => {
  const prompt = `
    You are a helpful, empathetic veterinary AI assistant for a pet parent.
    ${context ? `Context about the pet: ${context}` : ''}
    
    User Question: "${message}"
    
    Answer clearly, concisely (under 100 words), and always add a disclaimer that you are an AI and they should consult a real vet for medical emergencies.
  `;

  try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
      });

      return response.text || "I'm having trouble thinking right now. Please try again.";
  } catch (error) {
      console.error("Error in chat:", error);
      return "I'm having trouble connecting to my brain. Please check your connection and try again.";
  }
};
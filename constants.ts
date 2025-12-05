import { PetSpecies, ActivityLevel, Environment } from './types';

export const DEFAULT_PET_PROFILE = {
  name: '',
  species: PetSpecies.DOG,
  breed: '',
  ageYears: 2,
  weightKg: 10,
  environment: Environment.INDOOR,
  activityLevel: ActivityLevel.MODERATE,
  isNeutered: true,
};

export const MOCK_LOADING_MESSAGES = [
  "Consulting the digital vet...",
  "Analyzing kibble crunchiness...",
  "Measuring water bowls...",
  "Calculating zoomie energy requirements...",
  "Reading ingredient labels...",
];
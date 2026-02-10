export interface User {
  id: string;
  name: string;
  email: string;
  dob: string;
  gender: string;
  password?: string; // In a real app, never store plain text
  profilePic?: string; // Base64 or URL
  analysis?: UserAnalysis;
}

export interface UserAnalysis {
  faceShape: string;
  skinTone: string;
  hairColor: string;
  bodyType: string;
  eyeColor: string;
  bestColors: string[];
  budget?: string; // Added budget preference
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 string for display
  timestamp: number;
}

export enum AppState {
  LANDING = 'LANDING',
  AUTH = 'AUTH',
  ONBOARDING = 'ONBOARDING',
  CHAT = 'CHAT',
}

export enum AuthMode {
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
}
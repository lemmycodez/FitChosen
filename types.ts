
export interface Workout {
  id: string;
  userId: string;
  date: number;
  name: string;
  type: 'weightlifting' | 'calisthenics' | 'hybrid';
  exercises: Exercise[];
  notes?: string;
}

export interface Exercise {
  id: string;
  name: string;
  sets: Set[];
  progressionLevel?: number; // For calisthenics
}

export interface Set {
  reps: number;
  weight: number;
  rpe: number; // 1-10
}

export interface WellbeingEntry {
  id: string;
  userId: string;
  date: number;
  sleep: number; // hours
  energy: number; // 1-5
  stress: number; // 1-5
  motivation: number; // 1-5
  weight?: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  goal: 'strength' | 'calisthenics' | 'wellbeing' | 'hybrid';
}

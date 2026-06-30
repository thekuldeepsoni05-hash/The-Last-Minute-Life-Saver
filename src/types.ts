export interface SurvivalStep {
  timeframe: string;
  title: string;
  description: string;
  survivalHack: string;
  estimatedDurationMinutes: number;
  completed?: boolean;
}

export interface RecommendedPomodoro {
  workDurationMinutes: number;
  breakDurationMinutes: number;
  cycleDescription: string;
}

export interface SurvivalBlueprint {
  empatheticReassurance: string;
  vitalGoal: string;
  thingsToIgnore: string[];
  survivalSteps: SurvivalStep[];
  focusHacks: string[];
  recommendedPomodoro: RecommendedPomodoro;
}

export interface PrioritizedTask {
  id: string;
  originalTitle: string;
  cleanTitle: string;
  category: string;
  urgencyScore: number;
  impact: string;
  timeNeededMinutes: number;
  actionSteps: string[];
  reasoning: string;
  completed: boolean;
  dueDate?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface CrisisTemplate {
  id: string;
  title: string;
  emoji: string;
  tagline: string;
  defaultTimeHours: number;
  panicLevel: "Critical" | "High" | "Medium";
  promptTemplate: string;
  context: "student" | "professional" | "entrepreneur" | "general";
}

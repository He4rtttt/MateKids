export interface Avatar {
  id: string;
  name: string;
  image: string;
  personality: AvatarPersonality;
}

export interface AvatarPersonality {
  encouragementMessages: string[];
  celebrationMessages: string[];
  helpMessages: string[];
  thinkingMessages: string[];
}

export interface UserProgress {
  id: string;
  selectedAvatar: Avatar | null;
  completedEquations: string[];
  currentLevel: number;
  totalScore: number;
  achievements: Achievement[];
  lastPlayedDate: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedDate: Date;
}

export interface VocabularyItem {
  id: string;
  word: string;         // e.g., "அம்மா"
  english: string;      // e.g., "Mother"
  transliteration: string; // e.g., "Amma"
  categoryId: string;
  emoji: string;
  exampleTamil?: string;
  exampleEnglish?: string;
}

export interface Category {
  id: string;
  nameTamil: string;    // e.g., "குடும்பம்"
  nameEnglish: string;  // e.g., "Family"
  icon: string;         // Emoji or icon representation
  color: string;        // Tailwind color class
  accentColor: string;  // Tailwind primary hue
  bgGradient: string;   // Gradient background classes
}

export interface Sticker {
  id: string;
  emoji: string;
  name: string;
  requiredXp: number;
}

export interface PlacedSticker {
  id: string;
  stickerId: string;
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
  scale: number;
}

export interface UserProfile {
  name: string;
  xp: number;
  streak: number;
  lastPlayed: string; // YYYY-MM-DD
  completedCategories: string[]; // List of completed category IDs
  unlockedBadges: string[]; // List of Badge IDs
  placedStickers: PlacedSticker[];
  footballGamesPlayed?: number; // Counter for played football games
  viewedWordIds?: string[]; // List of viewed word IDs (flashcard reading progress)
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAtXp: number;
}

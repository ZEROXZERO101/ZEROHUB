export interface Game {
  id: string;
  title: string;
  description: string;
  genre: string;
  platforms: string[];
  rating: number; // out of 10 or 100
  releaseYear: string;
  developer: string;
  keyFeatures: string[];
  bannerColor?: string; // CSS class for beautiful backdrops (e.g. from-violet-600 to-indigo-800)
  whyItFits?: string; // populated dynamically by Gemini
  matchScore?: number; // populated dynamically by Gemini
  
  // NEW VIBE & INFO ENHANCEMENTS:
  isPaid?: boolean;
  price?: string; // For displayed price (e.g. "$59.99" or "Free to Play")
  officialSite?: string; // Link to download/purchase from developer
  screenshotUrl?: string; // Game image/screenshot
  screenshots?: string[]; // Extra screenshots gallery
  trailerUrl?: string; // Specific promo/trailer video (or fallback search)
  discountDeals?: {
    storeName: string;
    originalPrice: string;
    dealPrice: string;
    discountPercent: string;
    savings: string;
    purchaseUrl: string;
    isOfficial?: boolean;
  }[];
}

export interface ChatMessage {
  id: string;
  nickname: string;
  message: string;
  timestamp: string; // ISO string or simple time e.g., "10:15 PM"
  avatarColor: string; // Tailwind color class e.g., "bg-rose-500"
  favoriteGame?: string;
  role?: 'User' | 'Staff' | 'Pro Gamer';
}

export interface UserProfile {
  nickname: string;
  avatarColor: string;
  favoriteGenre: string;
  favoritePlatform: string;
  playStyle: 'Casual' | 'Hardcore' | 'Competitive' | 'Relaxed';
  currentArchetype?: string;
  avatarUrl?: string; // Optional user-chosen profile avatar image URL
  description?: string; // Custom biography/description
  achievements?: string; // Real gamer accomplishments/description text
  hideSparky?: boolean; // Option to remove the cursor bot pet companion from screen
}

export interface QuizQuestion {
  id: number;
  text: string;
  options: {
    text: string;
    archetype: 'Explorer' | 'Achiever' | 'Socializer' | 'Tactician';
    description: string;
  }[];
}

export interface AISuggestionRequest {
  profile: UserProfile;
  quizResults?: Record<number, number>; // questionId -> optionIndex
  userRequirements: string; // custom instructions from text area e.g. "Space base building"
}

export interface AISuggestionResponse {
  archetypeTitle: string;
  archetypeDescription: string;
  suggestions: Game[];
  overallAdvice: string;
}

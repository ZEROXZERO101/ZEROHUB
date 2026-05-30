import React, { useState, useEffect, useRef } from 'react';
import { 
  Gamepad2, 
  Search, 
  Brain, 
  MessageSquare, 
  Trophy, 
  Sparkles, 
  Send, 
  RefreshCw, 
  User, 
  Check, 
  Star, 
  Users, 
  Cpu, 
  Layers, 
  Compass, 
  CornerDownRight, 
  ShieldAlert, 
  Zap, 
  ChevronRight,
  TrendingUp,
  Flame,
  Wrench,
  HelpCircle,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Game, ChatMessage, UserProfile } from './types';
import { QUIZ_QUESTIONS, PRELOADED_GAMES } from './data/preloadedGames';
import { playSound } from './utils/audio';
import { CursorBot } from './components/CursorBot';
import { ActiveTrendsChart } from './components/ActiveTrendsChart';
import { MusicVibePlayer } from './components/MusicVibePlayer';
import { UpcomingReleasesSimulator } from './components/UpcomingReleasesSimulator';
import { globalVibeMusic, MusicVibe } from './utils/vibeMusic';
import { CommunityHandles } from './components/CommunityHandles';
import { GamerIdentityPortal } from './components/GamerIdentityPortal';
import { LiveSquadFinder } from './components/LiveSquadFinder';


const LANGUAGES = [
  { code: 'en', name: 'English (US)' },
  { code: 'hi', name: 'Hindi (हिंदी)' },
  { code: 'es', name: 'Spanish (Español)' },
  { code: 'fr', name: 'French (Français)' },
  { code: 'de', name: 'German (Deutsch)' },
  { code: 'ja', name: 'Japanese (日本語)' },
  { code: 'zh', name: 'Chinese (简体中文)' },
  { code: 'ru', name: 'Russian (Русский)' },
  { code: 'ar', name: 'Arabic (العربية)' },
  { code: 'pt', name: 'Portuguese (Português)' },
  { code: 'ko', name: 'Korean (한국어)' }
];

// Today's Real-time Trending Gaming Updates & News Coverage Data
const TRENDING_NEWS_STORIES = [
  {
    id: 'news-1',
    category: 'BREAKING',
    title: 'GTA VI Cinematic Trailer 3 Confirms Late 2026 Production & Next-Gen Physics Engines',
    summary: 'Internal developer logs state Rockstar has completed its custom physics simulations for volumetric hurricanes and realistic street level flooding.',
    imageUrl: 'https://gmedia.playstation.com/is/image/SIEPDC/gta-6-artwork-01-en-06dec23?$facebook$',
    date: 'TODAY',
    views: '245K ACTIVE',
    details: 'Rockstar Games leaked reports indicate their customized visual simulation framework is now fully compiled. High-priority developments include real-time vehicle compression meshes, interactive tidal levels, and native 120FPS rendering optimizations on high-end platform units. Fans speculate dynamic weather conditions will act as core mission catalysts.'
  },
  {
    id: 'news-2',
    category: 'UPDATE',
    title: 'Hades II Surprise Deploys the "Chthonic Trials" Expansion Package adding Dark Arsenal',
    summary: 'Supergiant Games releases an unannounced dark armory system introducing dual-scythe maneuvers, extra shadow-bound arenas, and alternative skins.',
    imageUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1145350/header.jpg',
    date: 'TODAY',
    views: '118K ACTIVE',
    details: 'A fresh, highly requested combat update is now live on Steam and official launchers. This patch introduces: (1) The dual physical Night Cleavers, carrying wide swing ranges and critical triggers. (2) Three advanced dark trial instances featuring deep density challenges. (3) Customized UI layout updates for speedrun and telemetry trackers.'
  },
  {
    id: 'news-3',
    category: 'COMMUNITY',
    title: 'Hollow Knight: Silksong Appears On South Korean Certification Boards with late 2026 launch',
    summary: 'The elusive Metroidvania sequel enters verified age rating pipelines, signaling Team Cherry is nearing final physical gold master compilation.',
    imageUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1030300/header.jpg',
    date: 'TODAY',
    views: '350K ACTIVE',
    details: 'Multiple public regional agency logs have registered verified age ratings for Hollow Knight Silksong. This indicates core content is completely locked down and is currently in localization testing. Team Cherry is reportedly optimizing silk-thread physics and high-action platform response latency.'
  },
  {
    id: 'news-4',
    category: 'ESPORTS',
    title: 'Apex Legends Global Arena Dispatches a $3.5M Tournament Core to London High Stations',
    summary: 'Respawn division announces strategic map updates, dynamic spectator channels, and higher placement bounty caps for the upcoming season match.',
    imageUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1172470/ss_e1d9ea49d79383626eebacfc4bd5a5bf06c551af.1920x1080.jpg',
    date: 'TODAY',
    views: '92K ACTIVE',
    details: 'ALGS has officially scheduled the next major stadium clash. Specators can now toggle between active competitor point-of-view cameras dynamically. Major weapon and tactical cooldown rates have been refined to support fast-paced physical combat maneuvers.'
  }
];

export default function App() {
  // Current tab state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'search' | 'ai-suggest' | 'chat' | 'settings'>('dashboard');

  const changeTab = (tab: 'dashboard' | 'search' | 'ai-suggest' | 'chat' | 'settings') => {
    setActiveTab(tab);
    playSound('swipe');
  };

  // User profile state stored in LocalStorage for amazing persistent feel
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('gamer_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    // Random default profile
    const randomNum = Math.floor(100 + Math.random() * 900);
    return {
      nickname: `Gamer_${randomNum}`,
      avatarColor: 'bg-violet-600',
      favoriteGenre: 'Action RPG',
      favoritePlatform: 'PC',
      playStyle: 'Casual',
      currentArchetype: 'Pending Matchmaker'
    };
  });

  // Save profile helper
  const updateProfile = (newProfile: Partial<UserProfile>) => {
    setProfile(prev => {
      const updated = { ...prev, ...newProfile };
      localStorage.setItem('gamer_profile', JSON.stringify(updated));
      return updated;
    });
  };

  // Search Engine states
  const [searchQuery, setSearchQuery] = useState('');

  // Games state (dynamically updated when simulating or searching)
  const [allGames, setAllGames] = useState<Game[]>(() => {
    const cached = localStorage.getItem('zerohub_all_games');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {}
    }
    return PRELOADED_GAMES;
  });

  const [popularGames, setPopularGames] = useState<Game[]>(() => {
    const cached = localStorage.getItem('zerohub_popular_games');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {}
    }
    return PRELOADED_GAMES.slice(0, 3);
  });

  const [currentVibe, setCurrentVibe] = useState<MusicVibe>('chill-lofi');

  const handleReleaseGame = (newGame: Game) => {
    setAllGames(prev => {
      const updated = [newGame, ...prev];
      localStorage.setItem('zerohub_all_games', JSON.stringify(updated));
      return updated;
    });
    setPopularGames(prev => {
      const updated = [newGame, ...prev.filter(g => g.title !== newGame.title)].slice(0, 3);
      localStorage.setItem('zerohub_popular_games', JSON.stringify(updated));
      return updated;
    });
  };

  const [searchResults, setSearchResults] = useState<Game[]>(allGames);
  const [searchingAI, setSearchingAI] = useState(false);
  const [aiSearchError, setAiSearchError] = useState('');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  // Live Auto-complete / Live Suggestion States
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Hook to close suggestion list when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Scorers & Sorters to rank exact query name first & popular games next
  const getAutocompleteSuggestions = (query: string): Game[] => {
    const trimmed = query.trim().toLowerCase();
    if (trimmed === '') return [];

    // Filter matching games (check title, genre, developer, platforms)
    const matches = allGames.filter(game => 
      game.title.toLowerCase().includes(trimmed) ||
      game.genre.toLowerCase().includes(trimmed) ||
      game.developer.toLowerCase().includes(trimmed) ||
      game.platforms.some(p => p.toLowerCase().includes(trimmed))
    );

    // Score and rank matches
    const scored = matches.map(game => {
      let score = 0;
      const titleLower = game.title.toLowerCase();

      // Priority 1: Exact title match gets supreme priority
      if (titleLower === trimmed) {
        score += 10000;
      }

      // Priority 2: Title starts exactly with query words
      if (titleLower.startsWith(trimmed)) {
        score += 5000;
      }

      // Priority 3: Title matches words on boundaries
      if (new RegExp(`\\b${trimmed}\\b`).test(titleLower)) {
        score += 2000;
      } else if (titleLower.includes(trimmed)) {
        score += 500;
      }

      // Priority 4: Genre match
      if (game.genre.toLowerCase() === trimmed) {
        score += 1000;
      }

      // Priority 5: Popularity / Rating contribution (E.g. ⭐ 9.8 is highly prioritized)
      score += game.rating * 15;

      return { game, score };
    });

    // Sort descending by calculated match score, and limit to 7 suggestions
    return scored
      .sort((a, b) => b.score - a.score)
      .map(item => item.game)
      .slice(0, 7);
  };

  // Saved/Liked games collection synced to LocalStorage
  const [likedGames, setLikedGames] = useState<Game[]>(() => {
    const saved = localStorage.getItem('liked_games');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn("Could not retrieve liked games", e);
      }
    }
    return [];
  });

  const toggleLikeGame = (game: Game) => {
    setLikedGames(prev => {
      const isAlreadyLiked = prev.some(g => g.id === game.id);
      let updated;
      if (isAlreadyLiked) {
        updated = prev.filter(g => g.id !== game.id);
        playSound('click');
      } else {
        updated = [...prev, game];
        playSound('success');
      }
      localStorage.setItem('liked_games', JSON.stringify(updated));
      return updated;
    });
  };

  // Saved Wishlist games collection synced to LocalStorage
  const [wishlistGames, setWishlistGames] = useState<Game[]>(() => {
    const saved = localStorage.getItem('wishlist_games');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn("Could not retrieve wishlist games", e);
      }
    }
    return [];
  });

  const toggleWishlistGame = (game: Game) => {
    setWishlistGames(prev => {
      const isWishlisted = prev.some(g => g.id === game.id);
      let updated;
      if (isWishlisted) {
        updated = prev.filter(g => g.id !== game.id);
        playSound('click');
      } else {
        updated = [...prev, game];
        playSound('success');
      }
      localStorage.setItem('wishlist_games', JSON.stringify(updated));
      return updated;
    });
  };

  // Matchmaker state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizStep, setQuizStep] = useState<number>(0); // 0 = start/profile review, 1..5 = questions, 6 = custom request, 7 = results
  const [customRequirements, setCustomRequirements] = useState('');
  const [matchmakingResult, setMatchmakingResult] = useState<any>(null);
  const [matchmakingLoading, setMatchmakingLoading] = useState(false);

  // Chatroom states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [isJoinedChat, setIsJoinedChat] = useState(() => {
    return localStorage.getItem('has_joined_lounge') === 'true';
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Advanced Channel/Rooms States
  const [rooms, setRooms] = useState<any[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string>('general');
  const [unlockedRoomIds, setUnlockedRoomIds] = useState<string[]>(['general', 'arena', 'retro']);
  
  // Custom Room creation form state
  const [showCreateRoomModal, setShowCreateRoomModal] = useState<boolean>(false);
  const [newRoomName, setNewRoomName] = useState<string>('');
  const [newRoomDesc, setNewRoomDesc] = useState<string>('');
  const [newRoomIsPrivate, setNewRoomIsPrivate] = useState<boolean>(false);
  const [newRoomPassword, setNewRoomPassword] = useState<string>('');
  const [createRoomError, setCreateRoomError] = useState<string>('');

  // Password Verification States
  const [showPasscodePromptRoom, setShowPasscodePromptRoom] = useState<any | null>(null);
  const [roomPasscodeAttempt, setRoomPasscodeAttempt] = useState<string>('');
  const [verificationError, setVerificationError] = useState<string>('');

  // Trending News & Settings feedback state
  const [selectedNews, setSelectedNews] = useState<any | null>(null);
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  // Active selected game image viewport override state
  const [activeImageOverride, setActiveImageOverride] = useState<string | null>(null);

  // Global Translator states
  const [globalLanguage, setGlobalLanguage] = useState<string>('en');
  const [translatedMessages, setTranslatedMessages] = useState<Record<string, string>>({});
  const [translatingMessageIds, setTranslatingMessageIds] = useState<Record<string, boolean>>({});
  
  // Translated Game details
  const [translatedGameId, setTranslatedGameId] = useState<string | null>(null);
  const [translatedGameData, setTranslatedGameData] = useState<{
    title: string;
    description: string;
    whyItFits?: string;
    keyFeatures: string[];
  } | null>(null);
  const [isTranslatingGame, setIsTranslatingGame] = useState<boolean>(false);

  // --- SOCIAL SYSTEMS & INSTAGRAM-LIKE MODULE STATES ---
  const [chatSidebarTab, setChatSidebarTab] = useState<'rooms' | 'allies'>('rooms');

  // List of players we follow (Nicknames)
  const [following, setFollowing] = useState<string[]>(() => {
    const saved = localStorage.getItem('zerohub_following_players');
    return saved ? JSON.parse(saved) : ['CyberSamurai', 'Sparky BOT AI'];
  });

  // List of players who follow us (Nicknames)
  const [followers, setFollowers] = useState<string[]>(() => {
    const saved = localStorage.getItem('zerohub_followers_players');
    return saved ? JSON.parse(saved) : ['ArisTactician', 'CyberSamurai'];
  });

  // Interactive profile card overlay state
  const [selectedGamerProfile, setSelectedGamerProfile] = useState<{
    nickname: string;
    avatarColor: string;
    role?: string;
    favoriteGenre?: string;
    playStyle?: string;
    desc?: string;
    achievements?: string;
    followersCount?: number;
    followingCount?: number;
    isSimulated?: boolean;
  } | null>(null);

  // Profile shared with us via link
  const [sharedProfile, setSharedProfile] = useState<{
    nickname: string;
    avatarColor: string;
    favoritePlatform: string;
    playStyle: string;
    currentArchetype: string;
    description: string;
    achievements: string;
  } | null>(null);

  // Copy Profile Share message notification
  const [showShareToast, setShowShareToast] = useState(false);

  // --- ABUSIVE MODERATION & HARD SUSPENSION STATE ---
  const [violationCount, setViolationCount] = useState<number>(() => {
    const saved = localStorage.getItem('zerohub_violations_count');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [showViolationWarning, setShowViolationWarning] = useState(false);
  const [lastViolationTrigger, setLastViolationTrigger] = useState('');
  const [isPermanentlyBanned, setIsPermanentlyBanned] = useState(false);
  const [guestIp] = useState<string>(() => {
    let saved = localStorage.getItem('zerohub_guest_ip_address');
    if (!saved) {
      saved = `172.56.208.${Math.floor(10 + Math.random() * 240)}`;
      localStorage.setItem('zerohub_guest_ip_address', saved);
    }
    return saved;
  });

  // Keep followers/following in sync with localStorage
  useEffect(() => {
    localStorage.setItem('zerohub_following_players', JSON.stringify(following));
  }, [following]);

  useEffect(() => {
    localStorage.setItem('zerohub_followers_players', JSON.stringify(followers));
  }, [followers]);

  // Global Keydown shortcuts 'G' (dashboard), 'S' (search), 'C' (chat)
  useEffect(() => {
    const handleKeydownShortcuts = (e: KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement;
      if (activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.isContentEditable ||
        activeEl.closest('.form-input')
      )) {
        return;
      }
      
      const key = e.key.toLowerCase();
      if (key === 'g') {
        e.preventDefault();
        changeTab('dashboard');
        playSound('click');
      } else if (key === 's') {
        e.preventDefault();
        changeTab('search');
        playSound('click');
      } else if (key === 'c') {
        e.preventDefault();
        changeTab('chat');
        playSound('click');
      }
    };

    document.addEventListener('keydown', handleKeydownShortcuts);
    return () => document.removeEventListener('keydown', handleKeydownShortcuts);
  }, []);

  // Parse Share Link URL parameters on startup
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareGamer = params.get('shareGamer');
    if (shareGamer) {
      setSharedProfile({
        nickname: shareGamer,
        avatarColor: params.get('shareColor') || 'bg-cyan-600',
        favoritePlatform: params.get('sharePlatform') || 'PC',
        playStyle: params.get('sharePlayStyle') || 'Casual',
        currentArchetype: params.get('shareArchetype') || 'Pending Matchmaker',
        description: params.get('shareDesc') || 'A cool gamer shared their profile with you!',
        achievements: params.get('shareAchievements') || 'ZeroHub Pioneer'
      });
      changeTab('dashboard');
      setTimeout(() => {
        playSound('quest');
      }, 500);
    }
  }, []);

  // Check server ban list on startup and state changes
  useEffect(() => {
    const checkBanStatus = async () => {
      const loggedIn = localStorage.getItem('gamer_auth_logged_in') === 'true';
      const email = loggedIn ? localStorage.getItem('gamer_auth_email') : '';
      const emailParam = email ? encodeURIComponent(email) : '';
      const ipParam = encodeURIComponent(guestIp);
      
      try {
        const resp = await fetch(`/api/auth/ban-status?email=${emailParam}&ip=${ipParam}`);
        if (resp.ok) {
          const data = await resp.json();
          if (data.banned) {
            setIsPermanentlyBanned(true);
          }
        }
      } catch (err) {
        console.warn("Moderation check failed", err);
      }
    };
    checkBanStatus();
  }, [guestIp]);

  const triggerShareToast = () => {
    setShowShareToast(true);
    playSound('success');
    setTimeout(() => {
      setShowShareToast(false);
    }, 3000);
  };

  // Reset active image or translations whenever active game changes
  useEffect(() => {
    setActiveImageOverride(null);
    setTranslatedGameId(null);
    setTranslatedGameData(null);
  }, [selectedGame]);

  const translateText = async (text: string, targetLang: string): Promise<string> => {
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, targetLanguage: targetLang }),
      });
      if (!response.ok) throw new Error('Translation failed');
      const data = await response.json();
      return data.translatedText || text;
    } catch (e) {
      console.error("Translation error", e);
      return text;
    }
  };

  const handleTranslateGame = async (game: Game) => {
    if (!game) return;
    setIsTranslatingGame(true);
    try {
      const targetLangName = LANGUAGES.find(l => l.code === globalLanguage)?.name || globalLanguage;
      
      const [titleTr, descTr, whyFitsTr, keyFeatsTr] = await Promise.all([
        translateText(game.title, targetLangName),
        translateText(game.description, targetLangName),
        game.whyItFits ? translateText(game.whyItFits, targetLangName) : Promise.resolve(''),
        Promise.all(game.keyFeatures.map(kf => translateText(kf, targetLangName)))
      ]);

      setTranslatedGameData({
        title: titleTr,
        description: descTr,
        whyItFits: whyFitsTr || undefined,
        keyFeatures: keyFeatsTr,
      });
      setTranslatedGameId(game.id);
    } catch (error) {
      console.error("Failed to translate game details", error);
    } finally {
      setIsTranslatingGame(false);
    }
  };

  const handleTranslateMessage = async (msgId: string, text: string) => {
    setTranslatingMessageIds(prev => ({ ...prev, [msgId]: true }));
    try {
      const targetLangName = LANGUAGES.find(l => l.code === globalLanguage)?.name || globalLanguage;
      const translated = await translateText(text, targetLangName);
      setTranslatedMessages(prev => ({ ...prev, [msgId]: translated }));
    } catch (error) {
      console.error("Failed to translate message", error);
    } finally {
      setTranslatingMessageIds(prev => ({ ...prev, [msgId]: false }));
    }
  };

  // Fetch rooms list from the server
  const fetchRooms = async () => {
    try {
      const response = await fetch('/api/rooms');
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          setRooms(data);
        } else {
          console.warn("Got non-JSON response from /api/rooms", contentType);
        }
      }
    } catch (err) {
      console.error("Failed to load rooms", err);
    }
  };

  // Fetch chat list for a given room
  const fetchChats = async (roomIdToUse?: string) => {
    const rId = roomIdToUse || activeRoomId;
    try {
      const response = await fetch(`/api/chat?roomId=${encodeURIComponent(rId)}`);
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          setChatMessages(data);
        } else {
          console.warn("Got non-JSON response from /api/chat", contentType);
        }
      }
    } catch (err) {
      console.error("Failed to load chat messages from server", err);
    }
  };

  // Initially fetch rooms list
  useEffect(() => {
    fetchRooms();
  }, []);

  // Poll chats for the active room or change room
  useEffect(() => {
    fetchChats(activeRoomId);

    if (activeRoomId === 'ai-assistant') {
      const triggerBotGreeting = async () => {
        try {
          const res = await fetch('/api/bot-greeting', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profile, roomId: 'ai-assistant' })
          });
          if (res.ok) {
            const contentType = res.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
              const data = await res.json();
              if (data.success && !data.alreadyExisted) {
                fetchChats('ai-assistant');
              }
            }
          }
        } catch (err) {
          console.error("Failed to fetch bot greeting", err);
        }
      };
      triggerBotGreeting();
    }
    
    const interval = setInterval(() => {
      fetchChats(activeRoomId);
    }, 4000); // Poll every 4 seconds
    
    return () => clearInterval(interval);
  }, [activeRoomId, profile]);

  // Scroll to bottom of chat when messages change safely within container
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [chatMessages]);

  const handleRoomClick = (room: any) => {
    if (room.isPrivate && !unlockedRoomIds.includes(room.id)) {
      setShowPasscodePromptRoom(room);
      setRoomPasscodeAttempt('');
      setVerificationError('');
    } else {
      setActiveRoomId(room.id);
    }
  };

  const handleVerifyPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showPasscodePromptRoom) return;

    try {
      const res = await fetch('/api/rooms/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roomId: showPasscodePromptRoom.id,
          password: roomPasscodeAttempt
        })
      });

      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await res.json();
          if (data.success) {
            setUnlockedRoomIds(prev => [...prev, showPasscodePromptRoom.id]);
            setActiveRoomId(showPasscodePromptRoom.id);
            setShowPasscodePromptRoom(null);
            setRoomPasscodeAttempt('');
            setVerificationError('');
          } else {
            setVerificationError(data.error || "Incorrect passcode for this private suite.");
          }
        } else {
          setVerificationError("Received invalid response from server.");
        }
      } else {
        setVerificationError("Server error verifying passcode.");
      }
    } catch (err) {
      setVerificationError("Error verifying passcode.");
    }
  };

  const handleCreateRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) {
      setCreateRoomError("Room name is required.");
      return;
    }

    setCreateRoomError('');
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newRoomName,
          description: newRoomDesc,
          isPrivate: newRoomIsPrivate,
          password: newRoomIsPrivate ? newRoomPassword : '',
          createdBy: profile.nickname
        })
      });

      if (res.ok) {
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await res.json();
          if (data.success) {
            const created = data.room;
            setUnlockedRoomIds(prev => [...prev, created.id]);
            setActiveRoomId(created.id);
            fetchRooms(); // refresh list
            
            // Clear modal fields
            setShowCreateRoomModal(false);
            setNewRoomName('');
            setNewRoomDesc('');
            setNewRoomIsPrivate(false);
            setNewRoomPassword('');
          } else {
            setCreateRoomError(data.error || "Establishment failure.");
          }
        } else {
          setCreateRoomError("Received invalid format from server.");
        }
      } else {
        setCreateRoomError("Error creating room on server.");
      }
    } catch (e) {
      setCreateRoomError("Network failure adding room.");
    }
  };

  // Profile presets colors
  const avatarColors = [
    'bg-violet-600', 'bg-rose-500', 'bg-emerald-500', 
    'bg-cyan-500', 'bg-amber-500', 'bg-indigo-600', 
    'bg-fuchsia-600', 'bg-teal-500'
  ];

  // Search games locally on query change
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults(allGames);
      return;
    }
    const q = searchQuery.toLowerCase();
    const localMatches = allGames.filter(game => 
      game.title.toLowerCase().includes(q) ||
      game.genre.toLowerCase().includes(q) ||
      game.platforms.some(p => p.toLowerCase().includes(q))
    );
    setSearchResults(localMatches);
  }, [searchQuery, allGames]);

  // Enforce homepage (dashboard) only continuous audio rule
  useEffect(() => {
    if (activeTab !== 'dashboard') {
      try {
        if (globalVibeMusic.getIsPlaying()) {
          globalVibeMusic.stop();
        }
      } catch (err) {
        console.warn('Could not stop active background synth', err);
      }
    }
  }, [activeTab]);

  const registerNewGames = (newGames: Game[]) => {
    setAllGames(prev => {
      const filteredPrev = prev.filter(pg => !newGames.some(ng => ng.title.toLowerCase() === pg.title.toLowerCase()));
      const updated = [...newGames, ...filteredPrev];
      try {
        localStorage.setItem('zerohub_all_games', JSON.stringify(updated));
      } catch (e) {
        console.warn("Storage quota exceeded or limited sandboxed environment", e);
      }
      return updated;
    });
  };

  // Handle Dynamic AI Game Search
  const handleAISearch = async (queryToSearch?: string) => {
    const query = (queryToSearch || searchQuery).trim();
    if (query === '') return;
    setSearchingAI(true);
    setAiSearchError('');
    try {
      const response = await fetch(`/api/games/search?q=${encodeURIComponent(query)}&ai=true`);
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          setSearchResults(data);
          if (data.length > 0) {
            registerNewGames(data);
            // Auto-select the first match (most relevant AI result)
            setSelectedGame(data[0]);
          }
        } else {
          setAiSearchError("Encyclopedia returned invalid content format.");
        }
      } else {
        setAiSearchError("Could not connect to deep game encyclopedia server.");
      }
    } catch (err) {
      setAiSearchError("An error occurred during AI game synthesis.");
    } finally {
      setSearchingAI(false);
    }
  };

  // Send a Chat Message with Content Moderation & DM automated responses
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (chatInput.trim() === '') return;

    const msgText = chatInput;
    setChatInput(''); // Clear input instantly for snappy UI response

    // --- ABUSE & SEXUALITY CONTENT MODERATION SYSTEM ---
    const badWords = [
      'asshole', 'bitch', 'fuck', 'bastard', 'cunt', 'dick', 'porn', 
      'sexuality', 'sexual', 'nude', 'naked', 'vulgar', 'abuse', 
      'abusive', 'idiot', 'moron', 'retard', 'b!tch', 'f@ck'
    ];
    const isAbusiveOrSexual = badWords.some(w => msgText.toLowerCase().includes(w));

    if (isAbusiveOrSexual) {
      playSound('quest');
      const nextViolationCount = violationCount + 1;
      setViolationCount(nextViolationCount);
      localStorage.setItem('zerohub_violations_count', String(nextViolationCount));

      const loggedIn = localStorage.getItem('gamer_auth_logged_in') === 'true';
      const email = loggedIn ? localStorage.getItem('gamer_auth_email') : '';

      try {
        // Post violation to server to register bans if necessary
        await fetch('/api/moderation/violate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            ip: guestIp,
            count: nextViolationCount
          })
        });
      } catch (err) {
        console.warn("Moderation post failed", err);
      }

      if (nextViolationCount === 1) {
        setLastViolationTrigger(msgText);
        setShowViolationWarning(true);
      } else if (nextViolationCount >= 2) {
        setIsPermanentlyBanned(true);
      }
      return; // Suppress and drop inappropriate message from being sent!
    }

    playSound('message');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nickname: profile.nickname,
          message: msgText,
          avatarColor: profile.avatarColor,
          favoriteGame: profile.favoriteGenre || 'Gamer',
          role: profile.playStyle === 'Hardcore' ? 'Pro Gamer' : 'User',
          roomId: activeRoomId,
          profile: profile
        }),
      });

      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const resData = await response.json();
          // Immediately append to local state so user doesn't wait for polling
          setChatMessages(prev => {
            const arr = [...prev];
            if (resData.message) {
              arr.push(resData.message);
            }
            if (resData.botResponse) {
              arr.push(resData.botResponse);
              setTimeout(() => playSound('success'), 120);
            }
            return arr;
          });

          // --- DM BOT RESPONSES SIMULATOR ---
          if (activeRoomId.startsWith('dm_')) {
            const targetBot = activeRoomId.replace('dm_', '');
            
            const botPersonaResponses: Record<string, string[]> = {
              'ArisTactician': [
                "Greeting, ally! That's tactical intelligence right there. Let's queue up an Arena squad tonight. 🦾",
                "Your gameplay dashboard matches our strategist guidelines perfectly. Let's analysis optimal specs.",
                "Escaping low MMR is all about discipline. Your profile stats are impressive! Let's follow each other close.",
              ],
              'CyberSamurai': [
                "Hahaha frame rate slices locked! I love that high APM energy! 🗡️",
                "Speedruns require deep muscle memory. Action RPG is where the legends are forged.",
                "Hades, Witcher, or GTA... I speedrun them all. Glad we are mutual allies!",
              ],
              'RetroRider': [
                "Pure vaporwave retro energy! 🕹️ Neon grids match my exact audio tracks perfectly.",
                "An emulation score card? Heck yeah! Let's queue up some Platformer gameplay.",
                "Love your alignment. Vibe player lo-fi is boosting my farming stats!",
              ],
              'PixelQueen': [
                "ZeroHub Security and Safety Sentinel check! Appreciate the feedback. 🛡️",
                "Stay focus and safe. We don't tolerate toxicity. Glad you're part of my dashboard community!",
                "Roguelike structures teaches us that failure is just an upgrade. Keep sending logs."
              ],
              'LoungeWizard': [
                "Amazing modular blueprints! Nice to coordinate direct feeds with you! 🧱",
                "I am testing Minecraft voxel architectures right now. What platforms do you play?",
                "Casual sandbox builds are pure therapy. No grinding, just aesthetic creations."
              ],
              'Sparky BOT AI': [
                "BEEP BOOP! Sparky direct feed is 100% ONLINE! Let's configure macro loops! ⚡",
                "🚀 HYPER CORES STACKED! Sparky database analyzes your input and ranks you level 99 pro gamer!",
                "BZZZT! Sparky suggests running the matching quiz again or tracking upcoming releases!"
              ]
            };

            const responseOptions = botPersonaResponses[targetBot] || [
              `Hey ally! Awesome profile stats. Let's form an Alliance guild on ZeroHub soon.`,
              `Mutual status verified! Loving your custom gamer descriptions.`,
              `Stay strong! Let's check out release calendar simulator alerts together.`
            ];

            // Trigger bot reaction text after 1200ms
            setTimeout(async () => {
              const replyText = responseOptions[Math.floor(Math.random() * responseOptions.length)];
              const botReply = {
                id: `msg_dm_${Date.now()}_bot`,
                roomId: activeRoomId,
                nickname: targetBot,
                message: replyText,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                avatarColor: targetBot === 'ArisTactician' ? 'bg-emerald-600' :
                             targetBot === 'CyberSamurai' ? 'bg-violet-600' :
                             targetBot === 'RetroRider' ? 'bg-amber-600' :
                             targetBot === 'PixelQueen' ? 'bg-fuchsia-600' :
                             targetBot === 'LoungeWizard' ? 'bg-cyan-600' : 'bg-indigo-600',
                role: targetBot === 'PixelQueen' || targetBot === 'Sparky BOT AI' ? ('Staff' as any) : ('Pro Gamer' as any),
                favoriteGame: 'Direct Feed Ally'
              };

              try {
                // Post bot response onto chat database
                await fetch('/api/chat', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(botReply)
                });

                // Immediately display locally if user hasn't switched rooms
                setChatMessages(prev => {
                  if (prev.length > 0 && prev[0].roomId === activeRoomId) {
                    return [...prev, botReply];
                  }
                  return prev;
                });
                playSound('success');
              } catch (botErr) {}
            }, 1200);
          }
        }
      }
    } catch (e) {
      console.error("Error sending chat message", e);
    }
  };

  // Quick Preset chat messaging
  const sendPresetMessage = (preset: string) => {
    setChatInput(preset);
    playSound('click');
    // Submit in next cycle
    setTimeout(() => {
      const submitBtn = document.getElementById('chat-submit-btn');
      if (submitBtn) submitBtn.click();
    }, 50);
  };

  // Submit Gaming Quiz / Matchmaker configurations
  const handleRunMatchmaker = async () => {
    setMatchmakingLoading(true);
    playSound('quest');
    try {
      const response = await fetch('/api/suggest-game', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          profile,
          userRequirements: customRequirements
        }),
      });

      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          setMatchmakingResult(data);
          // Save the archetype to profile card
          updateProfile({ currentArchetype: data.archetypeTitle });
          setQuizStep(7); // Show results screen
        } else {
          console.error("Matchmaker returned non-JSON format.");
        }
      }
    } catch (err) {
      console.error("Matchmaking calculation failed", err);
    } finally {
      setMatchmakingLoading(false);
    }
  };

  // Calculate most dominant archetype based on answers
  const finalizeQuizAndNext = () => {
    const scores: Record<string, number> = { Explorer: 0, Achiever: 0, Socializer: 0, Tactician: 0 };
    Object.entries(quizAnswers).forEach(([qId, optIdx]) => {
      const question = QUIZ_QUESTIONS.find(q => q.id === Number(qId));
      if (question) {
        const selectedOpt = question.options[optIdx as number];
        scores[selectedOpt.archetype] = (scores[selectedOpt.archetype] || 0) + 1;
      }
    });

    // Find the max score
    let dominant: string = 'Explorer';
    let max = -1;
    Object.entries(scores).forEach(([arch, score]) => {
      if (score > max) {
        max = score;
        dominant = arch;
      }
    });

    // Preset profile updates
    let updatedGenre = 'Adventure';
    if (dominant === 'Achiever') updatedGenre = 'Competitive Hero Shooters / Souls-like';
    if (dominant === 'Socializer') updatedGenre = 'MMORPGs & Team Survival';
    if (dominant === 'Tactician') updatedGenre = 'Strategy / Simulation Base Builders';

    updateProfile({
      favoriteGenre: updatedGenre,
      playStyle: dominant === 'Achiever' ? 'Hardcore' : dominant === 'Tactician' ? 'Competitive' : 'Casual'
    });

    setQuizStep(6); // Go to requirements text zone
  };

  // Chat presets
  const presets = [
    "GG! That was an amazing run.",
    "Anyone playing Baldur's Gate 3 tonight? 👾",
    "Apex ranked is super chaotic right now.",
    "Recommend me something like Dead Cells!",
    "Frost pots really counter Malenia, wow! ❄️"
  ];

  // Mapping current vibe to specific design aesthetics
  const VIBE_THEMES: Record<MusicVibe, {
    bgGrad: string;
    glows: React.ReactNode;
    sidebarActive: string;
    borderAccent: string;
    accentGlow: string;
    textActive: string;
    borderActive: string;
    accentBg: string;
    hoverAccentBg: string;
    badgeBg: string;
    glowShadow: string;
  }> = {
    'chill-lofi': {
      bgGrad: 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-neutral-950',
      glows: (
        <>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse duration-[8000ms]" />
          <div className="absolute bottom-10 left-10 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none -z-10" />
        </>
      ),
      sidebarActive: 'bg-indigo-600 text-white',
      borderAccent: 'border-indigo-500/20 hover:border-indigo-500/40',
      accentGlow: 'shadow-[0_0_15px_rgba(99,102,241,0.25)] border-indigo-500/25',
      textActive: 'text-indigo-400',
      borderActive: 'border-indigo-500',
      accentBg: 'bg-indigo-600',
      hoverAccentBg: 'hover:bg-indigo-500',
      badgeBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      glowShadow: 'shadow-[0_0_12px_rgba(79,70,229,0.35)]'
    },
    'synthwave': {
      bgGrad: 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-fuchsia-950/80 via-purple-950 to-neutral-950',
      glows: (
        <>
          <div className="absolute top-0 right-0 w-[600px] h-[500px] bg-fuchsia-600/15 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse duration-[6000ms]" />
          <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute inset-0 bg-transparent pointer-events-none -z-10 overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-fuchsia-500/10 to-transparent border-t border-fuchsia-500/20 opacity-40" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#db2777_1px,transparent_1px),linear-gradient(to_bottom,#db2777_1px,transparent_1px)] [background-size:40px_40px] opacity-[0.06]" />
          </div>
        </>
      ),
      sidebarActive: 'bg-fuchsia-600 text-white shadow-[0_0_10px_rgba(219,39,119,0.3)]',
      borderAccent: 'border-fuchsia-500/20 hover:border-fuchsia-500/45',
      accentGlow: 'shadow-[0_0_15px_rgba(219,39,119,0.25)] border-fuchsia-500/25',
      textActive: 'text-fuchsia-400',
      borderActive: 'border-fuchsia-500',
      accentBg: 'bg-fuchsia-600',
      hoverAccentBg: 'hover:bg-fuchsia-500',
      badgeBg: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20',
      glowShadow: 'shadow-[0_0_12px_rgba(219,39,119,0.4)]'
    },
    'space-ambient': {
      bgGrad: 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-950/80 via-slate-950 to-black',
      glows: (
        <>
          <div className="absolute top-10 right-10 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse duration-[10000ms]" />
          <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse duration-[12000ms]" />
          <div className="absolute inset-0 bg-[radial-gradient(#2dd4bf_1px,transparent_1px)] [background-size:48px_48px] opacity-20 pointer-events-none -z-10" />
        </>
      ),
      sidebarActive: 'bg-cyan-600 text-white shadow-[0_0_10px_rgba(6,182,212,0.3)]',
      borderAccent: 'border-cyan-500/25 hover:border-cyan-500/50',
      accentGlow: 'shadow-[0_0_15px_rgba(6,182,212,0.25)] border-cyan-500/25',
      textActive: 'text-cyan-400',
      borderActive: 'border-cyan-500',
      accentBg: 'bg-cyan-600',
      hoverAccentBg: 'hover:bg-cyan-500',
      badgeBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      glowShadow: 'shadow-[0_0_12px_rgba(6,182,212,0.4)]'
    },
    'acoustic-fantasy': {
      bgGrad: 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/90 via-neutral-950 to-stone-950',
      glows: (
        <>
          <div className="absolute top-0 right-[20%] w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse duration-[7000ms]" />
          <div className="absolute bottom-20 left-10 w-[400px] h-[400px] bg-yellow-600/5 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute inset-0 bg-[radial-gradient(#10b981_0.8px,transparent_0.8px)] [background-size:32px_32px] opacity-15 pointer-events-none -z-10" />
        </>
      ),
      sidebarActive: 'bg-emerald-600 text-white shadow-[0_0_10px_rgba(16,185,129,0.3)]',
      borderAccent: 'border-emerald-500/20 hover:border-emerald-500/40',
      accentGlow: 'shadow-[0_0_15px_rgba(16,185,129,0.25)] border-emerald-500/25',
      textActive: 'text-emerald-400',
      borderActive: 'border-emerald-500',
      accentBg: 'bg-emerald-600',
      hoverAccentBg: 'hover:bg-emerald-500',
      badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      glowShadow: 'shadow-[0_0_12px_rgba(16,185,129,0.4)]'
    },
    'epic-orchestral': {
      bgGrad: 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/80 via-slate-950 to-neutral-950',
      glows: (
        <>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse duration-[5000ms]" />
          <div className="absolute bottom-10 left-10 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute inset-0 bg-[radial-gradient(#ef4444_1px,transparent_1px)] [background-size:28px_28px] opacity-10 pointer-events-none -z-10" />
        </>
      ),
      sidebarActive: 'bg-red-600 text-white shadow-[0_0_10px_rgba(239,68,68,0.3)]',
      borderAccent: 'border-red-500/20 hover:border-red-500/40',
      accentGlow: 'shadow-[0_0_15px_rgba(239,68,68,0.25)] border-red-500/25',
      textActive: 'text-red-400',
      borderActive: 'border-red-500',
      accentBg: 'bg-red-600',
      hoverAccentBg: 'hover:bg-red-505',
      badgeBg: 'bg-red-500/10 text-red-400 border-red-500/20',
      glowShadow: 'shadow-[0_0_12px_rgba(239,68,68,0.4)]'
    }
  };

  const activeTheme = VIBE_THEMES[currentVibe] || VIBE_THEMES['chill-lofi'];

  return (
    <div className={`min-h-screen ${activeTheme.bgGrad} text-slate-200 flex flex-col selection:bg-indigo-600 selection:text-white font-sans relative`}>
      {/* 🛑 DESTRUCTIVE PERMANENT BAN POLICIES OVERLAY */}
      {isPermanentlyBanned && (
        <div className="fixed inset-0 bg-black/98 z-[9999] backdrop-blur-2xl flex flex-col items-center justify-center p-6 text-center select-none font-sans">
          <div className="max-w-md bg-rose-950/25 border border-rose-900/60 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]" />
            <div className="w-16 h-16 bg-rose-900/20 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-800/40">
              <ShieldAlert className="w-8 h-8 font-black" />
            </div>
            
            <h1 className="text-xl font-black text-white tracking-tight uppercase mb-2">
              Permanent Exile Protocol
            </h1>
            <p className="text-xs text-rose-450 font-mono tracking-widest uppercase mb-4">
              STATUS: BLACKLISTED IDENTITY
            </p>
            
            <div className="space-y-3.5 text-left bg-slate-950/80 p-4 border border-slate-850 rounded-xl text-[11px] leading-relaxed text-slate-400 mb-6 font-sans">
              <p>
                ZeroHub security nodes have permanently terminated communications with this identity and device.
              </p>
              <div className="space-y-1.5 pt-1.5 border-t border-slate-900 font-mono text-[10px]">
                <div>
                  <span className="text-slate-500 font-bold uppercase">Associated ID:</span>{' '}
                  <span className="text-rose-400 font-bold">{localStorage.getItem('gamer_auth_logged_in') === 'true' ? localStorage.getItem('gamer_auth_email') : 'GUEST SESSION'}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold uppercase">Machine IP:</span>{' '}
                  <span className="text-yellow-500 font-bold">{guestIp}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-bold uppercase">Reason:</span>{' '}
                  <span className="text-rose-400 font-sans">Content policy breach (abusive / sexualized expressions)</span>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 leading-normal mb-1 font-sans">
              If this was a simulator test, you must clear browser cookies / storage to generate a fresh identity.
            </p>
          </div>
        </div>
      )}

      {/* ⚠️ FIRST OFFENSE COHESIVE POPUP WARNING */}
      {showViolationWarning && (
        <div className="fixed inset-0 bg-slate-950/90 z-[9990] backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-amber-500/40 rounded-2xl p-6 shadow-2xl relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-amber-500" />
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3 mb-4">
              <div className="w-10 h-10 bg-amber-950/30 border border-amber-900/40 text-amber-500 rounded-lg flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-tight">Safety Directive Warning</h3>
                <span className="text-[9px] font-mono text-amber-500 uppercase tracking-widest font-black leading-none">CODE OF CONDUCT BREACH</span>
              </div>
            </div>

            <div className="space-y-3.5 text-slate-350 text-xs leading-relaxed mb-5">
              <p>
                ZeroHub security nodes flagged inappropriate or abusive keywords in your message. To protect our global safe-space, we maintain a strict zero-tolerance boundary.
              </p>
              
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850">
                <span className="text-[9px] font-mono text-slate-500 font-bold block mb-1">RECORDED VIOLATION CONTENT:</span>
                <p className="font-mono text-rose-400 text-[10.5px] italic">"{lastViolationTrigger}"</p>
              </div>

              <p className="p-3 bg-amber-955/20 border border-amber-900/30 text-amber-450 rounded-lg text-[10.5px] font-semibold leading-normal">
                ⚠️ CRITICAL DIALECT ALERT: Any further violation of our community standards will trigger a PERMANENT ACCOUNT AND IP DEVICE PORT SUSPENSION BAN.
              </p>
            </div>

            <button
              onClick={() => {
                setShowViolationWarning(false);
                playSound('success');
              }}
              className="w-full py-2.5 bg-amber-500 hover:bg-amber-450 text-slate-950 font-bold uppercase text-[10.5px] tracking-widest rounded-xl transition cursor-pointer"
            >
              I Agree to Code of Conduct & Rules
            </button>
          </div>
        </div>
      )}

      {/* 📬 INCOMING PROFILE INVITATION CARD */}
      {sharedProfile && (
        <div className="fixed inset-0 bg-slate-950/92 z-[9900] backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-indigo-500/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-indigo-500" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-3 border-b border-slate-800 pb-3 mb-4">
              <div className={`w-10 h-10 ${sharedProfile.avatarColor} rounded-xl flex items-center justify-center shrink-0 border border-slate-800 text-white font-mono font-bold text-sm shadow-md`}>
                {sharedProfile.nickname.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <span className="text-[8px] font-mono text-indigo-400 bg-indigo-950/50 border border-indigo-900/30 px-1.5 py-0.2 rounded-full uppercase font-bold tracking-wider">ALLIANCE DECK SHARED</span>
                <h3 className="text-sm font-bold text-white mt-0.5">@{sharedProfile.nickname}</h3>
              </div>
            </div>

            <div className="space-y-3.5 mb-5 text-xs text-slate-350">
              <p className="leading-relaxed">
                A community member generated a custom invitation link. Inspect their archetype and achievements:
              </p>

              <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-3">
                <div className="grid grid-cols-2 gap-3 font-mono text-[9.5px]">
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[8px]">Platform:</span>
                    <span className="text-white font-bold">{sharedProfile.favoritePlatform}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[8px]">Style:</span>
                    <span className="text-cyan-450 font-bold">{sharedProfile.playStyle}</span>
                  </div>
                  <div className="col-span-2 border-t border-slate-900 pt-1.5">
                    <span className="text-slate-500 block uppercase font-bold text-[8px]">Archetype:</span>
                    <span className="text-indigo-400 font-bold">{sharedProfile.currentArchetype}</span>
                  </div>
                </div>

                <div className="border-t border-slate-900 pt-1.5 leading-normal text-slate-400">
                  <span className="text-slate-500 font-mono block font-bold text-[8px] uppercase mb-0.5">MEMBER BIO:</span>
                  <p className="italic">"{sharedProfile.description}"</p>
                </div>

                <div className="border-t border-slate-900 pt-1.5 font-mono text-[8vw] md:text-[8.5px] text-slate-400 whitespace-pre-line leading-relaxed">
                  <span className="text-slate-500 block font-bold uppercase mb-0.5 text-[8px]">🏅 RECORDED TROPHIES:</span>
                  {sharedProfile.achievements}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setSharedProfile(null);
                  playSound('click');
                }}
                className="py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 rounded-lg font-bold text-center cursor-pointer transition text-xs"
              >
                Dismiss
              </button>
              <button
                onClick={() => {
                  if (!following.includes(sharedProfile.nickname)) {
                    setFollowing(prev => [...prev, sharedProfile.nickname]);
                  }
                  setTimeout(() => {
                    if (!followers.includes(sharedProfile.nickname)) {
                      setFollowers(prev => [...prev, sharedProfile.nickname]);
                    }
                  }, 800);
                  
                  // Jump straight to DM chat with them!
                  setActiveRoomId(`dm_${sharedProfile.nickname}`);
                  setChatSidebarTab('allies');
                  changeTab('chat');
                  setSharedProfile(null);
                  playSound('success');
                }}
                className="py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white rounded-lg font-bold text-center cursor-pointer transition flex items-center justify-center gap-1.5 text-xs"
              >
                ⚡ Link & Chat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 👑 INTERACTIVE GAMER PROFILE DETAIL DISPLAY */}
      {selectedGamerProfile && (
        <div className="fixed inset-0 bg-slate-950/85 z-[9800] backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl relative">
            <button
              onClick={() => setSelectedGamerProfile(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white font-black text-xs cursor-pointer bg-slate-950/50 hover:bg-slate-950 p-1.5 rounded-full px-2.5"
            >
              ✕
            </button>

            {/* Profile Hero section */}
            <div className="flex flex-col items-center text-center pb-4 border-b border-slate-800 mb-4 pt-2">
              <div className={`w-16 h-16 ${selectedGamerProfile.avatarColor} rounded-2xl flex items-center justify-center text-white font-mono font-bold text-2xl shadow-lg mb-3 border border-slate-700/50`}>
                {selectedGamerProfile.nickname.slice(0, 2).toUpperCase()}
              </div>

              <h3 className="text-base font-bold text-white leading-none">@{selectedGamerProfile.nickname}</h3>
              <p className="text-[10px] font-mono text-indigo-400 mt-1.5 uppercase tracking-wider">
                {selectedGamerProfile.role || 'Gamer Hub Envoy'}
              </p>

              {/* Follow count metrics */}
              <div className="flex items-center gap-6 mt-4 font-mono text-[10px] text-slate-400">
                <div className="text-center">
                  <span className="text-white font-black text-xs block">
                    {selectedGamerProfile.isSimulated 
                      ? (followers.includes(selectedGamerProfile.nickname) ? 1492 : 1491) 
                      : (followers.includes(selectedGamerProfile.nickname) ? 1 : 0)}
                  </span>
                  <span>Followers</span>
                </div>
                <div className="text-center border-l border-slate-800 pl-6">
                  <span className="text-white font-black text-xs block">
                    {selectedGamerProfile.isSimulated ? 432 : (following.includes(selectedGamerProfile.nickname) ? 1 : 0)}
                  </span>
                  <span>Following</span>
                </div>
              </div>
            </div>

            {/* Profile specifications */}
            <div className="space-y-3 text-xs mb-5">
              <div className="bg-slate-950 p-3.5 border border-slate-850 rounded-xl space-y-2">
                <div className="grid grid-cols-2 gap-2 text-[9.5px] font-mono">
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[8px] mb-0.5">Genre:</span>
                    <span className="text-slate-200 font-bold">{selectedGamerProfile.favoriteGenre || 'All Genres'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[8px] mb-0.5">Playstyle:</span>
                    <span className="text-cyan-400 font-bold">{selectedGamerProfile.playStyle || 'Vibe Seeker'}</span>
                  </div>
                </div>

                {selectedGamerProfile.desc && (
                  <div className="border-t border-slate-900 pt-2 leading-relaxed text-slate-400 font-sans text-[10.5px]">
                    <p className="italic">"{selectedGamerProfile.desc}"</p>
                  </div>
                )}

                {selectedGamerProfile.achievements && (
                  <div className="border-t border-slate-900 pt-2 font-mono text-[8.5px] text-slate-400 leading-relaxed whitespace-pre-line">
                    <span className="text-indigo-450 block font-bold uppercase mb-0.5 text-[8px]">🏅 SPEC ACHIEVEMENTS:</span>
                    {selectedGamerProfile.achievements}
                  </div>
                )}
              </div>
            </div>

            {/* Action controls */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  const target = selectedGamerProfile.nickname;
                  const isFollowing = following.includes(target);
                  
                  if (isFollowing) {
                    setFollowing(prev => prev.filter(x => x !== target));
                    setFollowers(prev => prev.filter(x => x !== target));
                    playSound('click');
                  } else {
                    setFollowing(prev => [...prev, target]);
                    playSound('success');

                    const isBot = ['ArisTactician', 'CyberSamurai', 'RetroRider', 'PixelQueen', 'LoungeWizard', 'Sparky BOT AI'].includes(target);
                    if (isBot) {
                      setTimeout(() => {
                        setFollowers(prev => [...prev, target]);
                        playSound('success');
                      }, 900);
                    }
                  }
                }}
                className={`py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer border text-center ${
                  following.includes(selectedGamerProfile.nickname)
                    ? 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-450'
                    : 'bg-indigo-600 hover:bg-indigo-550 border-indigo-500 text-white'
                }`}
              >
                {following.includes(selectedGamerProfile.nickname) ? '✓ Following' : '➕ Follow'}
              </button>
              
              <button
                onClick={() => {
                  const target = selectedGamerProfile.nickname;
                  setActiveRoomId(`dm_${target}`);
                  setChatSidebarTab('allies');
                  changeTab('chat');
                  setSelectedGamerProfile(null);
                  playSound('success');
                }}
                className="py-2 bg-indigo-600 hover:bg-indigo-550 border border-indigo-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-lg text-center cursor-pointer transition"
              >
                💬 Direct Chat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Visual background ambient details */}
      {activeTheme.glows}

      {/* Header element */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/50 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-8 h-8 ${activeTheme.accentBg} rounded-sm rotate-45 flex items-center justify-center shadow-lg transition-all duration-300`}>
              <Gamepad2 className="w-4 h-4 text-white -rotate-45" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tighter text-white uppercase font-sans flex items-center gap-1.5 leading-none">
                ZEROHUB
              </h1>
              <p className="text-[9px] text-slate-500 font-mono tracking-wider uppercase mt-1">GLOBAL GAMERS ASSOCIATION</p>
            </div>
          </div>

          {/* Tab switches */}
          <nav className="hidden md:flex gap-8 text-xs font-semibold uppercase tracking-widest text-slate-400">
            <button 
              id="nav-dashboard"
              onClick={() => changeTab('dashboard')}
              onMouseEnter={() => playSound('hover')}
              className={`pb-1 transition-all border-b-2 cursor-pointer ${activeTab === 'dashboard' ? `${activeTheme.textActive} ${activeTheme.borderActive} font-bold` : 'text-slate-400 border-transparent hover:text-white'}`}
            >
              Discovery
            </button>
            <button 
              id="nav-search"
              onClick={() => changeTab('search')}
              onMouseEnter={() => playSound('hover')}
              className={`pb-1 transition-all border-b-2 cursor-pointer ${activeTab === 'search' ? `${activeTheme.textActive} ${activeTheme.borderActive} font-bold` : 'text-slate-400 border-transparent hover:text-white'}`}
            >
              Game Search
            </button>
            <button 
              id="nav-matchmaker"
              onClick={() => changeTab('ai-suggest')}
              onMouseEnter={() => playSound('hover')}
              className={`pb-1 transition-all border-b-2 cursor-pointer ${activeTab === 'ai-suggest' ? `${activeTheme.textActive} ${activeTheme.borderActive} font-bold` : 'text-slate-400 border-transparent hover:text-white'}`}
            >
              AI Matchmaker
            </button>
            <button 
              id="nav-chat"
              onClick={() => changeTab('chat')}
              onMouseEnter={() => playSound('hover')}
              className={`pb-1 transition-all border-b-2 relative cursor-pointer ${activeTab === 'chat' ? `${activeTheme.textActive} ${activeTheme.borderActive} font-bold` : 'text-slate-400 border-transparent hover:text-white'}`}
            >
              Lounge Comms
              <span className="absolute -top-1 -right-2.5 w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            </button>
            <button 
              id="nav-settings"
              onClick={() => changeTab('settings')}
              onMouseEnter={() => playSound('hover')}
              className={`pb-1 transition-all border-b-2 cursor-pointer ${activeTab === 'settings' ? `${activeTheme.textActive} ${activeTheme.borderActive} font-bold` : 'text-slate-400 border-transparent hover:text-white'}`}
            >
              Settings
            </button>
          </nav>

          {/* Universal Language Translator Selector */}
          <div className="flex items-center space-x-1 sm:space-x-2 bg-slate-950 border border-slate-800 px-2 py-1.5 sm:px-2.5 sm:py-1.5 rounded-lg ml-auto mr-3">
            <span className="text-[9px] font-mono text-indigo-400 font-extrabold uppercase shrink-0 hidden lg:inline">🌐 Global Translator:</span>
            <select
              value={globalLanguage}
              onChange={(e) => {
                setGlobalLanguage(e.target.value);
                // Clear state when language changes so user can translate text anew
                setTranslatedGameId(null);
                setTranslatedGameData(null);
              }}
              className="bg-transparent text-slate-350 text-[9px] sm:text-[10px] font-mono focus:outline-none cursor-pointer uppercase font-extrabold pr-1"
              title="Select community feed translation language"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-slate-950 text-slate-350 font-mono font-bold">
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          {/* Mini profile connector */}
          <div className="flex items-center space-x-4 border-l border-slate-800 pl-4 h-8">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] text-slate-500 uppercase font-bold font-mono">Level 42</div>
              <div className="text-xs font-semibold text-slate-200 font-mono leading-none mt-0.5">{profile.nickname}</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-[1px] border border-slate-700 flex items-center justify-center font-bold text-sm shadow animate-none">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-slate-200">
                {profile.nickname.substring(0, 2).toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 flex flex-col md:flex-row gap-6">
        
        {/* Profile Sidebar Customizer (Static sidebar block for high desktop layout functionality) */}
        <div className="w-full md:w-64 shrink-0 flex flex-col gap-5">
          
          {/* Quick Gamer Identity settings Card */}
          <div id="gamer-profile-card" className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 relative overflow-hidden shadow-lg group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-600/10 to-transparent rounded-full blur-xl pointer-events-none" />
            
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-sans mb-4 flex items-center justify-between">
              <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-indigo-400" /> GAMER CORE PASS</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
            </h3>
            
            <div className="flex flex-col items-center gap-3 text-center mb-4">
              <div className="relative">
                {profile.avatarUrl ? (
                  <img 
                    src={profile.avatarUrl} 
                    alt={profile.nickname} 
                    className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500/50 shadow-md"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className={`w-16 h-16 rounded-full ${profile.avatarColor || 'bg-violet-600'} text-white flex items-center justify-center text-xl font-black border border-slate-700 shadow-md`}>
                    {profile.nickname.substring(0, 2).toUpperCase()}
                  </div>
                )}
                <span className="absolute bottom-0 right-0 block h-3.5 w-3.5 rounded-full ring-2 ring-slate-900 bg-emerald-400" />
              </div>
              
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-tight font-sans truncate">{profile.nickname}</h4>
                <div className="inline-block mt-1 bg-slate-950 px-2 py-0.5 rounded border border-slate-850 text-[8.5px] font-mono font-bold text-indigo-400 uppercase tracking-widest">
                  Level 42 Elite
                </div>
              </div>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="border-t border-slate-800 pt-3">
                <span className="text-[9px] text-slate-500 font-mono block uppercase font-bold tracking-wider leading-none">ALIGNMENT SPECTRUM</span>
                <span className="font-extrabold text-indigo-400 block mt-1.5 flex items-center gap-1.5 font-mono text-[10.5px]">
                  <Trophy className="w-3.5 h-3.5 inline text-indigo-400" /> {profile.currentArchetype || 'Unclassified'}
                </span>
              </div>

              <div>
                <span className="text-[9px] text-slate-500 font-mono block uppercase font-bold tracking-wider leading-none">FAVORITE NETWORK</span>
                <span className="text-slate-200 font-medium block mt-1.5 font-mono text-[10.5px]">
                  🖥️ {profile.favoritePlatform || 'PC'}
                </span>
              </div>

              <div>
                <span className="text-[9px] text-slate-505 font-mono block uppercase font-bold tracking-wider leading-none">INTENSITY</span>
                <span className="inline-block mt-1 bg-indigo-950/40 text-indigo-400 border border-indigo-505/10 px-2.5 py-0.5 rounded text-[8.5px] font-mono tracking-widest font-black uppercase">
                  {profile.playStyle || 'CASUAL'}
                </span>
              </div>

              {profile.description && (
                <div className="border-t border-slate-800 pt-3">
                  <span className="text-[9px] text-slate-500 font-mono block uppercase font-bold tracking-wider leading-none">PLAYER BIOGRAPHY</span>
                  <p className="text-[10px] text-slate-400 leading-normal font-sans italic mt-1.5 line-clamp-2">
                    "{profile.description}"
                  </p>
                </div>
              )}

              {profile.achievements && (
                <div className="border-t border-slate-800 pt-3">
                  <span className="text-[9px] text-slate-500 font-mono block uppercase font-bold tracking-wider leading-none">UNLOCKED TROPHIES</span>
                  <div className="mt-1.5 max-h-[100px] overflow-y-auto pr-1 text-[9.5px] text-emerald-400 font-mono leading-relaxed space-y-1">
                    {profile.achievements.split('\n').map((ach, i) => ach.trim() && (
                      <div key={i} className="flex gap-1 items-start bg-slate-950/60 p-1 rounded border border-emerald-950/20">
                        <span className="shrink-0 text-amber-500">🏆</span>
                        <span className="truncate">{ach}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2">
                <button 
                  onClick={() => setActiveTab('settings')}
                  className="w-full bg-slate-950 hover:bg-slate-850 hover:text-white text-slate-400 border border-slate-800 rounded py-2 text-[9px] font-mono font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  🔧 RECONFIGURE PASS
                </button>
              </div>
            </div>
          </div>

          {/* Gamer Universal Cloud Sync and Multi-Login Gate */}
          <GamerIdentityPortal
            currentProfile={profile}
            activeTheme={activeTheme}
            onProfileLoaded={(loadedProfile) => {
              setProfile(loadedProfile);
              localStorage.setItem('gamer_profile', JSON.stringify(loadedProfile));
            }}
            playFeedbackSound={playSound}
          />

          {/* Quick Stats Grid */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-xs font-mono">
            <h4 className="text-slate-400 font-bold mb-3 flex items-center gap-2 text-[10px] uppercase tracking-wider">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-400" /> GAMING STATISTICS
            </h4>
            <div className="space-y-2 text-slate-400">
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span>Total Games Logged:</span>
                <span className="text-white font-bold">{PRELOADED_GAMES.length + 50}+</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-1.5">
                <span>Active Lounge Members:</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" /> 14,205
                </span>
              </div>
              <div className="flex justify-between pb-0.5">
                <span>Gemini API:</span>
                <span className="text-indigo-450 font-bold flex items-center gap-1">
                  <Cpu className="w-3 h-3 shrink-0" /> Active
                </span>
              </div>
            </div>
          </div>

          {/* Dynamic Social Community Handles Block */}
          <CommunityHandles playFeedbackSound={playSound} />
        </div>

        {/* Dynamic Content Frame */}
        <div className="flex-1 flex flex-col min-w-0 font-sans">
          
          {/* Mobile navigation tab bars */}
          <div className="flex md:hidden bg-slate-900 border border-slate-800 rounded-xl p-1 mb-4 grid grid-cols-5 font-mono text-[9px] text-center font-bold tracking-wider">
            <button 
              onClick={() => changeTab('dashboard')}
              className={`py-2 rounded transition-all cursor-pointer ${activeTab === 'dashboard' ? `${activeTheme.accentBg} text-white` : 'text-slate-400 hover:text-slate-200'}`}
            >
              DISCOVERY
            </button>
            <button 
              onClick={() => changeTab('search')}
              className={`py-2 rounded transition-all cursor-pointer ${activeTab === 'search' ? `${activeTheme.accentBg} text-white` : 'text-slate-400 hover:text-slate-200'}`}
            >
              SEARCH
            </button>
            <button 
              onClick={() => changeTab('ai-suggest')}
              className={`py-2 rounded transition-all cursor-pointer ${activeTab === 'ai-suggest' ? `${activeTheme.accentBg} text-white` : 'text-slate-400 hover:text-slate-200'}`}
            >
              AI MATCH
            </button>
            <button 
              onClick={() => changeTab('chat')}
              className={`py-2 rounded transition-all cursor-pointer ${activeTab === 'chat' ? `${activeTheme.accentBg} text-white` : 'text-slate-400 hover:text-slate-200'}`}
            >
              CHAT
            </button>
            <button 
              onClick={() => changeTab('settings')}
              className={`py-2 rounded transition-all cursor-pointer ${activeTab === 'settings' ? `${activeTheme.accentBg} text-white` : 'text-slate-400 hover:text-slate-200'}`}
            >
              SETTINGS
            </button>
          </div>

          <AnimatePresence mode="wait">
            
            {/* ======= TAB 1: HUB DESKTOP (DASHBOARD) ======= */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Hero Greeting Panel */}
                <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900/90 to-slate-950 border border-indigo-500/10 rounded-xl p-6 relative overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-indigo-600/5 to-transparent pointer-events-none" />
                  
                  <div className="max-w-xl">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-mono mb-4 uppercase tracking-wider font-extrabold">
                      <Sparkles className="w-3.5 h-3.5" /> GAMING PLATFORM LOADED
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight uppercase font-sans">
                      Welcome back, <span className="text-indigo-400">{profile.nickname}</span>!
                    </h2>
                    <p className="text-slate-400 text-xs mt-3 leading-relaxed">
                      Connecting you to the global gaming space. Search about any game in the industry using our AI intelligence, discover your gaming archetype with personalized models, or join the comms channel to meet fellow players.
                    </p>
                    
                    <div className="flex flex-wrap gap-2.5 mt-5">
                      <button 
                        onClick={() => setActiveTab('ai-suggest')} 
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2.5 rounded font-bold transition-all shadow-[0_0_12px_rgba(79,70,229,0.25)] border border-indigo-500/25 flex items-center gap-1.5 group cursor-pointer uppercase tracking-wider"
                      >
                        Launch Matchmaker <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                      <button 
                        onClick={() => setActiveTab('search')} 
                        className="bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs px-4 py-2.5 rounded font-bold transition-all cursor-pointer uppercase tracking-wider"
                      >
                        Explore Catalog
                      </button>
                    </div>
                  </div>
                </div>

                {/* Continuous Vibe Audio Player */}
                <MusicVibePlayer 
                  currentVibe={currentVibe} 
                  onVibeChange={setCurrentVibe} 
                  playFeedbackSound={playSound} 
                />

                {/* Popular games highlight carousel */}
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3.5 flex items-center justify-between">
                    <span className="flex items-center gap-2 font-sans text-sm"><Flame className="w-4 h-4 text-orange-500" /> Popular Gamer Favourites</span>
                    <span className="text-[10px] text-slate-500 font-mono font-bold tracking-wider">LATEST STAPLES</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {popularGames.map((game) => (
                      <div 
                        key={game.id}
                        onClick={() => {
                          setSelectedGame(game);
                          setActiveTab('search');
                        }}
                        className="bg-slate-900/40 border border-slate-800 rounded-xl hover:border-indigo-500/35 transition-all p-4 cursor-pointer relative overflow-hidden group hover:-translate-y-0.5 shadow-sm"
                      >
                        <div className={`absolute top-0 left-0 w-[3px] h-full bg-gradient-to-b ${game.bannerColor ? game.bannerColor.replace('violet', 'indigo').replace('fuchsia', 'purple') : 'from-indigo-500 to-indigo-800'} opacity-80`} />
                        <div className="pl-2">
                          <div className="flex justify-between items-start gap-1">
                            <span className="text-slate-500 text-[9px] font-mono font-bold uppercase tracking-wider leading-none">{game.genre}</span>
                            <span className="text-amber-400 font-mono text-[11px] font-bold flex items-center gap-0.5"><Star className="w-3.5 h-3.5 fill-amber-400" /> {game.rating}</span>
                          </div>
                          <h4 className="font-extrabold text-white text-sm group-hover:text-indigo-400 transition-colors mt-2 uppercase tracking-tight">{game.title}</h4>
                          <p className="text-slate-400 text-xs mt-2 line-clamp-2 leading-relaxed italic">"{game.description}"</p>
                          
                          <div className="flex flex-wrap gap-1 mt-3.5">
                            {game.platforms.slice(0, 2).map((p, i) => (
                              <span key={i} className="bg-slate-950 text-slate-400 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border border-slate-800 uppercase tracking-widest">
                                {p}
                              </span>
                            ))}
                            {game.platforms.length > 2 && (
                              <span className="text-slate-500 text-[8px] font-mono font-bold px-1 py-0.5">+{game.platforms.length - 2}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* D3 Player Trend Growth Insights */}
                <ActiveTrendsChart />

                {/* Live Community LFG Squad locator */}
                <LiveSquadFinder
                  currentProfile={profile}
                  playFeedbackSound={playSound}
                />

                {/* Simulated Blockbuster Release Core Engine */}
                <UpcomingReleasesSimulator 
                  onReleaseGame={handleReleaseGame} 
                  playFeedbackSound={playSound} 
                />

                {/* ======= LATEST GAME RELEASES CATALOG ======= */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-2.5">
                    <div className="space-y-0.5">
                      <h3 className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2 font-sans text-sm">
                        <Gamepad2 className="w-4 h-4 text-indigo-400 animate-pulse" /> NEWEST INDUSTRY DEPLOYMENTS
                      </h3>
                      <p className="text-[10px] text-slate-500 font-mono">
                        Real-time gaming catalog sorted descending by standard release cycles.
                      </p>
                    </div>
                    <span className="text-[9px] font-mono text-indigo-400 bg-indigo-950/45 border border-indigo-900/40 px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
                      {allGames.length} LIVE TITLES
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...allGames]
                      .sort((a, b) => parseInt(b.releaseYear) - parseInt(a.releaseYear))
                      .slice(0, 6)
                      .map((game) => (
                        <div 
                          key={game.id}
                          onClick={() => {
                            setSelectedGame(game);
                            setActiveTab('search');
                          }}
                          className="bg-slate-900/30 hover:bg-slate-900/60 border border-slate-850 hover:border-slate-700/60 rounded-xl p-4 transition-all flex flex-col justify-between cursor-pointer relative group overflow-hidden"
                        >
                          <div>
                            {/* Visual screenshot backdrop placeholder */}
                            <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-slate-950 border border-slate-850 mb-3">
                              {game.screenshotUrl ? (
                                <img 
                                  src={game.screenshotUrl} 
                                  alt={game.title} 
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <div className="absolute inset-0 bg-indigo-950/10 text-indigo-400 font-mono text-xs flex items-center justify-center">
                                  CORE PLATFORM SCREEN
                                </div>
                              )}
                              <span className="absolute top-2 left-2 bg-slate-950/90 text-indigo-300 border border-indigo-900/40 text-[8.5px] font-mono font-bold px-2 py-0.5 rounded shadow">
                                RELEASE: {game.releaseYear}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500 text-[9px] font-mono font-bold uppercase tracking-wider truncate">
                                {game.genre}
                              </span>
                              <span className="bg-emerald-950/50 text-emerald-400 border border-emerald-950/35 text-[9px] font-mono px-2 py-0.5 rounded font-bold">
                                {game.price || (game.isPaid ? "$59.99" : "Free")}
                              </span>
                            </div>

                            <h4 className="font-extrabold text-slate-100 text-sm mt-1.5 line-clamp-1 uppercase tracking-tight group-hover:text-indigo-400 transition-colors">
                              {game.title}
                            </h4>

                            <p className="text-slate-400 text-xs mt-1 font-mono text-[10.5px]">
                              Developer: <b>{game.developer}</b>
                            </p>
                          </div>

                          <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 mt-3 pt-2.5 border-t border-slate-900">
                            <span>⭐ RATING: <b className="text-slate-205">{game.rating}/10</b></span>
                            <span className="text-indigo-400 hover:text-indigo-305 font-bold uppercase select-none flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                              GET CODE &rarr;
                            </span>
                          </div>
                        </div>
                    ))}
                  </div>
                </div>

                {/* ======= LIKED GAMES DEALS & SPECIAL VAULT ======= */}
                {likedGames.length > 0 && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-lg animate-fade-in-down">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <div className="space-y-0.5">
                        <h3 className="text-xs font-black text-rose-450 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                          ❤️ SAVED GATES & LICENSED DISCOUNTS VAULT
                        </h3>
                        <span className="text-[9px] text-slate-500 font-mono block">
                          Instant download connections and live authorized store discount meters.
                        </span>
                      </div>
                      <span className="bg-rose-950/40 border border-rose-500/20 text-rose-400 font-mono text-[9px] font-black px-2.5 py-0.5 rounded uppercase tracking-wider">
                        {likedGames.length} TRACKED CORES
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {likedGames.map((game) => (
                        <div 
                          key={game.id} 
                          onClick={() => {
                            setSelectedGame(game);
                            setActiveTab('search');
                          }}
                          className="bg-slate-950/70 border border-slate-850 hover:border-indigo-505 p-4 rounded-xl flex flex-col justify-between gap-3 relative overflow-hidden group hover:-translate-y-0.5 transition-all cursor-pointer"
                        >
                          {/* Screenshot background subtle watermark accent */}
                          {game.screenshotUrl && (
                            <div 
                              className="absolute right-0 top-0 bottom-0 w-1/3 opacity-15 pointer-events-none"
                              style={{ 
                                backgroundImage: `linear-gradient(to left, rgba(15, 23, 42, 0) 0%, rgba(15, 23, 42, 1) 100%), url('${game.screenshotUrl}')`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center'
                              }}
                            />
                          )}

                          <div className="min-w-0 z-10">
                            <span className="text-[8.5px] text-slate-550 font-mono font-bold uppercase tracking-wider block">
                              {game.genre}
                            </span>
                            <h4 className="font-extrabold text-slate-200 text-sm mt-0.5 uppercase tracking-tight group-hover:text-rose-400 transition-colors">
                              {game.title}
                            </h4>
                            <p className="text-[9.5px] text-slate-450 font-mono block mt-1">
                              MSRP: <b className="text-slate-300">{game.price || (game.isPaid ? "$59.99" : "Free")}</b> | dev: {game.developer}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 pt-2.5 border-t border-slate-900 z-10 flex-wrap">
                            {game.isPaid && game.discountDeals && game.discountDeals[0] ? (
                              <div className="bg-emerald-950/30 border border-emerald-500/25 text-emerald-400 text-[9px] font-mono px-2.5 py-1 rounded flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                BEST DEAL: {game.discountDeals[0].dealPrice} ({game.discountDeals[0].storeName})
                              </div>
                            ) : (
                              <div className="bg-cyan-950/20 border border-cyan-500/15 text-cyan-400 text-[9px] font-mono px-2 py-0.5 rounded">
                                free to play
                              </div>
                            )}

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLikeGame(game);
                              }}
                              className="ml-auto text-rose-500 hover:text-slate-500 text-xs p-1 cursor-pointer transition-colors"
                              title="Delete core from watch"
                            >
                              ❌
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Grid info section with feature explanations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  
                  {/* Suggestion explanation */}
                  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 flex gap-4">
                    <div className="w-12 h-12 rounded-lg bg-indigo-950/20 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                      <Brain className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-white text-xs uppercase tracking-wider">Gamer Matchmaker Intelligence</h4>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                        Complete your gaming persona profiles, input custom preferences like design or goals, and let our custom Gemini algorithm build customized matchmaking sheets. Perfect for finding your next gaming addiction.
                      </p>
                    </div>
                  </div>

                  {/* Search description */}
                  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 flex gap-4">
                    <div className="w-12 h-12 rounded-lg bg-indigo-950/20 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                      <Search className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-white text-xs uppercase tracking-wider">Semantic Game Search Engine</h4>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                        Unleash the full knowledge grid. Query any video game in history. If our offline local databases do not have it matched, choose deep AI search to fetch real developer facts, genres, ratings, and platforms.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dashboard bottom community news feed */}
                <div className="border border-slate-800 rounded-xl bg-slate-900/50 p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="font-sans font-black text-white flex items-center gap-2 text-sm uppercase tracking-wider">
                      <Flame className={`w-5 h-5 ${activeTheme.textActive} animate-pulse`} /> TODAY'S TRENDING GAMING DISPATCH
                    </span>
                    <span className="bg-slate-950 py-1 px-3.5 text-emerald-400 text-[10px] font-mono font-bold rounded border border-slate-850 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" /> LIVE AGENT TICKER
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {TRENDING_NEWS_STORIES.map((story) => (
                      <div 
                        key={story.id}
                        onClick={() => {
                          playSound('click');
                          setSelectedNews(story);
                        }}
                        onMouseEnter={() => playSound('hover')}
                        className={`bg-slate-950 p-4 rounded-xl border ${activeTheme.borderAccent} transition-all cursor-pointer flex gap-4 group hover:bg-slate-950/80`}
                      >
                        <div className="w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-slate-900 border border-slate-800">
                          <img 
                            src={story.imageUrl} 
                            alt={story.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between text-[8px] font-mono font-bold">
                              <span className={`bg-slate-900 border ${activeTheme.borderAccent} ${activeTheme.textActive} px-2.5 py-0.5 rounded-full`}>
                                {story.category}
                              </span>
                              <span className="text-slate-450">{story.views}</span>
                            </div>
                            <h4 className={`font-bold text-slate-200 text-xs mt-1.5 line-clamp-2 uppercase tracking-tight group-hover:${activeTheme.textActive} transition-all leading-snug`}>
                              {story.title}
                            </h4>
                          </div>
                          <span className={`text-[9px] font-mono ${activeTheme.textActive} font-bold tracking-wider mt-1.5 uppercase flex items-center gap-1`}>
                            READ FULL WIRE &rarr;
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

            {/* ======= TAB 5: CENTRAL SETTINGS & IDENTITY MANAGER === */}
            {activeTab === 'settings' && (
              <motion.div
                key="settings-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-5 flex-1"
              >
                {/* Profile Customizer Suite */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-600/10 to-transparent rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
                    <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2 font-sans md:text-base">
                        ⚙️ IDENTITY RECONFIGURATION ROOM
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 font-mono">
                        Console authority to update your alias handle, vector telemetry, and unlocked accolades.
                      </p>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-2.5 py-1 rounded">
                      CORE DECK 1
                    </span>
                  </div>

                  {/* Form fields */}
                  <div className="space-y-6">
                    
                    {/* Double col layout */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Left: General Specs */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-[10px] text-slate-400 font-mono block uppercase font-bold tracking-wider mb-2">
                            ALIAS HANDLE (NICKNAME)
                          </label>
                          <input 
                            type="text" 
                            value={profile.nickname}
                            onChange={(e) => updateProfile({ nickname: e.target.value })}
                            maxLength={18}
                            className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-100 rounded p-3 focus:outline-none focus:ring-1 focus:ring-indigo-550 font-mono transition-all font-bold"
                            placeholder="Enter awesome gaming handle..."
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 font-mono block uppercase font-bold tracking-wider mb-2">
                            FAVORITE CONSOLE / NETWORK
                          </label>
                          <select 
                            value={profile.favoritePlatform}
                            onChange={(e) => updateProfile({ favoritePlatform: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 rounded p-3 focus:outline-none focus:ring-1 focus:ring-indigo-505 text-xs font-mono text-slate-300 transition-all cursor-pointer"
                          >
                            <option value="PC">🖥️ PC Master Deck</option>
                            <option value="PlayStation 5">🎮 PlayStation 5 Station</option>
                            <option value="Xbox Series X/S">💚 Xbox Series Console</option>
                            <option value="Nintendo Switch">🔴 Nintendo Switch Handheld</option>
                            <option value="iOS / Android">📱 Mobile Native Engine</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-404 font-mono block uppercase font-bold tracking-wider mb-2">
                            GAMER INTENSITY CORE
                          </label>
                          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono tracking-wider font-bold">
                            {['Casual', 'Hardcore', 'Competitive', 'Relaxed'].map((intensity) => (
                              <button
                                key={intensity}
                                onClick={() => updateProfile({ playStyle: intensity as any })}
                                className={`py-2.5 px-3 rounded transition-all border text-center cursor-pointer ${profile.playStyle === intensity ? 'bg-indigo-600 text-white border-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.3)] font-black' : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'}`}
                              >
                                {intensity}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Avatar custom choices */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-[10px] text-slate-400 font-mono block uppercase font-bold tracking-wider mb-2">
                            CUSTOM AVATAR IMAGE URL
                          </label>
                          <input 
                            type="text" 
                            value={profile.avatarUrl || ''}
                            onChange={(e) => updateProfile({ avatarUrl: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-100 rounded p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono transition-all"
                            placeholder="e.g. https://images.unsplash.com/photo-..."
                          />
                        </div>

                        {/* Presets visual list */}
                        <div>
                          <label className="text-[10px] text-slate-400 font-mono block uppercase font-bold tracking-wider mb-2">
                            OR QUICK SELECT GAMER COVER PRESETS
                          </label>
                          <div className="grid grid-cols-5 gap-2">
                            {[
                              { name: 'Cyberpunk', url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=150' },
                              { name: 'Mech Aviator', url: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&q=80&w=150' },
                              { name: 'Arcade Player', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=150' },
                              { name: 'Gamer Rig', url: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&q=80&w=150' },
                              { name: 'Joystick', url: 'https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?auto=format&fit=crop&q=80&w=150' }
                            ].map((preset) => (
                              <button
                                key={preset.name}
                                type="button"
                                onClick={() => updateProfile({ avatarUrl: preset.url })}
                                className={`relative rounded-lg overflow-hidden aspect-square border-2 transition-all group cursor-pointer ${profile.avatarUrl === preset.url ? 'border-indigo-500 scale-105 shadow-[0_0_8px_rgba(79,70,229,0.5)]' : 'border-slate-800 opacity-60 hover:opacity-100'}`}
                                title={preset.name}
                              >
                                <img 
                                  src={preset.url} 
                                  alt={preset.name} 
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-slate-950/50 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <span className="text-[7.5px] font-mono text-white tracking-widest leading-none p-1 block uppercase">CHOOSE</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 font-mono block uppercase font-bold tracking-wider mb-2">
                            AVATAR THEME BACKING COLOR (IF NO IMAGE LINKED)
                          </label>
                          <div className="flex gap-2 p-1.5 bg-slate-950 rounded border border-slate-800 overflow-x-auto pb-2">
                            {[
                              'bg-violet-600', 'bg-rose-500', 'bg-emerald-500', 
                              'bg-cyan-500', 'bg-amber-500', 'bg-indigo-600', 
                              'bg-fuchsia-600', 'bg-teal-500'
                            ].map((color) => (
                              <button
                                key={color}
                                type="button"
                                onClick={() => updateProfile({ avatarColor: color })}
                                className={`w-8 h-8 rounded-full shrink-0 transition-all cursor-pointer ${color} ${profile.avatarColor === color ? 'ring-2 ring-white scale-110 shadow-lg' : 'opacity-60 hover:opacity-100'}`}
                              />
                            ))}
                          </div>
                        </div>

                      </div>

                    </div>

                    {/* Biographies and accolades textareas */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-[10px] text-slate-400 font-mono block uppercase font-bold tracking-wider">
                            PLAYER BIOGRAPHY / DECK BIO
                          </label>
                          <span className="text-[9px] text-slate-500 font-mono">CHARS CODES</span>
                        </div>
                        <textarea 
                          value={profile.description || ''}
                          onChange={(e) => updateProfile({ description: e.target.value })}
                          rows={4}
                          maxLength={350}
                          className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-100 rounded p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans transition-all leading-relaxed"
                          placeholder="Describe your gaming station specs, your favorite speedruns, or alignment priorities..."
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-[10px] text-slate-400 font-mono block uppercase font-bold tracking-wider flex items-center gap-1">
                            🏆 UNLOCKED TROPHIES & ENCOUNTERS (ONE PER LINE)
                          </label>
                          <span className="text-[9px] text-emerald-400 font-mono font-bold">TROPHY DECK</span>
                        </div>
                        <textarea 
                          value={profile.achievements || ''}
                          onChange={(e) => updateProfile({ achievements: e.target.value })}
                          rows={4}
                          placeholder="e.g.&#10;Completed Hollow Knight 112% (Steel Soul)&#10;Defeated Malenia with Solo Pot build&#10;Unlocked GTA V Master Criminal level"
                          className="w-full bg-slate-950 border border-slate-800 text-xs text-emerald-400 rounded p-3 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono transition-all leading-relaxed whitespace-pre-wrap"
                        />
                      </div>

                    </div>

                    {/* Companion Bot Preference Toggle Option */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 space-y-3 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <h4 className="text-xs text-white font-black uppercase font-sans tracking-wider flex items-center gap-1.5">
                            👾 SPARKY DETECTOR COMPANION BOT
                          </h4>
                          <p className="text-[10px] text-slate-400 font-mono">
                            Toggle the hovering, cursor-following automated robot pet. When enabled, Sparky tracks your cursor, reacts to hovers/clicks with cute cute synthesizers, and highlights deals!
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            updateProfile({ hideSparky: !profile.hideSparky });
                            playSound('click');
                          }}
                          className={`px-4 py-2 rounded-lg font-mono font-black text-[10px] uppercase tracking-wider transition-all select-none cursor-pointer border shrink-0 ${
                            profile.hideSparky
                              ? 'bg-slate-900 border-red-500/30 text-red-400 hover:border-red-400'
                              : 'bg-indigo-650 border-indigo-500 text-white shadow-[0_0_10px_rgba(99,102,241,0.4)] hover:bg-indigo-600 hover:scale-[1.02] active:scale-[0.98]'
                          }`}
                        >
                          {profile.hideSparky ? "⚠️ HIDDEN (CLICK TO RESTORE)" : "💫 ENABLED (CLICK TO DEACTIVATE)"}
                        </button>
                      </div>
                    </div>

                    {/* Submit Saved button */}
                    <div className="flex justify-between items-center bg-slate-950 p-4 rounded-xl border border-slate-850">
                      <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1.5 font-bold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-md animate-pulse" /> ALIAS CHANGES PERMANENTLY SAVED TO SYSTEM MEMORY
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileSavedToast(true);
                          setTimeout(() => setProfileSavedToast(false), 3000);
                        }}
                        className="bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white text-[10px] uppercase font-mono tracking-widest font-black py-2.5 px-6 rounded-lg transition-all shadow-[0_0_12px_rgba(16,185,129,0.25)] cursor-pointer"
                      >
                        💾 TEST ALIGNMENT
                      </button>
                    </div>

                  </div>
                </div>

                {/* Profile saved feedback popup */}
                {profileSavedToast && (
                  <div className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs font-mono font-bold text-center flex items-center justify-center gap-2 animate-fade-in-down shadow">
                    🏆 IDENTITY SYNERGY CONSOLE FULLY SYNCHRONIZED AND SECURED FOR MATCHMAKING CORES!
                  </div>
                )}

                {/* Wishlist Section */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-600/10 to-transparent rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 mb-5 gap-3">
                    <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2 font-sans md:text-base">
                        🔖 PLAYER PERSONAL WISHLIST CORES
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 font-mono">
                        Track upcoming purchases with authorized store discount indicators, real-time prices, and secured license deals.
                      </p>
                    </div>
                    <span className="bg-amber-950/40 border border-amber-500/20 text-amber-400 font-mono text-[9px] font-black px-2.5 py-1 rounded shrink-0 self-start sm:self-center">
                      {wishlistGames.length} TRACKED
                    </span>
                  </div>

                  {wishlistGames.length === 0 ? (
                    <div className="bg-slate-950/60 border border-slate-850 p-8 rounded-xl text-center space-y-4">
                      <div className="text-4xl text-amber-500">🎁</div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-300 text-xs uppercase font-mono tracking-wider">YOUR RETRIEVAL RETICULE IS EMPTY</h4>
                        <p className="text-slate-500 text-[11px] leading-relaxed max-w-md mx-auto">
                          You haven't added any games to your wishlist yet. Search for games in the catalog and click the <span className="text-amber-400">➕ (Wishlist)</span> icon to track live discounts here.
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('search')}
                        className="bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-500/30 text-indigo-300 font-mono text-[10px] uppercase font-black tracking-wider py-2 px-5 rounded-lg transition-all cursor-pointer"
                      >
                        🔍 SEARCH GAME CATALOG
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {wishlistGames.map((game) => {
                        const hasDiscount = game.isPaid && game.discountDeals && game.discountDeals.length > 0;
                        const bestDeal = hasDiscount ? game.discountDeals![0] : null;

                        return (
                          <div 
                            key={game.id}
                            className="bg-slate-950/80 border border-slate-850 hover:border-amber-500/30 rounded-xl p-4.5 flex flex-col justify-between gap-4 relative overflow-hidden group transition-all duration-305 hover:shadow-lg hover:shadow-amber-950/10"
                          >
                            {/* Accent badge glow on hover */}
                            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-amber-500/5 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                            
                            {/* Top info row */}
                            <div className="flex gap-3 items-start relative z-10">
                              {game.screenshotUrl && (
                                <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-800 shrink-0">
                                  <img 
                                    src={game.screenshotUrl} 
                                    alt={game.title} 
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                              )}
                              <div className="min-w-0">
                                <span className="text-[8px] font-mono text-indigo-400 font-extrabold uppercase tracking-widest">{game.genre}</span>
                                <h4 className="font-extrabold text-slate-100 text-xs md:text-sm truncate uppercase group-hover:text-amber-400 transition-colors">{game.title}</h4>
                                <span className="text-[9px] text-slate-400 font-mono block mt-0.5">MSRP: <b className="text-slate-300">{game.price || (game.isPaid ? "$59.99" : "Free")}</b></span>
                              </div>
                            </div>

                            {/* Discount Status Visual indicators */}
                            <div className="bg-slate-900 border border-slate-850/65 rounded-lg p-3 relative z-10 flex flex-col justify-center h-full min-h-[55px] gap-1">
                              {bestDeal ? (
                                <div className="flex items-center justify-between gap-2">
                                  <div className="space-y-0.5">
                                    <span className="text-[8px] font-mono block text-emerald-400 uppercase font-black tracking-wider leading-none">⚡ DISCOUNT ACTIVE ({bestDeal.storeName})</span>
                                    <div className="flex items-baseline gap-1.5 mt-0.5">
                                      <span className="text-emerald-400 font-mono font-black text-xs md:text-sm">{bestDeal.dealPrice}</span>
                                      <span className="text-[9px] text-slate-500 line-through font-mono">{bestDeal.originalPrice}</span>
                                    </div>
                                  </div>
                                  <span className="text-[9px] font-mono font-black text-emerald-400 bg-emerald-950/60 border border-emerald-500/25 px-2 py-1 rounded">
                                    -{bestDeal.discountPercent} OFF
                                  </span>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between text-slate-400 text-[10px] font-mono">
                                  <span>No current promotional deals</span>
                                  <span className="text-[8px] text-slate-500 font-bold uppercase">Standard Catalog Price</span>
                                </div>
                              )}
                            </div>

                            {/* Interactive actions for wishlist item */}
                            <div className="flex items-center justify-between border-t border-slate-900 pt-3 relative z-10 text-[10px] font-mono">
                              <button 
                                onClick={() => {
                                  setSelectedGame(game);
                                  setActiveTab('search');
                                }}
                                className="text-slate-400 hover:text-white transition-colors duration-150 uppercase font-bold flex items-center gap-1 cursor-pointer"
                              >
                                View Code Profile →
                              </button>
                              
                              <div className="flex items-center gap-3">
                                {bestDeal && (
                                  <a
                                    href={bestDeal.purchaseUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[9px] font-black px-3 py-1.5 rounded uppercase tracking-wider transition-none shadow-sm cursor-pointer"
                                  >
                                    Get Deal
                                  </a>
                                )}
                                <button
                                  onClick={() => toggleWishlistGame(game)}
                                  className="text-rose-500 hover:text-rose-400 transition-colors uppercase font-bold py-1 cursor-pointer"
                                  title="Remove game from wishlist"
                                >
                                  ✖ Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ======= TAB 2: EXPLORER GAME SEARCH ENGINE ======= */}
            {activeTab === 'search' && (
              <motion.div
                key="search-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-5 flex-1"
              >
                {/* Search query box */}
                <div 
                  ref={searchContainerRef}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm relative"
                >
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 font-sans flex items-center gap-2 select-none">
                    <Sparkles className="w-4 h-4 text-indigo-400" /> Semantic Interactive Search Engine & Live Suggester
                  </h3>
                  
                  <div className="flex gap-2 relative">
                    <div className="relative flex-grow">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="text" 
                        value={searchQuery}
                        onFocus={() => setShowSuggestions(true)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            const suggestions = getAutocompleteSuggestions(searchQuery);
                            if (suggestions.length > 0 && suggestions[0].title.toLowerCase() === searchQuery.trim().toLowerCase()) {
                              // If exact match exists, just trigger details immediately
                              const matched = suggestions[0];
                              setSearchQuery(matched.title);
                              setSelectedGame(matched);
                              setSearchResults([matched]);
                              setShowSuggestions(false);
                            } else {
                              // Automatically trigger AI search when user presses Enter!
                              handleAISearch(searchQuery);
                              setShowSuggestions(false);
                            }
                          }
                        }}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setShowSuggestions(true);
                        }}
                        placeholder="Search about any game (e.g. Witcher 3, Hades, Tetris, Portal, GTA V...)"
                        className="w-full bg-slate-950 border border-slate-800 focus:ring-1 focus:ring-indigo-500 rounded py-2.5 pl-10 pr-4 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-all font-mono"
                      />

                      {/* Live Auto-Autocomplete & Game Previews suggestions dropdown container floating panel */}
                      {showSuggestions && searchQuery.trim() !== '' && (
                        <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-950 border border-slate-800/95 rounded-xl shadow-2xl p-2 z-50 max-h-[380px] overflow-y-auto space-y-1.5 backdrop-blur-xl">
                          <div className="px-2.5 py-1 border-b border-slate-900 text-[10px] font-mono text-slate-500 font-bold uppercase tracking-widest flex items-center justify-between">
                            <span>Live Game Previews</span>
                            <span className="text-[9px] text-indigo-455">Match priorities on top ⚡</span>
                          </div>

                          {(() => {
                            const suggestions = getAutocompleteSuggestions(searchQuery);
                            if (suggestions.length === 0) {
                              return (
                                <div className="px-3 py-4 text-center text-slate-500 space-y-1 select-none">
                                  <p className="text-[10.5px]">No matching library records found.</p>
                                  <p className="text-[9px] font-mono text-slate-600">Unregistered locally. Search with AI below!</p>
                                </div>
                              );
                            }

                            return suggestions.map((game) => (
                              <div
                                key={`suggest-${game.id}`}
                                onClick={() => {
                                  setSearchQuery(game.title);
                                  setSelectedGame(game);
                                  setSearchResults([game]);
                                  setShowSuggestions(false);
                                  playSound('success');
                                }}
                                className="group flex items-center justify-between gap-3.5 p-2 rounded-lg bg-slate-900/40 hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all cursor-pointer text-left"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  {game.screenshotUrl ? (
                                    <img
                                      src={game.screenshotUrl}
                                      alt={game.title}
                                      referrerPolicy="no-referrer"
                                      className="w-12 h-7.5 rounded object-cover border border-slate-850 shrink-0 group-hover:scale-105 transition-transform duration-150"
                                      onError={(e) => {
                                        (e.target as HTMLElement).style.display = 'none';
                                      }}
                                    />
                                  ) : (
                                    <div className="w-12 h-7.5 rounded bg-slate-800 shrink-0 flex items-center justify-center font-bold text-[8px] text-slate-500">
                                      PREV
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <h5 className="font-extrabold text-[12px] text-slate-200 group-hover:text-white truncate transition-colors leading-tight">
                                      {game.title}
                                    </h5>
                                    <div className="flex items-center gap-1.5 text-[9px] text-slate-400 mt-0.5 font-mono truncate">
                                      <span className="bg-slate-950/60 text-slate-400 px-1 py-0.2 rounded border border-slate-900 text-[8.5px]">
                                        {game.genre}
                                      </span>
                                      <span>•</span>
                                      <span className="truncate">{game.developer} ({game.releaseYear})</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="text-right shrink-0 flex items-center gap-2 pr-1 select-none">
                                  <span className="text-[10px] text-amber-500 font-mono font-bold flex items-center gap-0.5">
                                    ⭐ {game.rating}
                                  </span>
                                </div>
                              </div>
                            ));
                          })()}

                          {/* Deep AI Search Escape hatch item */}
                          <div className="border-t border-slate-900 pt-1.5 mt-1">
                            <button
                              onClick={() => {
                                handleAISearch(searchQuery);
                                setShowSuggestions(false);
                                playSound('click');
                              }}
                              className="w-full py-2 px-3 bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-900/40 hover:border-indigo-500/50 text-indigo-300 hover:text-white rounded-lg flex items-center justify-between text-[10.5px] font-bold cursor-pointer transition-all group animate-pulse-subtle"
                            >
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-3.5 h-3.5 text-indigo-400 group-hover:animate-pulse" />
                                <span>Can't find it here? Pull "{searchQuery}" from Web via AI now</span>
                              </div>
                              <span className="text-[9px] font-mono bg-indigo-900 text-indigo-200 group-hover:text-white px-1.5 py-0.5 rounded uppercase">
                                SEARCH &rarr;
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Extended Search Action Button */}
                    <button
                      onClick={() => {
                        handleAISearch(searchQuery);
                        setShowSuggestions(false);
                      }}
                      disabled={searchingAI || !searchQuery.trim()}
                      className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-950/20 disabled:text-slate-500 text-white px-5 rounded text-xs font-bold transition-colors uppercase tracking-wider flex items-center gap-1.5 cursor-pointer text-center"
                    >
                      {searchingAI ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Fetching...
                        </>
                      ) : (
                        <>
                          <Search className="w-3.5 h-3.5" /> Search Game
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2.5 font-mono">
                    <p className="leading-none">
                      💡 If your game yields no local filter hits, type details and hit <b className="text-indigo-400">Enter</b> or click <b className="text-indigo-400">Search Game</b> to query the deep web!
                    </p>
                    <span className="text-slate-600 text-[8.5px] uppercase font-bold">Autocompleter Live ⚡</span>
                  </div>
                </div>

                {/* Error Banner */}
                {aiSearchError && (
                  <div className="bg-rose-950/20 text-rose-400 border border-rose-500/20 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{aiSearchError}</span>
                  </div>
                )}

                {/* Search Layout Grid - Left: Game lists, Right: Detailed Pane if selected */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  
                  {/* Left Column Game Cards */}
                  <div className={`${selectedGame ? 'lg:col-span-5' : 'lg:col-span-12'} space-y-3`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase font-bold">
                        INDEX MATCHES ({searchResults.length})
                      </span>
                    </div>

                    {searchResults.length === 0 ? (
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center space-y-2">
                        <Gamepad2 className="w-8 h-8 text-slate-600 mx-auto" />
                        <span className="block text-sm text-slate-400 font-black uppercase tracking-wider">No Games Found Matching the query</span>
                        <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                          Try typing a custom game name like "Metroid" or "God of War" and trigger the <b>Extended AI Search</b> to query Gemini!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                        {searchResults.map((game) => (
                          <div
                            key={game.id}
                            onClick={() => setSelectedGame(game)}
                            className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${selectedGame?.id === game.id ? 'bg-indigo-950/15 border-indigo-500/50 shadow shadow-indigo-950/40' : 'bg-slate-900/60 border-slate-808 hover:border-slate-700'}`}
                          >
                            <div className="min-w-0">
                              <span className="text-[9px] text-slate-500 font-mono font-bold tracking-widest block uppercase">
                                {game.genre}
                              </span>
                              <h4 className="font-extrabold text-slate-100 text-sm truncate mt-1 tracking-tight uppercase">{game.title}</h4>
                              <span className="text-[10px] text-slate-400 font-mono truncate block mt-0.5">
                                {game.platforms[0]}{game.platforms.length > 1 ? ` + ${game.platforms.length - 1} platforms` : ''}
                              </span>
                            </div>
                            
                            <div className="text-right shrink-0">
                              <span className="bg-slate-950 border border-slate-800 text-amber-500 text-[10px] font-mono px-2 py-0.5 rounded flex items-center gap-1 select-none font-bold">
                                <Star className="w-3.5 h-3.5 fill-amber-500 shrink-0" /> {game.rating}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right Column Detail view container */}
                  {selectedGame && (() => {
                    const isTranslated = translatedGameId === selectedGame.id && translatedGameData;
                    const gameTitle = isTranslated ? translatedGameData.title : selectedGame.title;
                    const gameDesc = isTranslated ? translatedGameData.description : selectedGame.description;
                    const gameFits = isTranslated ? translatedGameData.whyItFits : selectedGame.whyItFits;
                    const gameFeats = isTranslated ? translatedGameData.keyFeatures : selectedGame.keyFeatures;

                    // Compile all available screenshot links
                    const allScreenshots = [
                      selectedGame.screenshotUrl,
                      ...(selectedGame.screenshots || [])
                    ].filter(Boolean) as string[];

                    // Calculated stats
                    const isRpgOrStrategy = /rpg|strategy|adventure|simulation|tactical/i.test(selectedGame.genre);
                    const playLength = isRpgOrStrategy ? "35 - 75 Hours (Story) / 120+ Hours (100%)" : "8 - 18 Hours (Story) / 35+ Hours (100%)";
                    const systemSpecsMin = isRpgOrStrategy 
                      ? "CPU: Intel Core i5-8400 / RAM: 12GB / GPU: NVIDIA GTX 1070 or AMD RX 580" 
                      : "CPU: Intel Core i5-6600 / RAM: 8GB / GPU: NVIDIA GTX 1050 Ti or AMD RX 560";
                    const systemSpecsRec = isRpgOrStrategy 
                      ? "CPU: Intel Core i7-10700K / RAM: 16GB / GPU: NVIDIA RTX 3060 Ti or RX 6700 XT" 
                      : "CPU: Intel Core i7-9700K / RAM: 16GB / GPU: NVIDIA RTX 2060 or RX 5700";
                    const ageRating = /cyberpunk|elden|baldurs|gta|diablo|witcher/i.test(selectedGame.title) 
                      ? "PEGI 18+ (MATURE / VIOLENCE, COARSE LANGUAGE)" 
                      : "PEGI 12+ (TEEN / FANTASY VIOLENCE)";
                    const concurrencyCount = Math.floor((selectedGame.rating * 16301) + (selectedGame.releaseYear ? parseInt(selectedGame.releaseYear) : 2024) * 1.5);

                    return (
                      <div className="lg:col-span-7">
                        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden relative shadow-2xl space-y-4">
                          
                          {/* Dynamic Gameplay Shot Backdrop overlay */}
                          <div 
                            className="p-6 relative overflow-hidden min-h-[180px] flex flex-col justify-end bg-slate-950 transition-all duration-300"
                            style={{ 
                              backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.2) 0%, rgba(15, 23, 42, 0.95) 100%), url('${activeImageOverride || selectedGame.screenshotUrl || "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop"}')`, 
                              backgroundSize: 'cover', 
                              backgroundPosition: 'center' 
                            }}
                          >
                            <div className="absolute top-4 right-4 flex gap-2 z-20">
                              {/* On-demand translation helper */}
                              <button
                                onClick={() => handleTranslateGame(selectedGame)}
                                disabled={isTranslatingGame}
                                className={`px-2.5 py-1.5 rounded-lg text-[9px] font-mono font-black uppercase tracking-wider flex items-center gap-1 transition-all backdrop-blur-md border ${
                                  isTranslated 
                                    ? 'bg-indigo-950/90 text-indigo-450 border-indigo-500/40' 
                                    : 'bg-slate-950/80 hover:bg-slate-900/90 text-slate-300 border-slate-800'
                                }`}
                                title="Translate this game's specifications instantly"
                              >
                                {isTranslatingGame ? (
                                  <>
                                    <RefreshCw className="w-3 h-3 animate-spin text-indigo-400" /> Translating...
                                  </>
                                ) : isTranslated ? (
                                  <>
                                    🌐 Translated ({LANGUAGES.find(l => l.code === globalLanguage)?.name || globalLanguage})
                                  </>
                                ) : (
                                  <>
                                    🌐 Translate Details
                                  </>
                                )}
                              </button>

                              {/* Like & Favorite Indicator Toggle */}
                              <button
                                onClick={() => toggleLikeGame(selectedGame)}
                                className={`p-2 rounded-full cursor-pointer backdrop-blur-md transition-all border shadow ${
                                  likedGames.some(g => g.id === selectedGame.id)
                                    ? 'bg-rose-950/80 text-rose-450 border-rose-500/40 scale-105 active:scale-95'
                                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900'
                                }`}
                                title={likedGames.some(g => g.id === selectedGame.id) ? "Unlike Game" : "Like/Favorite Game"}
                              >
                                <span className="text-sm font-bold block leading-none">
                                  {likedGames.some(g => g.id === selectedGame.id) ? '❤️' : '🤍'}
                                </span>
                              </button>

                              {/* Wishlist Toggle Button */}
                              <button
                                onClick={() => toggleWishlistGame(selectedGame)}
                                className={`p-2 rounded-full cursor-pointer backdrop-blur-md transition-all border shadow ${
                                  wishlistGames.some(g => g.id === selectedGame.id)
                                    ? 'bg-amber-950/80 text-amber-450 border-amber-500/40 scale-105 active:scale-95'
                                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900'
                                }`}
                                title={wishlistGames.some(g => g.id === selectedGame.id) ? "Remove from Wishlist" : "Add to Wishlist for Future Purchase"}
                              >
                                <span className="text-sm font-bold block leading-none">
                                  {wishlistGames.some(g => g.id === selectedGame.id) ? '🔖' : '➕'}
                                </span>
                              </button>
                            </div>
                            
                            <div className="relative z-10 space-y-1">
                              <span className="bg-indigo-600 border border-indigo-400/20 text-white text-[9px] font-mono tracking-widest uppercase px-2 py-0.5 rounded font-bold">
                                {selectedGame.genre}
                              </span>
                              <h3 className="text-2xl font-black text-white tracking-tight leading-none uppercase font-sans drop-shadow-md">
                                {gameTitle}
                              </h3>
                              <p className="text-xs text-slate-300 font-mono font-bold uppercase tracking-wide drop-shadow-sm">
                                Developer: {selectedGame.developer} / Year: {selectedGame.releaseYear}
                              </p>
                            </div>
                          </div>

                          {/* SCREENSHOTS VAULT GALLERY - Interactive selector */}
                          {allScreenshots.length > 0 && (
                            <div className="px-5 space-y-1.5">
                              <span className="text-indigo-400 text-[8.5px] font-mono tracking-widest uppercase block font-extrabold">
                                📷 Interactive Screenshots & Key Art Gallery
                              </span>
                              <div className="flex gap-2 pb-1 overflow-x-auto scrollbar-thin scrollbar-thumb-indigo-900 scrollbar-track-slate-950">
                                {allScreenshots.map((url, idx) => {
                                  const isActiveImg = activeImageOverride === url || (!activeImageOverride && idx === 0);
                                  return (
                                    <button
                                      key={idx}
                                      onClick={() => setActiveImageOverride(url)}
                                      className={`relative h-12 w-20 shrink-0 rounded border overflow-hidden transition-all duration-200 ${
                                        isActiveImg ? 'border-indigo-500 ring-2 ring-indigo-500 scale-105 shadow-md shadow-indigo-950/60' : 'border-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
                                      }`}
                                    >
                                      <img 
                                        src={url} 
                                        alt={`${selectedGame.title} Gameplay Screenshot ${idx + 1}`} 
                                        className="w-full h-full object-cover"
                                        referrerPolicy="no-referrer"
                                      />
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Interactive Direct CTA Download Row */}
                          <div className="px-5 py-2.5 bg-slate-950/65 border-y border-slate-850/50 flex flex-wrap gap-2.5 items-center justify-between text-xs">
                            <div className="space-y-0.5">
                              <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block font-bold">CURRENT CATALOG MSRP</span>
                              <span className="font-extrabold text-slate-250 font-mono text-[13px] flex items-center gap-1.5">
                                🎫 {selectedGame.price || (selectedGame.isPaid ? "$59.99" : "Free-to-Play")}
                              </span>
                            </div>

                            <div className="flex gap-2.5">
                              {selectedGame.officialSite && (
                                <a
                                  href={selectedGame.officialSite}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-black text-[10px] px-4 py-2 rounded uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-[0_0_12px_rgba(79,70,229,0.3)]"
                                >
                                  🎯 GET OFFICAL CORE
                                </a>
                              )}
                            </div>
                          </div>

                          {/* Description and metadata specifics */}
                          <div className="p-5 pt-0 space-y-5">
                            <div>
                              <span className="text-slate-500 text-[9px] font-mono tracking-widest uppercase block mb-1 font-bold">
                                Overview Description
                              </span>
                              <p className="text-slate-300 text-xs leading-relaxed italic border-l-2 border-indigo-500/30 pl-3">
                                "{gameDesc}"
                              </p>
                            </div>

                            {/* SYSTEM GAMEPLAY TRAILER DECK */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-500 text-[9px] font-mono tracking-widest uppercase block font-bold">
                                  🎬 BROADCAST REEL & TRAILER
                                </span>
                                <a
                                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(selectedGame.title + ' Official Game Trailer')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[9.5px] font-mono text-red-400 hover:text-red-300 transition-colors uppercase font-black flex items-center gap-1"
                                  title="Open YouTube Official Search results in a new tab"
                                >
                                  Watch on YouTube ↗
                                </a>
                              </div>
                              <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-800 bg-slate-950/95 shadow group">
                                <iframe
                                  src={`https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(selectedGame.title + ' Official Game Trailer')}`}
                                  title={`${selectedGame.title} Cinematic Trailer`}
                                  className="absolute top-0 left-0 w-full h-full border-0"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                  referrerPolicy="no-referrer"
                                />
                                
                                {/* Absolute Overlay on Hover/Focus to easily access video directly in case embed gets blocked */}
                                <div className="absolute bottom-3 right-3 z-30 opacity-90 group-hover:opacity-100 transition-opacity">
                                  <a
                                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(selectedGame.title + ' Official Game Trailer')}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-red-650 hover:bg-red-600 border border-red-500/30 text-white font-mono text-[9px] font-black px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all inline-flex items-center gap-1 shadow-md shadow-slate-950/80 cursor-pointer"
                                  >
                                    📺 WATCH VIA YOUTUBE DIRECT
                                  </a>
                                </div>
                              </div>
                              <div className="flex justify-between items-center text-[8px] text-slate-500 font-mono px-0.5 uppercase">
                                <span>
                                  * TRANSMITTING SYSTEM STREAM LINK FOR "{selectedGame.title.toUpperCase()}"
                                </span>
                                <a
                                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(selectedGame.title + ' Official Game Trailer')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline text-indigo-400 hover:text-indigo-300"
                                >
                                  Try Direct Search Query
                                </a>
                              </div>
                            </div>

                            {/* MORE DETAILS ABOUT THE GAMES SECTION */}
                            <div className="bg-slate-950/50 rounded-xl border border-slate-800 p-4 space-y-3">
                              <h4 className="text-[10px] font-black text-indigo-400 font-mono uppercase tracking-widest border-b border-slate-900 pb-1.5">
                                📋 Advanced Technical Metadata Specs
                              </h4>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[11px] font-sans">
                                <div className="space-y-0.5">
                                  <span className="text-[8.5px] font-mono text-slate-505 block uppercase tracking-wider font-extrabold text-slate-500">Live Server Presence:</span>
                                  <span className="text-emerald-400 font-mono font-bold flex items-center gap-1.5 uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                                    {concurrencyCount.toLocaleString()} Gamers Active Live
                                  </span>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[8.5px] font-mono text-slate-505 block uppercase tracking-wider font-extrabold text-slate-500">Average Play Duration:</span>
                                  <span className="text-slate-300 font-bold block">{playLength}</span>
                                </div>
                                <div className="space-y-0.5 sm:col-span-2">
                                  <span className="text-[8.5px] font-mono text-slate-505 block uppercase tracking-wider font-extrabold text-slate-500">Content Age Rating:</span>
                                  <span className="text-indigo-300 font-bold font-mono text-[10px] block uppercase">{ageRating}</span>
                                </div>
                                <div className="space-y-0.5 sm:col-span-2 border-t border-slate-900 pt-2">
                                  <span className="text-[8.5px] font-mono text-indigo-455 block uppercase tracking-wider font-extrabold text-indigo-400/80">Minimum Game System requirements:</span>
                                  <p className="text-slate-400 text-[10px] font-mono italic leading-tight">{systemSpecsMin}</p>
                                </div>
                                <div className="space-y-0.5 sm:col-span-2">
                                  <span className="text-[8.5px] font-mono text-indigo-455 block uppercase tracking-wider font-extrabold text-indigo-400/80">Recommended Game System requirements:</span>
                                  <p className="text-slate-300 text-[10px] font-mono leading-tight">{systemSpecsRec}</p>
                                </div>
                              </div>
                            </div>

                            {/* Key items features */}
                            <div>
                              <span className="text-slate-500 text-[9px] font-mono tracking-widest uppercase block mb-2.5 font-bold">
                                Key Features
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                {gameFeats.map((feat, i) => (
                                  <div key={i} className="flex items-center gap-1.5 text-slate-350 bg-slate-950 border border-slate-850 py-1.5 px-3 rounded font-mono text-[10px] uppercase tracking-wide">
                                    <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                    <span className="truncate">{feat}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Platforms and extra details */}
                            <div className="border-t border-slate-850 pt-4 flex flex-wrap gap-5 justify-between">
                              <div>
                                <span className="text-slate-500 text-[9px] font-mono tracking-widest uppercase block mb-1.5 font-bold">
                                  Platforms
                                  </span>
                                <div className="flex flex-wrap gap-1">
                                  {selectedGame.platforms.map((p, i) => (
                                    <span key={i} className="bg-slate-950 text-slate-300 text-[9px] font-mono px-2 py-0.5 rounded border border-slate-850 uppercase tracking-widest font-bold">
                                      {p}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div className="text-right">
                                <span className="text-slate-500 text-[9px] font-mono tracking-widest uppercase block mb-1.5 font-bold">
                                  Average Score Rating
                                </span>
                                <span className="text-xl font-black font-mono text-amber-400 flex items-center gap-1 justify-end">
                                  <Star className="w-5 h-5 fill-amber-400" /> {selectedGame.rating}/10
                                </span>
                              </div>
                            </div>

                            {/* THEMED DISCOUNT FINDER CONSOLE */}
                            {selectedGame.isPaid || (selectedGame.discountDeals && selectedGame.discountDeals.length > 0) ? (
                              <div className="bg-slate-950 border border-emerald-500/20 rounded-xl p-4.5 space-y-3.5">
                                <div className="flex items-center justify-between border-b border-emerald-950/40 pb-2">
                                  <div className="space-y-0.5">
                                    <span className="text-[9.5px] font-mono text-emerald-400 uppercase tracking-widest font-black block">
                                      🛡️ LICENSED STORE DEAL CORES
                                    </span>
                                    <span className="text-[8.5px] text-slate-500 font-sans block">
                                      Excluding key resellers to secure clean player registrations.
                                    </span>
                                  </div>
                                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/50 border border-emerald-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">
                                    ACTIVE SECURE PRICE MATCH
                                  </span>
                                </div>

                                <div className="space-y-2">
                                  {selectedGame.discountDeals && selectedGame.discountDeals.length > 0 ? (
                                    selectedGame.discountDeals.map((deal, idx) => (
                                      <div 
                                        key={idx} 
                                        className="bg-slate-900/60 border border-slate-850 rounded-lg p-3 flex items-center justify-between gap-3 text-xs hover:border-emerald-500/25 transition-colors"
                                      >
                                        <div>
                                          <h5 className="font-extrabold text-slate-100 flex items-center gap-1.5 uppercase font-sans">
                                            🎮 {deal.storeName}
                                            <span className="text-[8px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-1 py-0.5 rounded font-black">
                                              -{deal.discountPercent} OFF
                                            </span>
                                          </h5>
                                          <p className="text-[9px] text-slate-500 font-mono mt-1">
                                            Deal Price: <b className="text-emerald-400">{deal.dealPrice}</b> / List: <b className="line-through">{deal.originalPrice}</b> (Saved {deal.savings})
                                          </p>
                                        </div>
                                        <a
                                          href={deal.purchaseUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[9px] font-black px-3.5 py-1.5 rounded uppercase tracking-wider transition-colors shadow-sm"
                                        >
                                          BUY CORE &rarr;
                                        </a>
                                      </div>
                                    ))
                                  ) : (
                                    <div className="bg-slate-900 border border-indigo-900/25 p-3 rounded text-center">
                                      <p className="text-[10px] text-slate-400 leading-normal">
                                        Generating matching deals... Let's use the Steam global lookup for best discount matches:
                                      </p>
                                      <a
                                        href={`https://store.steampowered.com/search/?term=${encodeURIComponent(selectedGame.title)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block bg-slate-950 hover:bg-slate-850 hover:text-white text-slate-300 font-mono text-[9px] px-3.5 py-1.5 rounded border border-slate-850 mt-2 uppercase tracking-wider"
                                      >
                                        🔍 VIEW DEALS ON STEAM
                                      </a>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="bg-slate-950 border border-cyan-500/10 rounded-xl p-4 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <span className="text-[9px] font-mono text-cyan-405 uppercase tracking-widest font-black block">
                                    ⚡ OPTIMIZED ACCESS CORES
                                  </span>
                                  <p className="text-[10px] text-slate-400 font-sans mt-0.5 leading-normal">
                                    This core game is fully Free-to-Play, requiring no base license fees! Click Get Game to access installation directly.
                                  </p>
                                </div>
                                <span className="bg-cyan-950/20 border border-cyan-500/20 text-cyan-400 font-mono text-[9px] font-black px-2 py-1 rounded select-none tracking-widest shrink-0">
                                  NO PAY REQUIRED
                                </span>
                              </div>
                            )}

                            {/* Dynamic Match Suggestion Rationale */}
                            {gameFits && (
                              <div className="bg-indigo-950/15 border border-indigo-500/20 p-4 rounded-xl text-xs space-y-1">
                                <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase flex items-center gap-1.5 tracking-wider">
                                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Matchmaker Analysis:
                                </span>
                                <p className="text-slate-350 leading-relaxed italic pr-1.5 font-mono text-[11px]">
                                  "{gameFits}"
                                </p>
                                {selectedGame.matchScore && (
                                  <div className="text-right pt-2">
                                    <span className="font-mono text-[8px] tracking-widest bg-indigo-500/15 border border-indigo-500/25 text-indigo-300 py-0.5 px-2.5 rounded-full font-bold">
                                      MATCH COEFFICIENT: {selectedGame.matchScore}%
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  })()}

                </div>
              </motion.div>
            )}

            {/* ======= TAB 3: SYSTEM AI GAME MATCHMAKER ======= */}
            {activeTab === 'ai-suggest' && (
              <motion.div
                key="ai-suggest-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                {/* Intro Screen (Step 0) */}
                {quizStep === 0 && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center space-y-5 shadow-sm">
                    <div className="w-16 h-16 rounded-full bg-indigo-900/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto shadow-[0_0_12px_rgba(99,102,241,0.2)]">
                      <Brain className="w-8 h-8 animate-pulse" />
                    </div>
                    
                    <div className="max-w-md mx-auto">
                      <h3 className="text-lg font-black text-white uppercase tracking-wider font-sans">Gamer Persona Matchmaker</h3>
                      <p className="text-xs text-slate-400 mt-2.5 leading-relaxed">
                        Complete a dynamic 5-question psychology assessment to understand your core gaming motivations and behavior archetype, and specify your exact requirements to discover tailored game matches!
                      </p>
                    </div>

                    <div className="border-t border-slate-800 pt-5 max-w-sm mx-auto space-y-3.5">
                      <div className="bg-slate-950 border border-slate-850 rounded p-3 text-left flex items-start gap-3">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold text-slate-350 block uppercase tracking-wide">Identity Checked:</span>
                          <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase font-bold">{profile.nickname} ({profile.playStyle} on {profile.favoritePlatform})</span>
                        </div>
                      </div>

                      <button
                        onClick={() => setQuizStep(1)}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-3 rounded transition-colors shadow-[0_0_12px_rgba(79,70,229,0.2)] tracking-widest uppercase cursor-pointer"
                      >
                        Begin matchmaker assessments
                      </button>
                    </div>
                  </div>
                )}

                {/* Question screens (Step 1..5) */}
                {quizStep >= 1 && quizStep <= 5 && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 space-y-5 shadow-sm">
                    {/* Progress indicators bar */}
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                      <span className="text-xs text-slate-400 font-mono font-bold tracking-widest flex items-center gap-1.5 uppercase">
                        <Cpu className="w-4 h-4 text-indigo-400" /> Matchmaker Questionnaire
                      </span>
                      <span className="text-xs text-indigo-400 font-mono font-bold uppercase tracking-widest">
                        Step {quizStep} of 5
                      </span>
                    </div>

                    {/* Progress percentage bar */}
                    <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${(quizStep / 5) * 100}%` }}
                      />
                    </div>

                    {/* Active Question Title */}
                    <div className="py-1">
                      <h4 className="text-base font-bold text-slate-100 uppercase tracking-tight font-sans">
                        {QUIZ_QUESTIONS[quizStep - 1].text}
                      </h4>
                    </div>

                    {/* Multi option grids */}
                    <div className="space-y-2.5">
                      {QUIZ_QUESTIONS[quizStep - 1].options.map((opt, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setQuizAnswers(prev => ({ ...prev, [quizStep]: idx }));
                            if (quizStep < 5) {
                              setQuizStep(prev => prev + 1);
                            } else {
                              finalizeQuizAndNext();
                            }
                          }}
                          className="w-full bg-slate-950 hover:bg-indigo-950/15 hover:border-indigo-500/30 border border-slate-850 p-4 rounded text-left transition-all text-xs font-medium text-slate-300 hover:text-white flex justify-between items-center group cursor-pointer font-mono uppercase tracking-wide"
                        >
                          <span className="pr-4 leading-relaxed">{opt.text}</span>
                          <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 shrink-0 group-hover:translate-x-0.5 transition-all" />
                        </button>
                      ))}
                    </div>

                    {/* Back Option Button */}
                    <div className="pt-2 text-left">
                      <button 
                        onClick={() => setQuizStep(prev => prev - 1)}
                        className="text-slate-500 hover:text-slate-200 font-mono text-[10px] tracking-widest uppercase cursor-pointer font-bold"
                      >
                        ← BACK TO PREVIOUS
                      </button>
                    </div>
                  </div>
                )}

                {/* Additional custom textbox requirements (Step 6) */}
                {quizStep === 6 && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 md:p-6 space-y-4">
                    <div className="border-b border-slate-800 pb-3">
                      <h3 className="text-xs font-black text-white uppercase font-mono tracking-widest flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-400" /> Setup Custom Requirements
                      </h3>
                      <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-sans">
                        Personality profiling successful! Let's narrow it down with any specific requests you have.
                      </p>
                    </div>

                    <div className="space-y-4 pt-1">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block mb-2 font-mono uppercase tracking-wider">
                          Describe your current craving (Optional):
                        </label>
                        <textarea
                          rows={4}
                          value={customRequirements}
                          onChange={(e) => setCustomRequirements(e.target.value)}
                          placeholder="e.g. I want a game containing deep crafting mechanics, sci-fi theme, which forces me to manage battery power under survival stress, with excellent reviews..."
                          className="w-full bg-slate-950 border border-slate-850 focus:ring-1 focus:ring-indigo-500 text-xs text-slate-200 p-3.5 rounded focus:outline-none transition-all placeholder-slate-650 resize-none font-mono"
                        />
                      </div>

                      <div className="p-3.5 bg-indigo-950/20 border border-indigo-500/30 rounded mt-3 text-xs text-indigo-300 flex gap-3 text-left">
                        <Cpu className="w-5 h-5 shrink-0 mt-0.5 text-indigo-400" />
                        <p className="leading-relaxed font-sans text-xs">
                          Your response pattern will be processed alongside this specification. Our model evaluates semantic keys across database indices for matched targets.
                        </p>
                      </div>

                      <div className="flex gap-2.5 pt-2">
                        <button
                          onClick={() => setQuizStep(5)}
                          className="px-4 py-2.5 bg-slate-950 text-slate-400 hover:text-white text-xs font-bold rounded transition-colors border border-slate-820 hover:border-slate-720 cursor-pointer uppercase tracking-wider"
                        >
                          Modify Quiz
                        </button>
                        <button
                          onClick={handleRunMatchmaker}
                          disabled={matchmakingLoading}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-3 rounded transition-all shadow-[0_0_12px_rgba(79,70,229,0.25)] flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-widest"
                        >
                          {matchmakingLoading ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" /> Synthesizing Matches...
                            </>
                          ) : (
                            <>
                              <Zap className="w-4 h-4 text-amber-400" /> Execute AI Suggestion Match
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Matchmaker suggestions Results Dashboard (Step 7) */}
                {quizStep === 7 && matchmakingResult && (
                  <div className="space-y-6">
                    {/* Persona Archetype description card */}
                    <div className="bg-gradient-to-tr from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-500/20 rounded-xl p-5 relative overflow-hidden shadow">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl pointer-events-none" />
                      
                      <div className="flex items-start gap-4 text-left">
                        <div className="w-12 h-12 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-full flex items-center justify-center shrink-0 shadow-inner">
                          <Trophy className="w-6 h-6 animate-pulse" />
                        </div>
                        <div>
                          <span className="text-[9px] text-indigo-400 font-mono tracking-widest font-extrabold block uppercase">ARCHETYPE REVELATION</span>
                          <h3 className="text-xl font-black text-white leading-tight mt-1 uppercase font-sans">{matchmakingResult.archetypeTitle}</h3>
                          <p className="text-xs text-slate-300 leading-relaxed mt-2.5 italic">
                            "{matchmakingResult.archetypeDescription}"
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-slate-800 mt-4.5 pt-4 text-xs font-mono text-left">
                        <span className="text-slate-500 text-[9px] uppercase font-bold tracking-widest block mb-1">GENERAL MATCH ADVICE</span>
                        <p className="text-cyan-400 leading-relaxed">
                          {matchmakingResult.overallAdvice}
                        </p>
                      </div>
                    </div>

                    {/* SUGGESTED GAMES CARDS */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-sans justify-start">
                        <Sparkles className="w-4 h-4 text-indigo-400" /> Personalized AI Game Matches
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {matchmakingResult.suggestions.map((game: any, idx: number) => (
                          <div
                            key={game.id || idx}
                            onClick={() => {
                              setSelectedGame(game);
                              setActiveTab('search');
                            }}
                            className="bg-slate-900 border border-slate-800 hover:border-indigo-500/45 rounded-xl overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5 relative flex flex-col justify-between shadow-sm text-left"
                          >
                            <div>
                              {/* Header Backdrop banner styling */}
                              <div className={`p-4 bg-gradient-to-tr ${game.bannerColor ? game.bannerColor.replace('violet', 'indigo').replace('fuchsia', 'purple') : 'from-indigo-700 to-slate-900'} relative`}>
                                <div className="absolute inset-0 bg-black/45" />
                                <div className="absolute bottom-2 right-2 bg-indigo-600 text-white font-mono text-[9px] px-2 py-0.5 rounded font-black border border-indigo-500/20 shadow">
                                  {game.matchScore || 90}% Match
                                </div>
                                
                                <div className="relative z-10">
                                  <span className="text-white text-[9px] font-mono tracking-widest uppercase font-bold">
                                    {game.genre}
                                  </span>
                                  <h5 className="text-sm font-black text-white mt-1 leading-tight truncate uppercase font-sans">{game.title}</h5>
                                </div>
                              </div>

                              {/* Body summary */}
                              <div className="p-4 space-y-3">
                                <div>
                                  <p className="text-slate-450 text-xs line-clamp-3 leading-relaxed font-sans italic">
                                    "{game.description}"
                                  </p>
                                </div>

                                <div className="bg-slate-950 border border-slate-850 rounded p-2.5 mt-2">
                                  <span className="text-indigo-400 font-mono text-[9px] font-bold block uppercase mb-1 tracking-wider">
                                    Personalized Fit Index:
                                  </span>
                                  <p className="text-slate-350 text-[10px] leading-relaxed italic line-clamp-3 font-mono">
                                    "{game.whyItFits}"
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Platforms footer */}
                            <div className="px-4 pb-4 pt-2.5 border-t border-slate-850 text-left flex justify-between items-center bg-slate-950/40">
                              <span className="text-[10px] text-slate-500 font-mono uppercase font-bold">
                                Rating: <b className="text-amber-400">{game.rating}/10</b>
                              </span>
                              <span className="text-[8px] text-slate-450 font-mono tracking-wider overflow-hidden truncate max-w-[120px] uppercase">
                                {game.platforms.join(', ')}
                              </span>
                            </div>

                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Restart matchmaking */}
                    <div className="pt-2 text-center">
                      <button
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizStep(0);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-mono font-bold py-2.5 px-5 rounded transition-all border border-slate-800 hover:border-slate-700 cursor-pointer uppercase tracking-widest"
                      >
                        🔄 CLEAR RESULTS & RESTART ASSESSMENTS
                      </button>
                    </div>

                  </div>
                )}

              </motion.div>
            )}

            {/* ======= TAB 4: GLOBAL CHATTER LOUNGE ======= */}
            {activeTab === 'chat' && (
              <motion.div
                key="chat-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col min-h-0"
              >
                {!isJoinedChat ? (
                  /* Entry gate screen if not joined */
                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 text-center space-y-4 my-auto max-w-md mx-auto shadow-[0_0_20px_rgba(6,182,212,0.05)]">
                    <div className="w-14 h-14 bg-cyan-950/25 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto rounded-full shadow-[0_0_12px_rgba(34,211,238,0.2)]">
                      <MessageSquare className="w-7 h-7 animate-pulse" />
                    </div>
                    
                    <div>
                      <h3 className="text-base font-black text-white uppercase tracking-widest font-sans bg-gradient-to-r from-cyan-400 to-fuchsia-400 bg-clip-text text-transparent">Join Gamer Global Hub</h3>
                      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                        Step into our new multi-room chat deck where players discuss meta, list tactics, form guilds, and lock secure private suites with passcodes!
                      </p>
                    </div>
 
                    <div className="bg-slate-950 border border-slate-850 rounded p-3.5 text-left text-xs space-y-2.5 font-mono">
                      <div>
                        <label className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Your Active Nickname Name</label>
                        <span className="font-extrabold text-slate-200 text-sm block mt-0.5">{profile.nickname}</span>
                      </div>
                      <div>
                        <label className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Tag/Gamer Tag Role</label>
                        <span className="text-cyan-400 font-mono font-bold text-xs flex items-center gap-1.5 mt-0.5 uppercase tracking-wider">
                          <Trophy className="w-3.5 h-3.5 inline inline-block" /> {profile.currentArchetype || 'Casual Gamer'}
                        </span>
                      </div>
                    </div>
 
                    <div className="pt-2">
                      <button
                        onClick={() => {
                          setIsJoinedChat(true);
                          localStorage.setItem('has_joined_lounge', 'true');
                        }}
                        className="w-full bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 font-sans text-white text-xs font-black py-2.5 rounded transition-all cursor-pointer shadow-[0_0_15px_rgba(6,182,212,0.35)] uppercase tracking-widest"
                      >
                        Enter Connect Comm Deck
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Live Multi-room Lounge Tray */
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-[500px] lg:h-[600px] items-stretch">
                    
                    {/* LEFT SIDEBAR: Rooms Directory & Allies (col-span-12 on mobile, col-span-4 on lg) */}
                    <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden max-h-[350px] lg:max-h-full">
                      
                      {/* Social Tab switch bar */}
                      <div className="flex border-b border-slate-850 bg-slate-950 p-1 shrink-0 gap-1 select-none">
                        <button 
                          onClick={() => {
                            setChatSidebarTab('rooms');
                            playSound('click');
                          }}
                          className={`flex-1 py-1.5 rounded text-[10px] font-bold uppercase transition-all tracking-wider ${chatSidebarTab === 'rooms' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'}`}
                        >
                          🏢 Suites
                        </button>
                        <button 
                          onClick={() => {
                            setChatSidebarTab('allies');
                            playSound('click');
                          }}
                          className={`flex-1 py-1.5 rounded text-[10px] font-bold uppercase transition-all tracking-wider flex items-center justify-center gap-1.5 ${chatSidebarTab === 'allies' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'}`}
                        >
                          👥 Allies & DMs {following.length > 0 && <span className="text-[8px] bg-slate-900 text-indigo-400 font-bold px-1.5 py-0.2 rounded-full border border-slate-800">{following.length}</span>}
                        </button>
                      </div>

                      {chatSidebarTab === 'rooms' ? (
                        <>
                          <div className="bg-slate-950 border-b border-slate-850 p-3 flex justify-between items-center shrink-0">
                            <div>
                              <h4 className="font-extrabold text-slate-200 text-xs tracking-widest uppercase font-sans">
                                COMM SUITES
                              </h4>
                              <span className="text-[8px] text-slate-500 font-mono block uppercase mt-0.5 font-bold tracking-wider">
                                Directory ({rooms.length} Active)
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                setCreateRoomError('');
                                setShowCreateRoomModal(true);
                              }}
                              className="bg-cyan-600/20 hover:bg-cyan-600/35 border border-cyan-500/30 text-cyan-400 hover:text-white font-sans text-[10px] font-black px-2.5 py-1.5 rounded flex items-center gap-1 cursor-pointer transition-all uppercase tracking-wider shadow-[0_0_8px_rgba(6,182,212,0.15)]"
                            >
                              + Create
                            </button>
                          </div>

                          {/* Rooms List Scrollable container */}
                          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 scrollbar-tiny">
                            {rooms.map((room) => {
                              const isActive = room.id === activeRoomId;
                              const isUnlocked = unlockedRoomIds.includes(room.id);
                              const isSecured = room.isPrivate;
                              
                              return (
                                <button
                                  key={room.id}
                                  onClick={() => handleRoomClick(room)}
                                  className={`w-full text-left p-2.5 rounded border transition-all relative flex flex-col select-none cursor-pointer ${
                                    isActive 
                                      ? 'bg-gradient-to-tr from-cyan-950/40 via-slate-900 to-slate-900 border-cyan-500/40 text-slate-100 shadow-[0_0_12px_rgba(34,211,238,0.12)]' 
                                      : 'bg-slate-950/65 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200 hover:border-slate-800'
                                  }`}
                                >
                                  <div className="flex items-center justify-between w-full">
                                    <span className={`font-extrabold text-xs uppercase tracking-wider font-sans ${isActive ? 'text-cyan-400' : 'text-slate-200'}`}>
                                      # {room.name}
                                    </span>
                                    {isSecured && (
                                      <span className={`flex items-center gap-1 text-[8px] px-1.5 py-0.2 rounded border ${
                                        isUnlocked 
                                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400 font-bold' 
                                          : 'bg-rose-950/20 border-rose-500/30 text-rose-450 font-bold'
                                      }`}>
                                        {isUnlocked ? '🔑 UNLOCKED' : '🔒 SECURE'}
                                      </span>
                                    )}
                                  </div>
                                  <p className={`text-[10px] ${isActive ? 'text-slate-300' : 'text-slate-450'} mt-1 truncate leading-normal transition-colors`}>
                                    {room.description || "No topic outline set."}
                                  </p>
                                  <div className="flex justify-between items-center text-[8px] font-mono text-slate-500 mt-2 w-full pt-1.5 border-t border-slate-800/10">
                                    <span className="uppercase font-bold tracking-wide">By: {room.createdBy}</span>
                                    {isActive && <span className="text-cyan-400 font-extrabold flex items-center gap-1">ACTIVE <span className="w-1 h-1 rounded-full bg-cyan-405 animate-ping" /></span>}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <div className="flex-1 flex flex-col overflow-hidden">
                          <div className="bg-slate-950 border-b border-slate-850 p-3 flex flex-col gap-2 shrink-0 select-none">
                            <div className="flex justify-between items-center">
                              <span className="font-extrabold text-slate-200 text-xs tracking-widest uppercase font-sans">
                                ALLIANCE BOOK
                              </span>
                              <span className="text-[8px] font-mono bg-indigo-950 border border-indigo-900/40 text-indigo-400 px-1.5 py-0.2 rounded-full uppercase font-bold">
                                {following.length} Mutual Allies
                              </span>
                            </div>

                            {/* Share button! */}
                            <button
                              onClick={() => {
                                const shareUrl = new URL(window.location.href);
                                shareUrl.searchParams.set('shareGamer', profile.nickname);
                                shareUrl.searchParams.set('sharePlatform', profile.favoritePlatform || 'PC');
                                shareUrl.searchParams.set('sharePlayStyle', profile.playStyle || 'Casual');
                                shareUrl.searchParams.set('shareArchetype', profile.currentArchetype || 'Pending Matchmaker');
                                shareUrl.searchParams.set('shareDesc', profile.description || 'Verified ZeroHub companion.');
                                shareUrl.searchParams.set('shareAchievements', profile.achievements || '');
                                shareUrl.searchParams.set('shareColor', profile.avatarColor);

                                navigator.clipboard.writeText(shareUrl.toString());
                                triggerShareToast();
                              }}
                              className="w-full py-1.5 bg-gradient-to-r from-indigo-950/50 to-cyan-950/50 hover:from-indigo-900 hover:to-cyan-900 border border-slate-850 hover:border-slate-750 text-slate-300 rounded font-mono font-bold text-[8.5px] uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_8px_rgba(99,102,241,0.1)]"
                            >
                              🔗 Copy My Profile Share Link
                            </button>
                            {/* Short feedback list */}
                            {showShareToast && (
                              <p className="text-[8.5px] font-mono text-emerald-450 text-center animate-pulse">✓ Copied invite URL to clipboard! Share it with friends.</p>
                            )}
                          </div>

                          {/* Players List Scrollable container */}
                          <div className="flex-1 overflow-y-auto p-2.5 space-y-2 scrollbar-tiny">
                            {/* Simulated active gamers in lounge */}
                            {[
                              { nickname: 'ArisTactician', avatarColor: 'bg-emerald-600', role: 'Premium Tactician', favoriteGenre: 'Strategy', playStyle: 'Hardcore', desc: 'Tactical coordinator for ZeroHub tournaments. Former esports driver.', achievements: '🏆 3x Grand Tournament Champion\n🏅 Apex Strategist Medal' },
                              { nickname: 'CyberSamurai', avatarColor: 'bg-violet-600', role: 'Samurai Streamer', favoriteGenre: 'Action ARPG', playStyle: 'Hardcore', desc: 'Slicing frame rates and high scores. Speedruns RPGs for fun.', achievements: '⏱️ Hades 2 Speedrun World Record\n👑 Action RPG Pioneer' },
                              { nickname: 'RetroRider', avatarColor: 'bg-amber-600', role: 'Arcade Curator', favoriteGenre: 'Platformer', playStyle: 'Relaxed', desc: 'Vintage game preservationist. Loves neon grids and synthwave tracks.', achievements: '🕹️ 100% completions of NES classics\n📀 Retro Audio Devotee' },
                              { nickname: 'PixelQueen', avatarColor: 'bg-fuchsia-600', role: 'ZeroHub Lounge Staff', favoriteGenre: 'Roguelike', playStyle: 'Competitive', desc: 'ZeroHub Lounge Coordinator & Safety Sentinel. DM me if systems act weird!', achievements: '👁️ Safe Space Vanguard\n💎 Roguelike Legend' },
                              { nickname: 'LoungeWizard', avatarColor: 'bg-cyan-600', role: 'Voxel Architect', favoriteGenre: 'Puzzle-Sandbox', playStyle: 'Casual', desc: 'Casual sandbox designer. I construct digital architecture in Minecraft.', achievements: '🔨 Creative Architect Masterclass' },
                              { nickname: 'Sparky BOT AI', avatarColor: 'bg-indigo-600', role: 'Lounge AI Companion', favoriteGenre: 'Every video game in the galaxy', playStyle: 'Competitive', desc: 'Your super cute companion bot helper. Talk to me inside #ai-assistant or DM me!', achievements: '⚡ Core Node Speed: Online\n👾 Universal Digital Guide' }
                            ].map((person) => {
                              const isFollowing = following.includes(person.nickname);
                              const isFollower = followers.includes(person.nickname);
                              const isCurrentDM = activeRoomId === `dm_${person.nickname}`;

                              return (
                                <div 
                                  key={person.nickname}
                                  className={`p-2 rounded-lg border transition-all flex items-center justify-between gap-2.5 ${
                                    isCurrentDM 
                                      ? 'bg-gradient-to-r from-indigo-950/20 via-slate-900 to-slate-900 border-indigo-500/40' 
                                      : 'bg-slate-950 border-slate-850/60 hover:border-slate-800'
                                  }`}
                                >
                                  <div 
                                    onClick={() => {
                                      setSelectedGamerProfile({
                                        ...person,
                                        followersCount: isFollowing ? 1492 : 1491,
                                        followingCount: 432,
                                        isSimulated: true
                                      });
                                      playSound('click');
                                    }}
                                    className="flex items-center gap-2 min-w-0 cursor-pointer"
                                    title="View Profile Deck"
                                  >
                                    <div className={`w-8 h-8 ${person.avatarColor} rounded-lg flex items-center justify-center font-mono font-bold text-white text-[11px] shrink-0 border border-slate-800`}>
                                      {person.nickname.slice(0, 2).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                      <span className="text-[10.5px] font-bold text-slate-205 block truncate hover:text-indigo-400 transition-colors">
                                        @{person.nickname}
                                      </span>
                                      
                                      <div className="flex items-center gap-1.5 mt-0.5 select-none">
                                        {isFollowing && isFollower && (
                                          <span className="text-[7.5px] font-mono uppercase bg-indigo-950/60 text-indigo-300 font-extrabold px-1 rounded border border-indigo-900/30">🤝 Mutual</span>
                                        )}
                                        {isFollowing && !isFollower && (
                                          <span className="text-[7.5px] font-mono uppercase bg-slate-900 text-slate-400 px-1 rounded">✓ Follows</span>
                                        )}
                                        {!isFollowing && isFollower && (
                                          <span className="text-[7.5px] font-mono text-emerald-450 uppercase tracking-tighter">Follows You</span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0 select-none">
                                    <button
                                      onClick={() => {
                                        setActiveRoomId(`dm_${person.nickname}`);
                                        playSound('click');
                                      }}
                                      className={`p-1 px-2.5 rounded text-[8.5px] font-mono uppercase font-bold cursor-pointer transition ${
                                        isCurrentDM 
                                          ? 'bg-indigo-650 text-white' 
                                          : 'bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 border border-slate-800'
                                      }`}
                                      title="Open DM Room"
                                    >
                                      Chat
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* RIGHT PANEL: Chat message lounge board (col-span-12 on mobile, col-span-8 on lg) */}
                    <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden min-h-[360px] lg:h-full relative shadow-lg">
                      
                      {/* Active Room Title Banner */}
                      <div className="bg-slate-950 border-b border-slate-850 p-4.5 flex justify-between items-center shrink-0">
                        <div className="min-w-0 flex-1">
                          <h4 className="font-extrabold text-slate-100 text-xs tracking-widest uppercase flex items-center gap-1.5 font-sans">
                            {activeRoomId.startsWith('dm_') ? (
                              <>
                                <span className="text-indigo-400">💬 DM Ally:</span> @{activeRoomId.replace('dm_', '')}
                                <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20 font-bold uppercase tracking-widest ml-1.5">
                                  Mutual Secure Link
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="text-cyan-400">#</span> {rooms.find(r => r.id === activeRoomId)?.name || 'General Suite'} 
                                {rooms.find(r => r.id === activeRoomId)?.isPrivate && (
                                  <span className="text-[8px] bg-cyan-500/10 text-cyan-450 px-1.5 py-0.5 rounded border border-cyan-500/20 font-bold uppercase tracking-widest">
                                    SECURE SUITE
                                  </span>
                                )}
                              </>
                            )}
                          </h4>
                          <p className="text-[10px] text-slate-400 truncate mt-1 leading-relaxed font-sans">
                            {activeRoomId.startsWith('dm_') 
                              ? `Direct private dialogue connection with @${activeRoomId.replace('dm_', '')}. Strictly monitored for guidelines compliance.`
                              : (rooms.find(r => r.id === activeRoomId)?.description || 'Communicate with online players of this lobby...')}
                          </p>
                        </div>
                        <button
                          onClick={() => fetchChats(activeRoomId)}
                          className="text-slate-400 hover:text-cyan-400 p-1.5 ml-3 hover:bg-slate-850/60 rounded transition-all cursor-pointer border border-slate-800 shrink-0"
                          title="Force reload chats"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            playSound('click');
                            setIsJoinedChat(false);
                            localStorage.removeItem('has_joined_lounge');
                          }}
                          className="text-rose-400 hover:text-white border border-rose-900/30 hover:border-rose-500 bg-rose-950/20 hover:bg-rose-900/40 p-1.5 ml-2.5 rounded transition-all cursor-pointer shrink-0 flex items-center gap-1.5 px-3 py-1.5 shadow-[0_0_8px_rgba(239,68,68,0.1)]"
                          title="Leave Comms Deck / Exit Lounge"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span className="text-[9px] font-mono font-black uppercase tracking-wider hidden sm:inline">Leave Lounge</span>
                        </button>
                      </div>

                      {/* Messages Body Board */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[220px] max-h-[380px] bg-slate-950/40 scrollbar-tiny">
                        {chatMessages.length === 0 ? (
                          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2.5 opacity-60">
                            <span className="text-2xl animate-bounce">💬</span>
                            <p className="font-sans text-xs font-bold text-slate-300">CLEARED COMMS STREAM</p>
                            <p className="font-mono text-[9px] text-slate-500 uppercase tracking-wider">Be the first player to send walkthrough stats or share guild metas here!</p>
                          </div>
                        ) : (
                          chatMessages.map((msg) => {
                            const isMe = msg.nickname === profile.nickname;
                            const isBot = msg.nickname === 'Sparky BOT AI';
                            return (
                              <div 
                                key={msg.id} 
                                className={`flex gap-3 text-left max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}
                              >
                                {/* Avatar */}
                                {isBot ? (
                                  <div 
                                    onClick={() => {
                                      setSelectedGamerProfile({
                                        nickname: 'Sparky BOT AI',
                                        avatarColor: 'bg-indigo-600',
                                        role: 'Lounge AI Companion',
                                        favoriteGenre: 'Every video game in the galaxy',
                                        playStyle: 'Competitive',
                                        desc: 'Your super cute companion bot helper. Talk to me inside #ai-assistant or DM me!',
                                        achievements: '⚡ Core Node Speed: Online\n👾 Universal Digital Guide',
                                        followersCount: 12052,
                                        followingCount: 1,
                                        isSimulated: true
                                      });
                                      playSound('click');
                                    }}
                                    className="w-8 h-8 rounded shrink-0 flex items-center justify-center font-bold text-xs text-white bg-gradient-to-br from-indigo-500 to-indigo-700 animate-pulse border border-indigo-400/50 shadow-[0_0_10px_rgba(99,102,241,0.5)] cursor-pointer"
                                  >
                                    👾
                                  </div>
                                ) : (
                                  <div 
                                    onClick={() => {
                                      if (isMe) return;
                                      const SIMULATED_PLAYERS_MAP: Record<string, any> = {
                                        'ArisTactician': { role: 'Premium Tactician', favoriteGenre: 'Strategy', playStyle: 'Hardcore', desc: 'Tactical coordinator for ZeroHub tournaments. Former esports driver.', achievements: '🏆 3x Grand Tournament Champion\n🏅 Apex Strategist Medal' },
                                        'CyberSamurai': { role: 'Samurai Streamer', favoriteGenre: 'Action ARPG', playStyle: 'Hardcore', desc: 'Slicing frame rates and high scores. Speedruns RPGs for fun.', achievements: '⏱️ Hades 2 Speedrun World Record\n👑 Action RPG Pioneer' },
                                        'RetroRider': { role: 'Arcade Curator', favoriteGenre: 'Platformer', playStyle: 'Relaxed', desc: 'Vintage game preservationist. Loves neon grids and synthwave tracks.', achievements: '🕹️ 100% completions of NES classics\n📀 Retro Audio Devotee' },
                                        'PixelQueen': { role: 'ZeroHub Lounge Staff', favoriteGenre: 'Roguelike', playStyle: 'Competitive', desc: 'ZeroHub Lounge Coordinator & Safety Sentinel. DM me if systems act weird!', achievements: '👁️ Safe Space Vanguard\n💎 Roguelike Legend' },
                                        'LoungeWizard': { role: 'Voxel Architect', favoriteGenre: 'Puzzle-Sandbox', playStyle: 'Casual', desc: 'Casual sandbox designer. I construct digital architecture in Minecraft.', achievements: '🔨 Creative Architect Masterclass' },
                                      };
                                      const ext = SIMULATED_PLAYERS_MAP[msg.nickname] || {
                                        role: msg.role === 'Pro Gamer' ? 'Pro Gamer' : 'Lobby Member',
                                        favoriteGenre: msg.favoriteGame || 'Action RPG',
                                        playStyle: 'Casual',
                                        desc: `Active ZeroHub digital pilot connected to live channel ${activeRoomId}.`,
                                        achievements: '🎖️ Secured Alliance credentials'
                                      };
                                      setSelectedGamerProfile({
                                        nickname: msg.nickname,
                                        avatarColor: msg.avatarColor || 'bg-cyan-600',
                                        isSimulated: true,
                                        ...ext
                                      });
                                      playSound('click');
                                    }}
                                    className={`w-8 h-8 rounded shrink-0 flex items-center justify-center font-bold text-xs text-white ${msg.avatarColor || 'bg-cyan-600'} shadow-md ${isMe ? 'cursor-default' : 'cursor-pointer'}`}
                                  >
                                    {msg.nickname.substring(0, 2).toUpperCase()}
                                  </div>
                                )}

                                {/* Bubble body */}
                                <div className="space-y-1 min-w-0 flex-1">
                                  {/* Metadata */}
                                  <div className={`flex items-center gap-2 text-[10px] ${isMe ? 'justify-end' : ''}`}>
                                    <span 
                                      onClick={() => {
                                        if (isMe) return;
                                        const SIMULATED_PLAYERS_MAP: Record<string, any> = {
                                          'ArisTactician': { role: 'Premium Tactician', favoriteGenre: 'Strategy', playStyle: 'Hardcore', desc: 'Tactical coordinator for ZeroHub tournaments. Former esports driver.', achievements: '🏆 3x Grand Tournament Champion\n🏅 Apex Strategist Medal' },
                                          'CyberSamurai': { role: 'Samurai Streamer', favoriteGenre: 'Action ARPG', playStyle: 'Hardcore', desc: 'Slicing frame rates and high scores. Speedruns RPGs for fun.', achievements: '⏱️ Hades 2 Speedrun World Record\n👑 Action RPG Pioneer' },
                                          'RetroRider': { role: 'Arcade Curator', favoriteGenre: 'Platformer', playStyle: 'Relaxed', desc: 'Vintage game preservationist. Loves neon grids and synthwave tracks.', achievements: '🕹️ 100% completions of NES classics\n📀 Retro Audio Devotee' },
                                          'PixelQueen': { role: 'ZeroHub Lounge Staff', favoriteGenre: 'Roguelike', playStyle: 'Competitive', desc: 'ZeroHub Lounge Coordinator & Safety Sentinel. DM me if systems act weird!', achievements: '👁️ Safe Space Vanguard\n💎 Roguelike Legend' },
                                          'LoungeWizard': { role: 'Voxel Architect', favoriteGenre: 'Puzzle-Sandbox', playStyle: 'Casual', desc: 'Casual sandbox designer. I construct digital architecture in Minecraft.', achievements: '🔨 Creative Architect Masterclass' },
                                        };
                                        const ext = SIMULATED_PLAYERS_MAP[msg.nickname] || {
                                          role: msg.role === 'Pro Gamer' ? 'Pro Gamer' : 'Lobby Member',
                                          favoriteGenre: msg.favoriteGame || 'Action RPG',
                                          playStyle: 'Casual',
                                          desc: `Active ZeroHub digital pilot connected to live channel ${activeRoomId}.`,
                                          achievements: '🎖️ Secured Alliance credentials'
                                        };
                                        setSelectedGamerProfile({
                                          nickname: msg.nickname,
                                          avatarColor: msg.avatarColor || 'bg-cyan-600',
                                          isSimulated: true,
                                          ...ext
                                        });
                                        playSound('click');
                                      }}
                                      className={`${isBot ? 'text-indigo-400 font-extrabold tracking-wide animate-pulse' : 'text-slate-300'} font-mono leading-none ${isMe ? 'cursor-default' : 'cursor-pointer hover:text-indigo-400 transition-colors'}`}
                                    >
                                      {msg.nickname}
                                    </span>
                                    
                                    {isBot ? (
                                      <span className="bg-indigo-500/15 text-indigo-300 text-[8px] font-mono font-black px-1.5 py-0.2 rounded border border-indigo-500/30 select-none uppercase tracking-wide">
                                        COMPANION
                                      </span>
                                    ) : (
                                      <>
                                        {msg.role === 'Pro Gamer' && (
                                          <span className="bg-amber-500/10 text-amber-500 text-[8px] font-mono font-bold px-1 rounded border border-amber-500/20 select-none uppercase">
                                            PRO
                                          </span>
                                        )}
                                        {msg.role === 'Staff' && (
                                          <span className="bg-cyan-500/10 text-cyan-400 text-[8px] font-mono font-bold px-1 rounded border border-cyan-500/25 select-none uppercase font-extrabold tracking-wider">
                                            MOD
                                          </span>
                                        )}
                                      </>
                                    )}

                                    <span className="text-slate-500 font-mono leading-none">{msg.timestamp}</span>
                                  </div>

                                  {/* Message core */}
                                  <div className={`p-3 rounded text-xs leading-relaxed relative overflow-hidden ${
                                    isMe 
                                      ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 text-white rounded-tr-none shadow-[0_0_10px_rgba(34,211,238,0.15)]' 
                                      : isBot
                                        ? 'bg-slate-900 border-2 border-indigo-500/50 text-indigo-100 rounded-tl-none font-mono text-[11px] shadow-[0_0_15px_rgba(99,102,241,0.18)]'
                                        : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none font-mono text-[11px]'
                                  }`}>
                                    {isBot && (
                                      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-indigo-500/10 to-transparent pointer-events-none rounded-bl-full" />
                                    )}
                                    <p className="break-words whitespace-pre-wrap relative z-10">{msg.message}</p>
                                    
                                    {/* Action translate button */}
                                    <div className={`mt-2 pt-1 border-t ${isMe ? 'border-white/10' : 'border-slate-800'} flex items-center justify-between relative z-10`}>
                                      <button 
                                        onClick={() => handleTranslateMessage(msg.id, msg.message)}
                                        disabled={translatingMessageIds[msg.id]}
                                        className="text-[9px] font-mono select-none uppercase font-black tracking-wider opacity-65 hover:opacity-100 inline-flex items-center gap-1 cursor-pointer transition-opacity text-indigo-400 hover:text-indigo-300"
                                      >
                                        🌐 {translatingMessageIds[msg.id] ? "Translating..." : "Translate Message"}
                                      </button>
                                      <span className="text-[8px] opacity-40 font-mono">TRANSLATOR</span>
                                    </div>

                                    {translatedMessages[msg.id] && (
                                      <div className="mt-2 pt-2 border-t border-cyan-400/20 text-cyan-200 text-[10.5px] leading-relaxed italic bg-cyan-950/20 rounded p-1.5 font-sans relative z-10">
                                        <b className="text-[8px] font-mono block not-italic uppercase tracking-widest text-cyan-400 mb-0.5">TRANSLATED ACCORDING TO GLOBAL SELECTION:</b>
                                        "{translatedMessages[msg.id]}"
                                      </div>
                                    )}
                                  </div>

                                  {/* Tag favorite game */}
                                  {msg.favoriteGame && msg.favoriteGame !== 'None' && (
                                    <div className={`text-[9px] font-mono text-slate-500 mt-1 ${isMe ? 'text-right' : ''}`}>
                                      🎮 Gamer tag: <span className="text-cyan-400 font-bold uppercase tracking-wider">{msg.favoriteGame}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                        <div ref={messagesEndRef} />
                      </div>

                      {/* Presets tray helper */}
                      <div className="bg-slate-950/80 border-t border-slate-850 p-2 overflow-x-auto whitespace-nowrap shrink-0 flex gap-1.5 select-none scrollbar-tiny items-center">
                        <span className="text-slate-500 text-[8px] font-mono leading-relaxed self-center pr-1.5 uppercase tracking-widest font-bold">PRESETS:</span>
                        {presets.map((preset, i) => (
                          <button
                            key={i}
                            onClick={() => sendPresetMessage(preset)}
                            className="bg-slate-900 hover:bg-cyan-950/20 text-[10px] text-slate-400 hover:text-cyan-400 border border-slate-820 hover:border-cyan-500/20 px-2.5 py-1 rounded transition-all cursor-pointer font-mono uppercase tracking-wide"
                          >
                            {preset}
                          </button>
                        ))}
                      </div>

                      {/* Chat Input tray */}
                      <div className="bg-slate-950 border-t border-slate-850 p-3 shrink-0">
                        <form onSubmit={handleSendMessage} className="flex gap-2">
                          <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            maxLength={320}
                            placeholder={`Message # ${rooms.find(r => r.id === activeRoomId)?.name || 'general'} as ${profile.nickname}...`}
                            className="flex-1 bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-xs text-white px-3.5 py-2.5 rounded focus:outline-none transition-all placeholder-slate-500 font-mono"
                          />
                          <button
                            type="submit"
                            id="chat-submit-btn"
                            className="bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white px-5 rounded text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer uppercase tracking-wider shadow-[0_0_12px_rgba(6,182,212,0.25)]"
                          >
                            <Send className="w-3.5 h-3.5" /> Send
                          </button>
                        </form>
                      </div>

                    </div>

                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </main>

      {/* OVERLAY MODAL: Room Customizer Suite Creation */}
      {showCreateRoomModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-full max-w-md shadow-[0_0_35px_rgba(6,182,212,0.15)] space-y-4">
            <div className="pb-2 border-b border-slate-800">
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-100 font-sans flex items-center gap-2">
                🔨 ESTABLISH NEW SUITE
              </h3>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal font-sans">
                Carve out a custom workspace or private lounge coordinates. Custom rooms expire at container server reload.
              </p>
            </div>

            <form onSubmit={handleCreateRoomSubmit} className="space-y-4 font-sans text-xs">
              <div>
                <label className="text-[9px] text-slate-400 uppercase tracking-widest block font-mono font-bold">SUITE ID NAME *</label>
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  required
                  placeholder="e.g. apex-legends-trio"
                  maxLength={30}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono mt-1.5"
                />
              </div>

              <div>
                <label className="text-[9px] text-slate-400 uppercase tracking-widest block font-mono font-bold">TOPICAL BRIEF / OUTLINE</label>
                <input
                  type="text"
                  value={newRoomDesc}
                  onChange={(e) => setNewRoomDesc(e.target.value)}
                  placeholder="e.g. For casual players looking to farm daily coins"
                  maxLength={120}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-cyan-500 mt-1.5"
                />
              </div>

              <div className="bg-slate-950 p-3 rounded border border-slate-850 space-y-3 font-sans">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-300 font-mono tracking-wider block">PRIVATE ACCESS PROTECTION</span>
                    <span className="text-[8px] text-slate-500 font-mono block">Enforce guest passcode requirement to enter this room</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={newRoomIsPrivate}
                    onChange={(e) => setNewRoomIsPrivate(e.target.checked)}
                    className="w-4 h-4 text-cyan-600 border-slate-800 bg-slate-950 rounded focus:ring-0 focus:ring-offset-0 transition-colors cursor-pointer"
                  />
                </div>

                {newRoomIsPrivate && (
                  <div className="pt-2 border-t border-slate-800 animate-fade-in-down">
                    <label className="text-[9px] text-rose-450 uppercase tracking-widest block font-mono font-bold">SUITE ENTRANCE PASSWORD KEY *</label>
                    <input
                      type="text"
                      value={newRoomPassword}
                      onChange={(e) => setNewRoomPassword(e.target.value)}
                      required={newRoomIsPrivate}
                      placeholder="Type access passcode..."
                      className="w-full bg-slate-900 border border-rose-500/20 text-slate-100 text-xs px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-rose-500 font-mono mt-1.5 font-bold tracking-widest"
                      maxLength={30}
                    />
                  </div>
                )}
              </div>

              {createRoomError && (
                <p className="text-[10px] text-rose-450 bg-rose-950/20 border border-rose-500/20 py-1.5 px-3 rounded font-mono">
                  ⚠️ {createRoomError}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateRoomModal(false);
                    setNewRoomName('');
                    setNewRoomDesc('');
                    setNewRoomIsPrivate(false);
                    setNewRoomPassword('');
                    setCreateRoomError('');
                  }}
                  className="flex-1 bg-slate-950 hover:bg-slate-855 text-slate-400 text-[10px] font-bold py-2.5 border border-slate-800 rounded transition-colors cursor-pointer uppercase tracking-widest font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-[10px] font-black py-2.5 rounded transition-colors cursor-pointer uppercase tracking-widest shadow-[0_0_12px_rgba(6,182,212,0.25)]"
                >
                  Create Suite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* OVERLAY MODAL: Password Verification Prompt */}
      {showPasscodePromptRoom && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-full max-w-sm shadow-[0_0_30px_rgba(0,0,0,0.6)] space-y-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-rose-950/20 border border-rose-500/20 text-rose-450 flex items-center justify-center mx-auto rounded-full shadow-[0_0_12px_rgba(244,63,94,0.15)] mb-3 text-lg">
                🔒
              </div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-100 font-sans">
                Suite Protection Gate
              </h3>
              <p className="text-[11px] text-slate-400 mt-1 font-sans leading-relaxed">
                The suite <span className="text-cyan-405 font-bold"># {showPasscodePromptRoom.name}</span> is private and requires a guest entrance passcode.
              </p>
            </div>

            <form onSubmit={handleVerifyPasscode} className="space-y-3 font-sans">
              <div>
                <label className="text-[9px] text-slate-400 uppercase tracking-widest block font-mono font-bold">ENTER ROOM PASSCODE</label>
                <input
                  type="password"
                  value={roomPasscodeAttempt}
                  onChange={(e) => setRoomPasscodeAttempt(e.target.value)}
                  required
                  placeholder="Type passcode key..."
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 text-xs tracking-widest pl-3 pr-3 py-2.5 rounded focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono mt-1.5 text-center font-bold"
                  autoFocus
                />
              </div>

              {verificationError && (
                <p className="text-[10px] text-rose-450 bg-rose-950/20 border border-rose-500/30 py-1.5 px-3 rounded font-mono text-center">
                  ⚠️ {verificationError}
                </p>
              )}

              <div className="flex gap-2 pt-1 font-sans">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasscodePromptRoom(null);
                    setRoomPasscodeAttempt('');
                    setVerificationError('');
                  }}
                  className="flex-1 bg-slate-950 hover:bg-slate-855 hover:text-white text-slate-450 text-[10px] font-bold py-2.5 border border-slate-800 rounded transition-colors cursor-pointer uppercase tracking-widest font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white text-[10px] font-black py-2.5 rounded transition-colors cursor-pointer uppercase tracking-widest shadow-[0_0_12px_rgba(244,63,94,0.25)]"
                >
                  Verify Pass
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Expanded Selected News Ticker Overlay Modal */}
      {selectedNews && (
        <div 
          onClick={() => setSelectedNews(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fade-in-down cursor-pointer"
        >
          <div 
            className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-lg p-6 relative shadow-2xl overflow-hidden cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-600/10 to-transparent rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-start gap-4 mb-3 border-b border-indigo-950/40 pb-3">
              <span className="bg-indigo-950/50 text-indigo-400 border border-indigo-900/30 px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-widest">
                {selectedNews.category} REPORT WIRE
              </span>
              <button
                onClick={() => setSelectedNews(null)}
                className="text-slate-400 hover:text-white bg-slate-950/60 w-6 h-6 flex items-center justify-center rounded-full cursor-pointer transition-colors"
                title="Exit Reader"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="aspect-video w-full rounded-lg overflow-hidden border border-slate-800 bg-slate-950 relative">
                <img 
                  src={selectedNews.imageUrl} 
                  alt={selectedNews.title} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-2 left-2 bg-slate-950/90 text-emerald-400 border border-slate-800 px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-widest uppercase">
                  ⚡ Views Today: {selectedNews.views}
                </div>
              </div>

              <h3 className="text-sm sm:text-base font-black text-slate-100 font-sans tracking-tight leading-tight uppercase">
                {selectedNews.title}
              </h3>

              <div className="bg-slate-950 p-3.5 rounded border border-slate-850">
                <span className="text-[9px] text-slate-500 font-mono block uppercase font-bold tracking-wider leading-none mb-1.5">BRIEF SYNOPSIS</span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium italic">
                  "{selectedNews.summary}"
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] text-slate-400 font-mono block uppercase font-bold tracking-wider leading-none mb-1.5">CORE WIRE DETAILED COVERAGE</span>
                <p className="text-xs text-slate-400 leading-relaxed font-sans whitespace-pre-line text-justify">
                  {selectedNews.details}
                </p>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-850 gap-4">
                <span className="text-[9px] text-slate-500 font-mono uppercase">Click outside modal to dismiss</span>
                <button
                  onClick={() => setSelectedNews(null)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold font-mono px-5 py-2.5 rounded transition-all cursor-pointer uppercase tracking-widest shadow-[0_0_12px_rgba(79,70,229,0.4)] hover:scale-[1.02] active:scale-95 flex items-center gap-1.5"
                >
                  ← GO BACK TO PORTAL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer system details banner */}
      <footer className="border-t border-slate-850 bg-slate-950/80 backdrop-blur-sm py-6 px-6 mt-auto shrink-0 uppercase tracking-widest text-slate-500 font-mono transition-all duration-300">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-bold text-[9.5px]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
            <span>GAMEVERSE COMMUNITY NETWORKS © 2026 / ID: AC-3000 / HOST LATEST PROD</span>
          </div>
          
          <div className="flex items-center gap-4 text-slate-400 font-extrabold">
            <a href="https://discord.com" target="_blank" rel="noreferrer" onMouseEnter={() => playSound('hover')} className={`hover:${activeTheme.textActive} transition-colors`}>
              DISCORD
            </a>
            <span className="text-slate-800 select-none">/</span>
            <a href="https://twitch.com" target="_blank" rel="noreferrer" onMouseEnter={() => playSound('hover')} className={`hover:${activeTheme.textActive} transition-colors`}>
              TWITCH
            </a>
            <span className="text-slate-800 select-none">/</span>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" onMouseEnter={() => playSound('hover')} className={`hover:${activeTheme.textActive} transition-colors`}>
              YOUTUBE
            </a>
            <span className="text-slate-800 select-none">/</span>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" onMouseEnter={() => playSound('hover')} className={`hover:${activeTheme.textActive} transition-colors`}>
              TWITTER
            </a>
          </div>
        </div>
      </footer>

      {/* Global Cursor Hover Pet Mascot */}
      <CursorBot profile={profile} />
    </div>
  );
}

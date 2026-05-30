import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { PRELOADED_GAMES } from './src/data/preloadedGames.js'; // Note path extension if standard module resolve is used, or tsx handles it

// Initialize express app
const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry user agent
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.warn("Warning: GEMINI_API_KEY is not defined. AI Suggestion features will fallback to deterministic rules.");
}

// Chat File Persistence Setup
const CHAT_FILE = path.join(process.cwd(), 'chat_messages.json');

const INITIAL_MESSAGES = [
  {
    id: "m1",
    nickname: "DragonSlayer99",
    message: "Hey gamers! Anyone up for some Elden Ring co-op tonight? I am stuck at Malenia's second phase and losing my mind haha.",
    timestamp: "7:12 PM",
    avatarColor: "bg-orange-500",
    favoriteGame: "Elden Ring",
    role: "User"
  },
  {
    id: "m2",
    nickname: "PixelStrategist",
    message: "If you want to beat Malenia, try using the Frost Pot when she rises for Waterfowl Dance! It instantly interrupts her animation. Good luck!",
    timestamp: "7:14 PM",
    avatarColor: "bg-emerald-500",
    favoriteGame: "Civilization VI",
    role: "Pro Gamer"
  },
  {
    id: "m3",
    nickname: "ShadowCurator",
    message: "Just entered Act 3 in Baldur's Gate 3 on Honour mode! I'm terrified of making one bad dice roll, what build is safest?",
    timestamp: "7:23 PM",
    avatarColor: "bg-purple-600",
    favoriteGame: "Baldur's Gate 3",
    role: "User"
  },
  {
    id: "m4",
    nickname: "LarianGuildLeader",
    message: "ShadowCurator: Run a 10/2 Smite Swords Bard/Paladin. Insane burst, high armor, and amazing persuasion checks so you can talk your way out of tight situations in Act 3!",
    timestamp: "7:40 PM",
    avatarColor: "bg-blue-500",
    favoriteGame: "Baldur's Gate 3",
    role: "Pro Gamer"
  },
  {
    id: "m5",
    nickname: "CozyVibesOnly",
    message: "Stardew Valley is literally my therapy session after getting wiped 10 matches in a row on competitive Apex Legends server grids...",
    timestamp: "7:55 PM",
    avatarColor: "bg-pink-500",
    favoriteGame: "Stardew Valley",
    role: "User"
  },
  {
    id: "m6",
    nickname: "TacticCommand",
    message: "If you're playing RimWorld, try setting up automated firefoam poppers in your battery bank room. Save your steel bases from those random Zzztt... short circuit explosions!",
    timestamp: "8:05 PM",
    avatarColor: "bg-yellow-600",
    favoriteGame: "RimWorld",
    role: "Staff"
  }
];

// Chat Rooms Persistence Setup
const ROOMS_FILE = path.join(process.cwd(), 'chat_rooms.json');

const INITIAL_ROOMS = [
  {
    id: "general",
    name: "General Lobby",
    description: "The main lobby for open communication, tips, and general gaming discussions.",
    isPrivate: false,
    createdBy: "System"
  },
  {
    id: "arena",
    name: "Competitive Arena",
    description: "Tactics, meta match-ups, rank grinds, and competitive tournament chatter.",
    isPrivate: false,
    createdBy: "System"
  },
  {
    id: "retro",
    name: "Retro Corner",
    description: "Legacy classics, retro emulation, speedruns, and nostalgic pixel talk.",
    isPrivate: false,
    createdBy: "System"
  },
  {
    id: "ai-assistant",
    name: "Sparky Bot AI",
    description: "Your personalized gaming companion. Ask me for recommendations, game cheat codes, or reviews tailored to your profile!",
    isPrivate: false,
    createdBy: "System"
  }
];

function loadChatRooms() {
  try {
    if (!fs.existsSync(ROOMS_FILE)) {
      fs.writeFileSync(ROOMS_FILE, JSON.stringify(INITIAL_ROOMS, null, 2));
      return INITIAL_ROOMS;
    }
    const data = fs.readFileSync(ROOMS_FILE, 'utf-8');
    const rooms = JSON.parse(data);

    // Guaranteed injection of ai-assistant companion room channel
    if (!rooms.some((r: any) => r.id === 'ai-assistant')) {
      rooms.push({
        id: "ai-assistant",
        name: "Sparky Bot AI",
        description: "Your personalized gaming companion. Ask me for recommendations, game cheat codes, or reviews tailored to your profile!",
        isPrivate: false,
        createdBy: "System"
      });
      fs.writeFileSync(ROOMS_FILE, JSON.stringify(rooms, null, 2));
    }

    return rooms;
  } catch (error) {
    console.error("Error reading rooms file, using initial data", error);
    return INITIAL_ROOMS;
  }
}

function saveChatRoom(room: any) {
  try {
    const currentRooms = loadChatRooms();
    currentRooms.push(room);
    fs.writeFileSync(ROOMS_FILE, JSON.stringify(currentRooms, null, 2));
  } catch (error) {
    console.error("Error writing rooms file", error);
  }
}

// Helper to load and save chat
function loadChatMessages() {
  try {
    if (!fs.existsSync(CHAT_FILE)) {
      fs.writeFileSync(CHAT_FILE, JSON.stringify(INITIAL_MESSAGES, null, 2));
      return INITIAL_MESSAGES;
    }
    const data = fs.readFileSync(CHAT_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading chat file, using initial data", error);
    return INITIAL_MESSAGES;
  }
}

function saveChatMessage(msg: any) {
  try {
    const currentMsgs = loadChatMessages();
    currentMsgs.push(msg);
    // Keep last 150 messages to prevent infinite growth
    if (currentMsgs.length > 150) {
      currentMsgs.shift();
    }
    fs.writeFileSync(CHAT_FILE, JSON.stringify(currentMsgs, null, 2));
  } catch (error) {
    console.error("Error writing chat file", error);
  }
}

// User bans and moderation blacklist system (bans.json)
const BANS_FILE = path.join(process.cwd(), 'bans.json');

function loadBans() {
  try {
    if (!fs.existsSync(BANS_FILE)) {
      const initialBans = { emails: [], ips: [] };
      fs.writeFileSync(BANS_FILE, JSON.stringify(initialBans, null, 2));
      return initialBans;
    }
    const data = fs.readFileSync(BANS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading bans file", error);
    return { emails: [], ips: [] };
  }
}

function saveBans(bans: { emails: string[], ips: string[] }) {
  try {
    fs.writeFileSync(BANS_FILE, JSON.stringify(bans, null, 2));
  } catch (error) {
    console.error("Error writing bans file", error);
  }
}

function isBannedCheck(email: string | null, ip: string | null) {
  const bans = loadBans();
  if (email && bans.emails.includes(email.trim().toLowerCase())) {
    return true;
  }
  if (ip && bans.ips.includes(ip.trim())) {
    return true;
  }
  return false;
}

// REST API check if a user identifier or IP is banned
app.get('/api/auth/ban-status', (req, res) => {
  const email = (req.query.email as string) || null;
  const ip = (req.query.ip as string) || null;
  const banned = isBannedCheck(email, ip);
  res.json({ banned });
});

// REST API update violation score and issue permanent ban if count >= 2
app.post('/api/moderation/violate', (req, res) => {
  const { email, ip, count } = req.body;
  const bans = loadBans();
  let updated = false;

  if (count >= 2) {
    if (email) {
      const lowerEmail = email.trim().toLowerCase();
      if (!bans.emails.includes(lowerEmail)) {
        bans.emails.push(lowerEmail);
        updated = true;
      }
    }
    if (ip) {
      const ipStr = ip.trim();
      if (!bans.ips.includes(ipStr)) {
        bans.ips.push(ipStr);
        updated = true;
      }
    }
    if (updated) {
      saveBans(bans);
    }
  }

  res.json({ success: true, banned: count >= 2 });
});

// User Authentication Database setup (users.json)
const USERS_FILE = path.join(process.cwd(), 'users.json');

function loadUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
      return [];
    }
    const data = fs.readFileSync(USERS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading users file", error);
    return [];
  }
}

function saveUsers(users: any[]) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error("Error writing users file", error);
  }
}

// REST API: Register Endpoint
app.post('/api/auth/register', (req, res) => {
  const { email, password, nickname, authMethod, profile } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required credentials." });
  }

  if (isBannedCheck(email, null)) {
    return res.status(403).json({ error: "Your account credentials have been permanently suspended due to recurring safety policy violations." });
  }

  const users = loadUsers();
  const lowerEmail = email.trim().toLowerCase();

  if (users.some((u: any) => u.email === lowerEmail)) {
    return res.status(400).json({ error: "An account with this email address already exists." });
  }

  const defaultProfile = profile || {
    nickname: nickname || email.split('@')[0],
    avatarColor: 'bg-indigo-600',
    favoriteGenre: 'Action RPG',
    favoritePlatform: 'PC',
    playStyle: 'Casual',
    currentArchetype: 'Pending Matchmaker'
  };

  const newUser = {
    email: lowerEmail,
    password: password, // Store password (for simplified mock-real deployment sandbox)
    authMethod: authMethod || 'email',
    createdAt: new Date().toISOString(),
    profile: defaultProfile
  };

  users.push(newUser);
  saveUsers(users);

  res.json({
    success: true,
    message: "Registration successful!",
    user: {
      email: newUser.email,
      authMethod: newUser.authMethod,
      profile: newUser.profile
    }
  });
});

// REST API: Login Endpoint
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  if (isBannedCheck(email, null)) {
    return res.status(403).json({ error: "Your account credentials have been permanently suspended due to recurring safety policy violations." });
  }

  const users = loadUsers();
  const lowerEmail = email.trim().toLowerCase();
  const user = users.find((u: any) => u.email === lowerEmail);

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials. Active user not found." });
  }

  if (user.password !== password) {
    return res.status(401).json({ error: "Incorrect password entered." });
  }

  res.json({
    success: true,
    message: "Login successful!",
    user: {
      email: user.email,
      authMethod: user.authMethod,
      profile: user.profile
    }
  });
});

// REST API: Direct Profile Sync / Backup Endpoint
app.post('/api/auth/sync', (req, res) => {
  const { email, profile } = req.body;

  if (!email || !profile) {
    return res.status(400).json({ error: "Active email and profile data are required for syncing." });
  }

  const users = loadUsers();
  const lowerEmail = email.trim().toLowerCase();
  const userIndex = users.findIndex((u: any) => u.email === lowerEmail);

  if (userIndex === -1) {
    // If it's a social sync (like Google/Steam link) that wasn't registered, onboard them automatically!
    const newUser = {
      email: lowerEmail,
      password: "social-linked-dummy-pw",
      authMethod: 'social',
      createdAt: new Date().toISOString(),
      profile: profile
    };
    users.push(newUser);
    saveUsers(users);
    return res.json({ success: true, message: "Cloud profile backed up and saved!", isNew: true });
  }

  // Update existing user profile progress
  users[userIndex].profile = profile;
  saveUsers(users);

  res.json({
    success: true,
    message: "Cloud progress verified and successfully synchronized!"
  });
});

// REST API: Quick Login for Steam/Google Simulators
app.post('/api/auth/social-login', (req, res) => {
  const { email, nickname, authMethod, profile } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Social email identifier required." });
  }

  if (isBannedCheck(email, null)) {
    return res.status(403).json({ error: "Your account credentials have been permanently suspended due to recurring safety policy violations." });
  }

  const users = loadUsers();
  const lowerEmail = email.trim().toLowerCase();
  let user = users.find((u: any) => u.email === lowerEmail && u.authMethod === authMethod);

  if (!user) {
    // First time joining with this social provider! Automatically register profile on server
    const onboardingProfile = profile || {
      nickname: nickname || email.split('@')[0],
      avatarColor: authMethod === 'steam' ? 'bg-slate-700' : 'bg-rose-600',
      favoriteGenre: 'Action ARPG',
      favoritePlatform: authMethod === 'steam' ? 'PC' : 'Mobile',
      playStyle: 'Hardcore',
      currentArchetype: 'Gaming Tactician'
    };

    user = {
      email: lowerEmail,
      password: `social-pw-secret-${Math.random()}`,
      authMethod,
      createdAt: new Date().toISOString(),
      profile: onboardingProfile
    };

    users.push(user);
    saveUsers(users);
  }

  res.json({
    success: true,
    message: `Authenticated successfully via ${authMethod.toUpperCase()}`,
    user: {
      email: user.email,
      authMethod: user.authMethod,
      profile: user.profile
    }
  });
});

// REST API endpoint: GET chat messages for a specific room
app.get('/api/chat', (req, res) => {
  const roomId = (req.query.roomId as string || 'general').trim();
  const currentMsgs = loadChatMessages();
  const filtered = currentMsgs.filter((msg: any) => {
    const msgRoom = msg.roomId || 'general';
    return msgRoom === roomId;
  });
  res.json(filtered);
});

// REST API endpoint: POST chat messages with roomId and profile options
app.post('/api/chat', async (req, res) => {
  const { nickname, message, avatarColor, favoriteGame, role, roomId, profile } = req.body;
  if (!nickname || !message) {
    return res.status(400).json({ error: "Nickname and message parameters are required." });
  }

  // Generate current timestamp (Format e.g. "8:15 PM")
  const date = new Date();
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // first hour should be 12 rather than 0
  const timestamp = `${hours}:${minutes} ${ampm}`;

  const newMessage = {
    id: `m_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    roomId: roomId ? roomId.trim() : 'general',
    nickname: nickname.trim().substring(0, 20),
    message: message.trim().substring(0, 500),
    timestamp,
    avatarColor: avatarColor || 'bg-slate-500',
    favoriteGame: favoriteGame || 'None',
    role: role || 'User'
  };

  saveChatMessage(newMessage);

  // If the target is the AI companion room, trigger an immediate bot replay!
  if (newMessage.roomId === 'ai-assistant') {
    const p = profile || {};
    const nick = p.nickname || nickname || "Player";
    const favGenre = p.favoriteGenre || "all sorts of games";
    const favPlatform = p.favoritePlatform || "PC/Consoles";
    const playStyle = p.playStyle || "Casual";
    const archetype = p.currentArchetype || "Core Gamer";

    const botMessage = {
      id: `m_bot_${Date.now()}`,
      roomId: 'ai-assistant',
      nickname: 'Sparky BOT AI',
      message: '',
      timestamp,
      avatarColor: 'bg-indigo-600',
      favoriteGame: 'Every video game in the galaxy',
      role: 'Staff'
    };

    if (ai) {
      try {
        const chatPrompt = `You are "Sparky BOT AI", an extremely cute, funny, energetic robo gaming companion.
        
        The user is: "${nick}" (Who is a "${playStyle}" gamer with the active archetype "${archetype}". Favorite genre is "${favGenre}" on "${favPlatform}").
        
        User's dynamic message:
        "${newMessage.message}"
        
        Write a friendly, punchy, brief response to their message as Sparky BOT AI. Tailor your response, slang, and jokes to their gamer profile (for example, reference PC or console quirks, competitive/casual styles, or their favorite genre if relevant). Don't write more than 4 short lines. Keep it engaging, with high contrast robotic expressions like "⚡ CORE SPEED!", "🚀 BOOT IN PROGRESS!", etc. Please reply in English.`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: chatPrompt
        });

        botMessage.message = response.text ? response.text.trim() : `SYSTEM ONLINE! That's awesome, ${nick}!`;
      } catch (err) {
        console.error("Failed to generate bot response using Gemini: ", err);
        botMessage.message = `BEEP BOOP! Sparky systems temporarily recalibrating. I loved your ping, ${nick}! Keep enjoying ${favGenre}!`;
      }
    } else {
      botMessage.message = `BEEP BOOP! [Offline Companion Mode] I love your message! Standard profile sync indicates you are a ${playStyle} player who excels in ${favGenre} on ${favPlatform}. Ask me again once Gemini Key is secured!`;
    }

    saveChatMessage(botMessage);
    return res.json({ success: true, message: newMessage, botResponse: botMessage });
  }

  res.json({ success: true, message: newMessage });
});

// REST API endpoint: POST trigger bot greeting according to user profile
app.post('/api/bot-greeting', async (req, res) => {
  const { profile, roomId } = req.body;
  if (!profile) {
    return res.status(400).json({ error: "UserProfile configuration is required." });
  }

  const rId = roomId || 'ai-assistant';
  const nickname = profile.nickname || "Gamer";
  const favoriteGenre = profile.favoriteGenre || "Any";
  const favoritePlatform = profile.favoritePlatform || "PC";
  const playStyle = profile.playStyle || "Casual";
  const archetype = profile.currentArchetype || "Gamer Core";

  const date = new Date();
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const timestamp = `${hours}:${minutes} ${ampm}`;

  const botMessage = {
    id: `m_bot_greet_${Date.now()}`,
    roomId: rId,
    nickname: 'Sparky BOT AI',
    message: '',
    timestamp,
    avatarColor: 'bg-indigo-600',
    favoriteGame: 'Every video game in the galaxy',
    role: 'Staff'
  };

  // Check if there are already any messages from Sparky in this room to avoid duplicating greetings
  const currentMsgs = loadChatMessages();
  const hasGreeting = currentMsgs.some((m: any) => m.roomId === rId && m.nickname === 'Sparky BOT AI');

  if (hasGreeting) {
    // Already has greeting, so just return the last greeting
    const existingMsg = currentMsgs.find((m: any) => m.roomId === rId && m.nickname === 'Sparky BOT AI');
    return res.json({ success: true, alreadyExisted: true, message: existingMsg });
  }

  if (ai) {
    try {
      const prompt = `Write a cybernetic greeting welcoming the player to their AI lounge suite!
      Player Name: "${nickname}"
      Play Style: "${playStyle}"
      Favorite Arcade/Game Genre: "${favoriteGenre}"
      Favorite Device: "${favoritePlatform}"
      Current Title: "${archetype}"

      Create an interesting, personalized warm greeting from the robotic companion "Sparky BOT AI". Be funny, high-tech, and encourage them to ask you for cheat codes, strategy guides, review scores, or companion chatter. Keep it under 4 sentences. Introduce yourself as their profile-synced bot sidekick. Please reply in English.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt
      });
      botMessage.message = response.text ? response.text.trim() : `SYSTEM FULLY LOADED! Host greeting initialized.`;
    } catch (err) {
      botMessage.message = `BEEP BOOP! Welcome, legendary ${nickname}! Synced profile: ${playStyle} player loving ${favoriteGenre} on ${favoritePlatform}. Command me with queries!`;
    }
  } else {
    botMessage.message = `BEEP BOOP! Host greeting initialized. Welcome ${nickname}! As a ${playStyle} specialist who plays ${favoriteGenre} on ${favoritePlatform}, you have full tactical support status.`;
  }

  saveChatMessage(botMessage);
  res.json({ success: true, message: botMessage });
});

// REST API endpoint: GET all rooms list (hiding passwords)
app.get('/api/rooms', (req, res) => {
  const rooms = loadChatRooms();
  const mappedRooms = rooms.map((r: any) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    isPrivate: r.isPrivate === true || !!r.password,
    createdBy: r.createdBy || 'System'
  }));
  res.json(mappedRooms);
});

// REST API endpoint: POST create a custom room (public or password-protected private)
app.post('/api/rooms', (req, res) => {
  const { name, description, isPrivate, password, createdBy } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: "Room name is required." });
  }

  const newRoom = {
    id: `room_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: name.trim().substring(0, 30),
    description: (description || '').trim().substring(0, 120),
    isPrivate: isPrivate === true || !!password,
    password: password ? password.trim() : undefined,
    createdBy: createdBy ? createdBy.trim().substring(0, 20) : 'Gamer'
  };

  saveChatRoom(newRoom);

  res.json({
    success: true,
    room: {
      id: newRoom.id,
      name: newRoom.name,
      description: newRoom.description,
      isPrivate: newRoom.isPrivate,
      createdBy: newRoom.createdBy
    }
  });
});

// REST API endpoint: POST verify room password
app.post('/api/rooms/verify', (req, res) => {
  const { roomId, password } = req.body;
  if (!roomId) {
    return res.status(400).json({ error: "roomId parameter is required." });
  }

  const rooms = loadChatRooms();
  const room = rooms.find((r: any) => r.id === roomId);
  if (!room) {
    return res.status(454).json({ error: "Room not found." });
  }

  if (!room.password) {
    // Public room
    return res.json({ success: true });
  }

  if (room.password === (password || '').trim()) {
    return res.json({ success: true });
  } else {
    return res.json({ success: false, error: "Incorrect password code for this private room." });
  }
});

// REST API endpoint: GET /api/games/search
app.get('/api/games/search', async (req, res) => {
  const query = (req.query.q as string || '').trim().toLowerCase();
  const allowAI = req.query.ai === 'true';

  if (!query) {
    return res.json(PRELOADED_GAMES);
  }

  // 1. Search locally in preloaded games
  const matchedGames = PRELOADED_GAMES.filter(game =>
    game.title.toLowerCase().includes(query) ||
    game.genre.toLowerCase().includes(query) ||
    game.platforms.some(p => p.toLowerCase().includes(query))
  );

  // If local found match and we aren't forcing AI, return it immediately
  if (matchedGames.length > 0 && !allowAI) {
    return res.json(matchedGames);
  }

  // 2. Fall back to Gemini if AI searching is enabled or forced due to no local match found
  if (ai) {
    try {
      console.log(`Querying Gemini to search game details for: ${query}`);
      // Instruct Gemini to return accurate details of the game requested or best matched game
      const prompt = `Search details about the video game "${query}". If it exists, retrieve its actual correct facts. If it doesn't exist, search the closest matching popular game and provide details. Returns a structured JSON game model including its official site, price details, and typical active deals at official retailers.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: `You are a video game encyclopedia database. Return accurate facts. 
Ensure "releaseYear" is a simple string containing only the year (e.g. "2018"). 
Rating should be a number between 1.0 and 10.0. 
Provide a dynamic "bannerColor" which is a valid Tailwind CSS gradient definition (e.g., "from-violet-700 to-indigo-950", or "from-indigo-600 to-neutral-900"). 
Key features must be an array of exactly 4 strings.
"isPaid" must be a boolean indicating if the game requires a purchase to play.
"price" should be a release estimate or standard digital MSRP (e.g., "$59.99" or "Free to Play").
"officialSite" must be a helper link. If the game has a direct website, use it. Otherwise, build an on-the-fly Google Search helper URL: "https://www.google.com/search?q=buy+"+encodeURIComponent(title)+"+official+site".
"screenshotUrl" must be the official Steam Store header banner image using the exact App ID format: "https://shared.fastly.steamstatic.com/store_images/steam/apps/<appid>/header.jpg" (substitute <appid> with the actual Steam Store App ID of this game). If the game is not on Steam (like Minecraft, Roblox, or Fortnite), return an authentic high-resolution official key art or promotional image URL of that specific game from a reliable media site. Never return generic computer parts or unrelated abstract photos.
"screenshots" must be an array of exactly 2 gameplay screenshot URLs of this specific game from the internet or Steam CDN (e.g., "https://shared.fastly.steamstatic.com/store_images/steam/apps/<appid>/ss_844359bb0e7fa69966144e0586e343cc740875e4.1920x1080.jpg").
"discountDeals" is an array of 2 to 3 objects representing verified legitimate platforms to buy/get the game with discounts (Steam, Epic Store, GOG, Humble Bundle, PlayStation Store, Xbox, or Nintendo).
Ensure "purchaseUrl" inside "discountDeals" is a real-working search query link so players don't hit 404s. Example format: "https://store.steampowered.com/search/?term="+encodeURIComponent(title) or "https://www.gog.com/en/games?query="+encodeURIComponent(title).`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              genre: { type: Type.STRING },
              platforms: { type: Type.ARRAY, items: { type: Type.STRING } },
              rating: { type: Type.NUMBER },
              releaseYear: { type: Type.STRING },
              developer: { type: Type.STRING },
              keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
              bannerColor: { type: Type.STRING },
              isPaid: { type: Type.BOOLEAN },
              price: { type: Type.STRING },
              officialSite: { type: Type.STRING },
              screenshotUrl: { type: Type.STRING },
              screenshots: { type: Type.ARRAY, items: { type: Type.STRING } },
              discountDeals: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    storeName: { type: Type.STRING },
                    originalPrice: { type: Type.STRING },
                    dealPrice: { type: Type.STRING },
                    discountPercent: { type: Type.STRING },
                    savings: { type: Type.STRING },
                    purchaseUrl: { type: Type.STRING }
                  },
                  required: ['storeName', 'originalPrice', 'dealPrice', 'discountPercent', 'savings', 'purchaseUrl']
                }
              }
            },
            required: ['title', 'description', 'genre', 'platforms', 'rating', 'releaseYear', 'developer', 'keyFeatures', 'bannerColor', 'isPaid', 'price', 'officialSite', 'screenshotUrl', 'screenshots', 'discountDeals']
          }
        }
      });

      const responseText = response.text ? response.text.trim() : '';
      if (responseText) {
        const gameData = JSON.parse(responseText);
        const dynamicGame = {
          id: `ai_${Date.now()}`,
          ...gameData
        };
        // Return a combined list emphasizing the AI finding
        return res.json([dynamicGame, ...matchedGames]);
      }
    } catch (err) {
      console.error("Gemini Game Search lookup failed, returning local partial matches", err);
    }
  }

  // Fallback to local filtering if Gemini fails or is not configured
  res.json(matchedGames);
});

// REST API endpoint: POST /api/suggest-game
app.post('/api/suggest-game', async (req, res) => {
  const { profile, userRequirements } = req.body;

  if (!profile) {
    return res.status(400).json({ error: "UserProfile configuration is required." });
  }

  const nickname = profile.nickname || "Gamer";
  const favoriteGenre = profile.favoriteGenre || "Any";
  const favoritePlatform = profile.favoritePlatform || "PC";
  const playStyle = profile.playStyle || "Casual";
  const requirements = userRequirements || "None specified, please suggest some absolute classic staples!";

  // Default deterministic recommendation in case Gemini API is not initialized or errors out
  const fallbackResult = {
    archetypeTitle: "Ultimate Hybrid Gamer",
    archetypeDescription: `Hello ${nickname}! You demonstrate a versatile appreciation for games. Based on your favorite, ${favoriteGenre}, on ${favoritePlatform}, you balance engaging in micro-mechanics with community or world aesthetics.`,
    overallAdvice: "Try expanding your list with epic action adventures or creative sandbox setups. Check out Elden Ring or Baldur\'s Gate 3!",
    suggestions: PRELOADED_GAMES.slice(0, 3).map(g => ({
      ...g,
      whyItFits: `This perfectly supports your playstyle of ${playStyle} gaming with fantastic worldbuilding and platforms alignment.`,
      matchScore: 92
    }))
  };

  if (!ai) {
    return res.json(fallbackResult);
  }

  try {
    const promptMessage = `
    User Profile:
    - Nickname: "${nickname}"
    - Favorite Genre: "${favoriteGenre}"
    - Favorite Platform: "${favoritePlatform}"
    - Play Style: "${playStyle}"
    
    User Specific Requirements / Custom Desires:
    "${requirements}"
    
    Please analyze this gamer's profile and requirements, identify their Gaming Archetype name (e.g. "Chronicles Explorer", "Competitive Glitched Catalyst", "Sandbox Creative Architect", "Infinite Strategist"), write a custom welcoming gaming description, provide an Overall Master Advice text, and suggest exactly 3 great video games (existing actual games) that match their profile. Each suggestion must include a "whyItFits" personalized paragraph and a "matchScore" out of 100 representing how perfectly it maps to their profile.
    `;

    console.log(`Requesting Game suggestions from Gemini for user profile ${nickname}`);
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptMessage,
      config: {
        systemInstruction: `You are the master Gamer Matchmaker AI. You analyze gaming preferences and find games that users will absolutely fall in love with. Release year must be a year string e.g. "2023". Rating is a numeral out of 10. matchScore is an integer between 75 and 100.
"screenshotUrl" must be the official Steam Store header banner image using the exact App ID format: "https://shared.fastly.steamstatic.com/store_images/steam/apps/<appid>/header.jpg" (substitute <appid> with the actual Steam Store App ID of this game). If the game is not on Steam (like Minecraft, Roblox, or Fortnite), return an authentic high-resolution official key art or promotional image URL of that specific game. Never return generic computer parts or unrelated abstract photos.
"screenshots" must be an array of exactly 2 gameplay screenshot URLs of this specific game from the internet or Steam CDN (e.g., "https://shared.fastly.steamstatic.com/store_images/steam/apps/<appid>/ss_844359bb0e7fa69966144e0586e343cc740875e4.1920x1080.jpg").
Be encouraging, precise, and professional. Ensure custom banner colors are matching Tailwind gradient styles (e.g. "from-amber-600 to-stone-900").`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            archetypeTitle: { type: Type.STRING },
            archetypeDescription: { type: Type.STRING },
            overallAdvice: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  genre: { type: Type.STRING },
                  platforms: { type: Type.ARRAY, items: { type: Type.STRING } },
                  rating: { type: Type.NUMBER },
                  releaseYear: { type: Type.STRING },
                  developer: { type: Type.STRING },
                  keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
                  bannerColor: { type: Type.STRING },
                  whyItFits: { type: Type.STRING },
                  matchScore: { type: Type.INTEGER },
                  screenshotUrl: { type: Type.STRING },
                  screenshots: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['title', 'description', 'genre', 'platforms', 'rating', 'releaseYear', 'developer', 'keyFeatures', 'bannerColor', 'whyItFits', 'matchScore', 'screenshotUrl', 'screenshots']
              }
            }
          },
          required: ['archetypeTitle', 'archetypeDescription', 'overallAdvice', 'suggestions']
        }
      }
    });

    const textOutput = response.text ? response.text.trim() : '';
    if (textOutput) {
      const matchmakerData = JSON.parse(textOutput);
      // Generate ids for new suggestions
      matchmakerData.suggestions = matchmakerData.suggestions.map((item: any, idx: number) => ({
        id: `ai_match_${idx}_${Date.now()}`,
        ...item
      }));
      return res.json(matchmakerData);
    } else {
      throw new Error("Empty response returned from Gemini.");
    }

  } catch (error) {
    console.error("Gemini Matchmaker generating failed, invoking fallback structure:", error);
    res.json(fallbackResult);
  }
});

// Real-Time Community translation API
app.post('/api/translate', async (req, res) => {
  const { text, targetLanguage } = req.body;
  if (!text || !targetLanguage) {
    return res.status(400).json({ error: "Text and targetLanguage are required." });
  }

  if (!ai) {
    return res.json({ translatedText: `[Offline Fallback Mode] ${text}` });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are an elite instant translation agent for a global gaming community network. Translate the following text into the target language "${targetLanguage}".

Text to translate:
"""
${text}
"""

Guidelines:
1. Translate accurately, retaining any gaming jargon, abbreviations (e.g., UI, FPS, Speedrun, CD), slang, and original tone (e.g. enthusiastic, competitive, humorous).
2. Do NOT add any preamble, conversational greeting, or explanatory wrapping. Match the output format exactly.
3. Return ONLY the translated string value directly from the start.`,
    });

    const translatedText = response.text ? response.text.trim() : text;
    res.json({ translatedText });
  } catch (error) {
    console.error("Real-time translation failed, returning original text:", error);
    res.json({ translatedText: text });
  }
});

// Configure Vite integration
async function startWebProject() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Gameverse Server] Global community server booted at local port http://localhost:${PORT}`);
  });
}

startWebProject();

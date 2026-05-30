import { Game, QuizQuestion } from '../types';

export const PRELOADED_GAMES: Game[] = [
  {
    id: 'g1',
    title: 'Elden Ring',
    description: 'An epic action-RPG set in a vast, dark fantasy world created by Hidetaka Miyazaki and George R. R. Martin. Players traverse the Lands Between, battling demigods to claim the Elden Ring.',
    genre: 'Action RPG',
    platforms: ['PC', 'PlayStation 5', 'PlayStation 4', 'Xbox Series X/S', 'Xbox One'],
    rating: 9.7,
    releaseYear: '2022',
    developer: 'FromSoftware',
    keyFeatures: ['Gargantuan Open World', 'Challenging Combat', 'Rich Ambient Lore', 'Deep Character Customization'],
    bannerColor: 'from-amber-700 to-amber-950',
    isPaid: true,
    price: '$59.99',
    officialSite: 'https://www.bandainamcoent.com/games/elden-ring',
    screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1245620/header.jpg',
    screenshots: [
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/1245620/ss_844359bb0e7fa69966144e0586e343cc740875e4.1920x1080.jpg',
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/1245620/ss_b8862f9397f394c16a8047970d4681615a133b38.1920x1080.jpg'
    ],
    discountDeals: [
      { storeName: 'Steam Store', originalPrice: '$59.99', dealPrice: '$39.59', discountPercent: '34%', savings: '$20.40', purchaseUrl: 'https://store.steampowered.com/app/1245620/ELDEN_RING/', isOfficial: true },
      { storeName: 'Humble Bundle Store', originalPrice: '$59.99', dealPrice: '$41.99', discountPercent: '30%', savings: '$18.00', purchaseUrl: 'https://www.humblebundle.com/store/elden-ring', isOfficial: true },
      { storeName: 'Green Man Gaming', originalPrice: '$59.99', dealPrice: '$37.19', discountPercent: '38%', savings: '$22.80', purchaseUrl: 'https://www.greenmangaming.com/games/elden-ring-pc/', isOfficial: true }
    ]
  },
  {
    id: 'g2',
    title: 'Baldur\'s Gate 3',
    description: 'An incredibly rich story-driven party RPG set in the universe of Dungeons & Dragons. Choose from a wide selection of D&D races and classes, or play as an origin character with a unique storyline.',
    genre: 'Turn-Based RPG',
    platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S', 'macOS'],
    rating: 9.8,
    releaseYear: '2023',
    developer: 'Larian Studios',
    keyFeatures: ['Unparalleled Choice & Consequence', 'Turn-Based Combat', 'Rich Narrative and Companions', 'Co-op Multiplayer'],
    bannerColor: 'from-purple-800 to-indigo-950',
    isPaid: true,
    price: '$59.99',
    officialSite: 'https://baldursgate3.game/',
    screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1086940/header.jpg',
    screenshots: [
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/1086940/ss_13615456f3f0cc6743bbf608358485c2c7f66a7f.1920x1080.jpg',
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/1086940/ss_49df999ac82a99e74cb2e20dcc7de97d81a9657b.1920x1080.jpg'
    ],
    discountDeals: [
      { storeName: 'GOG DRM-Free Store', originalPrice: '$59.99', dealPrice: '$47.99', discountPercent: '20%', savings: '$12.00', purchaseUrl: 'https://www.gog.com/en/game/baldurs_gate_3', isOfficial: true },
      { storeName: 'Steam Store', originalPrice: '$59.99', dealPrice: '$49.79', discountPercent: '17%', savings: '$10.20', purchaseUrl: 'https://store.steampowered.com/app/1086940/Baldurs_Gate_3/', isOfficial: true }
    ]
  },
  {
    id: 'g3',
    title: 'Minecraft',
    description: 'A classic sandbox game that allows players to build, mine, craft, and explore inside an infinitely generating blocky world. Play in creative mode with unlimited resources or survival mode to battle perils.',
    genre: 'Sandbox / Survival',
    platforms: ['PC', 'PlayStation 4', 'PlayStation 5', 'Xbox One', 'Xbox Series X/S', 'Nintendo Switch', 'iOS', 'Android'],
    rating: 9.5,
    releaseYear: '2011',
    developer: 'Mojang Studios',
    keyFeatures: ['Infinite Creative Freedom', 'Resource Gathering & Crafting', 'Procedural World Generation', 'Cooperative Server Play'],
    bannerColor: 'from-emerald-700 to-teal-950',
    isPaid: true,
    price: '$29.99',
    officialSite: 'https://www.minecraft.net',
    screenshotUrl: 'https://gmedia.playstation.com/is/image/SIEPDC/minecraft-key-art-02-en-14jul20?$facebook$',
    screenshots: [
      'https://images.live.game-update.de/629de4bf-2d92-custom/f67f08b3a7be1772deab36ba2a730bf18df6cdca/minecraft.jpg'
    ],
    discountDeals: [
      { storeName: 'Official Microsoft Web Store', originalPrice: '$29.99', dealPrice: '$29.99', discountPercent: '0%', savings: '$0.00', purchaseUrl: 'https://www.minecraft.net/en-us/store/minecraft-deluxe-collection-pc', isOfficial: true }
    ]
  },
  {
    id: 'g4',
    title: 'Cyberpunk 2077',
    description: 'An open-world, action-adventure RPG set in Night City, a megalopolis obsessed with power, glamour, and body modification. Take on the role of V, a mercenary outlaw searching for a one-of-a-kind implant.',
    genre: 'Sci-Fi Action RPG',
    platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S', 'PlayStation 4', 'Xbox One'],
    rating: 8.9,
    releaseYear: '2020',
    developer: 'CD Projekt Red',
    keyFeatures: ['Immersive Neon Metropolis', 'First-Person Combat & Hacking', 'Deep Storytelling & Cyberware', 'Stellar Keanu Reeves Co-starring'],
    bannerColor: 'from-yellow-600 to-rose-950',
    isPaid: true,
    price: '$59.99',
    officialSite: 'https://www.cyberpunk.net',
    screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1091500/header.jpg',
    screenshots: [
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/1091500/ss_e1e19460064d74a9b6c694a4c5cdbf95318dbfa9.1920x1080.jpg',
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/1091500/ss_96ff2d60920ce660db70ba26c9f28d70aeb0fffc.1920x1080.jpg'
    ],
    discountDeals: [
      { storeName: 'Epic Games Store', originalPrice: '$59.99', dealPrice: '$29.99', discountPercent: '50%', savings: '$30.00', purchaseUrl: 'https://store.epicgames.com/en-US/p/cyberpunk-2077', isOfficial: true },
      { storeName: 'GOG DRM-Free Store', originalPrice: '$59.99', dealPrice: '$29.99', discountPercent: '50%', savings: '$30.00', purchaseUrl: 'https://www.gog.com/en/game/cyberpunk_2077', isOfficial: true },
      { storeName: 'Steam Store', originalPrice: '$59.99', dealPrice: '$29.99', discountPercent: '50%', savings: '$30.00', purchaseUrl: 'https://store.steampowered.com/app/1091500/Cyberpunk_2077/', isOfficial: true }
    ]
  },
  {
    id: 'g5',
    title: 'Hades',
    description: 'A rogue-like dungeon crawler where you defy the god of the dead as you hack and slash your way out of the Underworld of Greek myth. Every escape attempt offers unique power boosts from the Olympian gods.',
    genre: 'Rogue-like Action',
    platforms: ['PC', 'PlayStation 5', 'PlayStation 4', 'Xbox', 'Nintendo Switch', 'iOS'],
    rating: 9.6,
    releaseYear: '2020',
    developer: 'Supergiant Games',
    keyFeatures: ['Hyper-responsive Combat', 'Stellar Greek Myth Adaptation', 'Highly Replayable Rogue-like Loops', 'Award-winning Soundtrack & Voice acting'],
    bannerColor: 'from-red-700 to-stone-950',
    isPaid: true,
    price: '$24.99',
    officialSite: 'https://www.supergiantgames.com/games/hades/',
    screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1145360/header.jpg',
    screenshots: [
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/1145360/ss_891e459db44d32e60475968b5a0346be7688229b.1920x1080.jpg'
    ],
    discountDeals: [
      { storeName: 'Epic Games Store', originalPrice: '$24.99', dealPrice: '$12.49', discountPercent: '50%', savings: '$12.50', purchaseUrl: 'https://store.epicgames.com/en-US/p/hades', isOfficial: true },
      { storeName: 'Steam Store', originalPrice: '$24.99', dealPrice: '$12.49', discountPercent: '50%', savings: '$12.50', purchaseUrl: 'https://store.steampowered.com/app/1145360/Hades/', isOfficial: true }
    ]
  },
  {
    id: 'g6',
    title: 'Stardew Valley',
    description: 'You\'ve inherited your grandfather\'s old farm plot in Stardew Valley. Armed with hand-me-down tools and a few coins, you set out to begin your new life, transforming overgrown fields into a thriving farm.',
    genre: 'Cozy Farming Sim',
    platforms: ['PC', 'Nintendo Switch', 'PlayStation 4', 'Xbox One', 'macOS', 'iOS', 'Android'],
    rating: 9.4,
    releaseYear: '2016',
    developer: 'ConcernedApe',
    keyFeatures: ['Soothing Farming & Fishing', 'Village Relationships and Marriage', 'Hidden Mine Exploration', 'Local & Online Multiplayer'],
    bannerColor: 'from-cyan-700 to-sky-950',
    isPaid: true,
    price: '$14.99',
    officialSite: 'https://www.stardewvalley.net',
    screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/413150/header.jpg',
    screenshots: [
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/413150/ss_37bc9e05f6e8104bdca8e137f8ed22c4f6916848.1920x1080.jpg'
    ],
    discountDeals: [
      { storeName: 'GOG DRM-Free Store', originalPrice: '$14.99', dealPrice: '$11.99', discountPercent: '20%', savings: '$3.00', purchaseUrl: 'https://www.gog.com/en/game/stardew_valley', isOfficial: true },
      { storeName: 'Steam Store', originalPrice: '$14.99', dealPrice: '$11.99', discountPercent: '20%', savings: '$3.00', purchaseUrl: 'https://store.steampowered.com/app/413150/Stardew_Valley/', isOfficial: true }
    ]
  },
  {
    id: 'g7',
    title: 'Civilization VI',
    description: 'A turn-based strategy 4X game where you attempt to build an empire to stand the test of time. Rule from the Stone Age to the Information Age, directing research, diplomacy, and military campaigns.',
    genre: 'Grand Strategy 4X',
    platforms: ['PC', 'macOS', 'PlayStation 4', 'Xbox One', 'Nintendo Switch', 'iOS', 'Android'],
    rating: 9.0,
    releaseYear: '2016',
    developer: 'Firaxis Games',
    keyFeatures: ['Turn-based Hex Grid Tactics', 'Technological & Cultural Research', 'Global Faction Diplomacy', 'Multiple Victory Pathways'],
    bannerColor: 'from-blue-700 to-slate-950',
    isPaid: true,
    price: '$59.99',
    officialSite: 'https://civilization.com',
    screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/289070/header.jpg',
    screenshots: [
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/289070/ss_69e1f5791c10d32bb3da7f1540306be75e533c39.1920x1080.jpg'
    ],
    discountDeals: [
      { storeName: 'Steam Store', originalPrice: '$59.99', dealPrice: '$8.99', discountPercent: '85%', savings: '$51.00', purchaseUrl: 'https://store.steampowered.com/app/289070/Sid_Meiers_Civilization_VI/', isOfficial: true },
      { storeName: 'Epic Games Store', originalPrice: '$59.99', dealPrice: '$11.99', discountPercent: '80%', savings: '$48.00', purchaseUrl: 'https://store.epicgames.com/en-US/p/sid-meiers-civilization-vi', isOfficial: true }
    ]
  },
  {
    id: 'g8',
    title: 'Hollow Knight',
    description: 'An elegantly framed Metroidvania action-adventure set in the vast ruined kingdom of bugs and heroes. Explore twisting caverns, battle tainted creatures, and befriending bizarre bugs.',
    genre: 'Metroidvania',
    platforms: ['PC', 'PlayStation 4', 'Xbox One', 'Nintendo Switch', 'macOS'],
    rating: 9.5,
    releaseYear: '2017',
    developer: 'Team Cherry',
    keyFeatures: ['Intricate Interconnected World', 'Precise 2D Platforming', 'Atmospheric Aesthetic & Audio', 'Demanding & Rewarding Boss Fights'],
    bannerColor: 'from-slate-700 to-indigo-950',
    isPaid: true,
    price: '$14.99',
    officialSite: 'https://www.hollowknight.com',
    screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/367520/header.jpg',
    screenshots: [
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/367520/ss_56f8f78082987a02795a2bd1a144de9ed58f0003.1920x1080.jpg'
    ],
    discountDeals: [
      { storeName: 'Humble Bundle Store', originalPrice: '$14.99', dealPrice: '$7.49', discountPercent: '50%', savings: '$7.50', purchaseUrl: 'https://www.humblebundle.com/store/hollow-knight', isOfficial: true },
      { storeName: 'Steam Store', originalPrice: '$14.99', dealPrice: '$7.49', discountPercent: '50%', savings: '$7.50', purchaseUrl: 'https://store.steampowered.com/app/367520/Hollow_Knight/', isOfficial: true }
    ]
  },
  {
    id: 'g9',
    title: 'Apex Legends',
    description: 'A free-to-play battle royale hero shooter where legendary characters with powerful abilities team up to battle for fame and fortune on the fringes of the Frontier.',
    genre: 'FPS Battle Royale',
    platforms: ['PC', 'PlayStation 4', 'PlayStation 5', 'Xbox One', 'Xbox Series X/S', 'Nintendo Switch'],
    rating: 8.8,
    releaseYear: '2019',
    developer: 'Respawn Entertainment',
    keyFeatures: ['Tactical Team-based Hero Play', 'Fast-paced Sliding Movement', 'Comprehensive Ping Signaling System', 'Evolving Seasonal Content Map'],
    bannerColor: 'from-orange-600 to-neutral-950',
    isPaid: false,
    price: 'Free-to-Play',
    officialSite: 'https://www.ea.com/games/apex-legends',
    screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1172470/header.jpg',
    screenshots: [
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/1172470/ss_e1d9ea49d79383626eebacfc4bd5a5bf06c551af.1920x1080.jpg'
    ],
    discountDeals: [
      { storeName: 'Steam Store (Download)', originalPrice: 'Free', dealPrice: 'Free', discountPercent: '0%', savings: '$0.00', purchaseUrl: 'https://store.steampowered.com/app/1172470/Apex_Legends/', isOfficial: true },
      { storeName: 'EA App Store', originalPrice: 'Free', dealPrice: 'Free', discountPercent: '0%', savings: '$0.00', purchaseUrl: 'https://www.ea.com/games/apex-legends/play-now/pc', isOfficial: true }
    ]
  },
  {
    id: 'g10',
    title: 'RimWorld',
    description: 'A sci-fi colony sim driven by an intelligent AI storyteller. Generates stories by simulating psychology, ecology, gunplay, melee combat, climate, biomes, diplomacy, medicine, and resource trades.',
    genre: 'Colony Simulation',
    platforms: ['PC', 'macOS', 'Linux', 'PlayStation 4', 'Xbox One'],
    rating: 9.3,
    releaseYear: '2018',
    developer: 'Ludeon Studios',
    keyFeatures: ['AI Storyteller Directing Disasters', 'Complex Pawn Psychology & Injuries', 'Base Planning & Automated Defenses', 'Extremely Rich Modding Ecosystem'],
    bannerColor: 'from-stone-700 to-orange-950',
    isPaid: true,
    price: '$34.99',
    officialSite: 'https://rimworldgame.com',
    screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/294100/header.jpg',
    screenshots: [
      'https://shared.fastly.steamstatic.com/store_images/steam/apps/294100/ss_168f188fa6c567882200dc8a9ef33dc4ce824194.1920x1080.jpg'
    ],
    discountDeals: [
      { storeName: 'Steam Store', originalPrice: '$34.99', dealPrice: '$27.99', discountPercent: '20%', savings: '$7.00', purchaseUrl: 'https://store.steampowered.com/app/294100/RimWorld/', isOfficial: true }
    ]
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    text: "When starting a new game, what excites you the most?",
    options: [
      {
        text: "Traversing a massive, beautiful map uncovering hidden locations and lore.",
        archetype: "Explorer",
        description: "You love discovery, dynamic atmosphere, and freedom of choice."
      },
      {
        text: "Perfecting complex mechanics to defeat high-difficulty bosses or earn high rank score badges.",
        archetype: "Achiever",
        description: "You thrive on master-level gameplay mechanics, progression systems, and challenging milestones."
      },
      {
        text: "Forming squads, coordinating strategies with friends, or trading items in a live global economy.",
        archetype: "Socializer",
        description: "You value community interaction, cooperative play, and real human links."
      },
      {
        text: "Building complex systems, managing production workflows, or commanding battlefield grids.",
        archetype: "Tactician",
        description: "You enjoy strategic planning, intellectual management, and optimizing parameters."
      }
    ]
  },
  {
    id: 2,
    text: "How do you feel about game difficulty?",
    options: [
      {
        text: "I prefer moderate or adaptive difficulty so I can focus on ambient exploration and aesthetic vibes.",
        archetype: "Explorer",
        description: "Vibe / World detail > stress limits"
      },
      {
        text: "The harder the better. Defeating tough challenges is the absolute sweetest reward.",
        archetype: "Achiever",
        description: "Challenging gameplay fuels you."
      },
      {
        text: "I do not mind the difficulty level as long as I can share the fun (or misery) with other players.",
        archetype: "Socializer",
        description: "Shared gaming memories over solo runs."
      },
      {
        text: "I prefer difficulty that requires deep planning, resource allocation, and turning gears, not just fast reflexes.",
        archetype: "Tactician",
        description: "Strategy in focus over keyboard-mashing metrics."
      }
    ]
  },
  {
    id: 3,
    text: "What is your reaction if you hit an unexpected roadblock or lose a match?",
    options: [
      {
        text: "I'll wander off to a completely different part of the map or try experimental fun mechanics instead.",
        archetype: "Explorer",
        description: "Adapts by finding alternative side quests"
      },
      {
        text: "I'll immediately research tips, practice my reflexes, and defeat the obstacle with raw skill.",
        archetype: "Achiever",
        description: "Perseveres through dedication and practice"
      },
      {
        text: "I'll group up with stronger friends or laugh off the losses in general chat grids.",
        archetype: "Socializer",
        description: "Leverages social structures or team bonding"
      },
      {
        text: "I'll pause, analyze my loadout stats, tweak my squad formation, and retry with a restructured tactical approach.",
        archetype: "Tactician",
        description: "Treats defeat as a optimization math problem"
      }
    ]
  },
  {
    id: 4,
    text: "Which of these game interfaces would attract you the most?",
    options: [
      {
        text: "A completely clean, cinematic interface with glowing exploration compass lines.",
        archetype: "Explorer",
        description: "Immersive environmental layout"
      },
      {
        text: "A progress tracker filled with experience bars, badges, rare loot lists, and leaderboard rankings.",
        archetype: "Achiever",
        description: "Stat tracking and reward banners"
      },
      {
        text: "An active multiplayer hub chat, clan markers, and group invitations.",
        archetype: "Socializer",
        description: "Social and communication-oriented setups"
      },
      {
        text: "A detailed tactical overview panel, macro maps, inventory management grids, and queue bars.",
        archetype: "Tactician",
        description: "Heavy technical data control boards"
      }
    ]
  },
  {
    id: 5,
    text: "If you were designing your dream game, what would be its tagline?",
    options: [
      {
        text: "\"Lose yourself in an infinite, beautiful world with thousands of hidden secrets.\"",
        archetype: "Explorer",
        description: "Discovery and rich exploration"
      },
      {
        text: "\"Master devastating combat styles and rise to the absolute peak of power and rank.\"",
        archetype: "Achiever",
        description: "Accomplishment and mechanical skill"
      },
      {
        text: "\"Build a community, make lifelong allies, and create your own player empire together.\"",
        archetype: "Socializer",
        description: "Interactive cooperative play"
      },
      {
        text: "\"Formulate campaigns, layout grand factories, and govern complex simulation parameters.\"",
        archetype: "Tactician",
        description: "Simulation, production, and command planning"
      }
    ]
  }
];

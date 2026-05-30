import React, { useState } from 'react';
import { Gamepad2, Rocket, Radio, Flame, CheckCircle, PlusCircle, Hammer } from 'lucide-react';
import { Game } from '../types';

interface UpcomingReleasesSimulatorProps {
  onReleaseGame: (newGame: Game) => void;
  playFeedbackSound: (type: 'click' | 'success' | 'quest') => void;
}

interface PreconfiguredBlockbuster {
  title: string;
  genre: string;
  developer: string;
  description: string;
  price: string;
  platforms: string[];
  keyFeatures: string[];
  bannerColor: string;
  screenshotUrl: string;
}

export const UpcomingReleasesSimulator: React.FC<UpcomingReleasesSimulatorProps> = ({
  onReleaseGame,
  playFeedbackSound
}) => {
  const [customTitle, setCustomTitle] = useState('');
  const [customGenre, setCustomGenre] = useState('');
  const [customDeveloper, setCustomDeveloper] = useState('');
  const [customIsPaid, setCustomIsPaid] = useState(true);
  const [customPrice, setCustomPrice] = useState('$69.99');
  const [isFormExpanded, setIsFormExpanded] = useState(false);
  const [recentNotification, setRecentNotification] = useState<string | null>(null);

  // List of famous unreleased blockbusters
  const blockbusters: PreconfiguredBlockbuster[] = [
    {
      title: 'Grand Theft Auto VI',
      genre: 'Open-World Action Sandbox',
      developer: 'Rockstar Games',
      description: 'Head to Leonida, home to the neon-soaked streets of Vice City and beyond, in the most immersive evolution of the series yet. Built on RAGE next-gen systems.',
      price: '$69.99',
      platforms: ['PlayStation 5', 'Xbox Series X/S', 'PC'],
      keyFeatures: ['Next-Gen Realism', 'Dual Protagonist Story', 'Living Vice City Map', 'High-Risk Heists'],
      bannerColor: 'from-pink-600 to-amber-600',
      screenshotUrl: 'https://gmedia.playstation.com/is/image/SIEPDC/grand-theft-auto-v-screenshot-01-en-11jun20?$facebook$'
    },
    {
      title: 'The Elder Scrolls VI',
      genre: 'Fantasy Open-World RPG',
      developer: 'Bethesda Game Studios',
      description: 'The highly anticipated next chapter in the legendary Elder Scrolls franchise. Explore the rugged mountains, ancient ruins, and rich guilds of Hammerfell and High Rock.',
      price: '$69.99',
      platforms: ['PC', 'Xbox Series X/S'],
      keyFeatures: ['Infinite Open World', 'Dynamic Guild Networks', 'Deep Spellcraft & Magic', 'Next-Gen Creation Engine'],
      bannerColor: 'from-amber-700 to-stone-900',
      screenshotUrl: 'https://gmedia.playstation.com/is/image/SIEPDC/skyrim-keyart?$facebook$'
    },
    {
      title: 'The Witcher 4: Polaris',
      genre: 'Story-Driven Dark Fantasy RPG',
      developer: 'CD Projekt Red',
      description: 'A new saga begins. Polaris kicks off a brand new multi-game Witcher trilogy built on the extreme graphical power of Unreal Engine 5, featuring a new witcher school.',
      price: '$69.99',
      platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S'],
      keyFeatures: ['Unreal Engine 5 Graphics', 'Tactile Witcher Senses', 'Branching Narrative', 'Dynamic Monster Ecologies'],
      bannerColor: 'from-rose-900 to-neutral-950',
      screenshotUrl: 'https://images.live.game-update.de/629de4bf-2d92-custom/f67f08b3a7be1772deab36ba2a730bf18df6cdca/minecraft.jpg'
    },
    {
      title: 'Half-Life 3',
      genre: 'Atmospheric Sci-Fi Shooter',
      developer: 'Valve Corporation',
      description: 'The mythical climax of Gordon Freeman\'s battle against the Combine. Utilizing Source 3, featuring revolutionary interactive physics, dimensional shifting, and narrative closure.',
      price: '$59.99',
      platforms: ['PC', 'Steam Deck'],
      keyFeatures: ['Source 3 Physics Engine', 'Zero-Point Gravity Manipulation', 'Rich Linear Storytelling', 'Cooperative Portal Comms'],
      bannerColor: 'from-orange-600 to-zinc-950',
      screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/220/header.jpg'
    },
    {
      title: 'Metroid Prime 4: Beyond',
      genre: 'Sci-Fi Action Adventure',
      developer: 'Retro Studios',
      description: 'Samus Aran returns in an epoch-crossing battle against space pirates and a terrifying new galactic threat. Scan, sprint, and secure unexplored worlds.',
      price: '$59.99',
      platforms: ['Nintendo Switch', 'Switch 2'],
      keyFeatures: ['First-Person Scan Visors', 'Interstellar Portal Travel', 'Atmospheric Isolation Feel', 'Morph Ball Spatial Puzzling'],
      bannerColor: 'from-blue-700 to-violet-950',
      screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1245620/header.jpg'
    },
    {
      title: 'Death Stranding 2: On The Beach',
      genre: 'Auteur Cinematic Expedition',
      developer: 'Kojima Productions',
      description: 'Join Sam Porter Bridges and Fragile once more in a breathtaking, hauntingly cinematic journey to connect human outposts outside the UCA. Written and directed by Hideo Kojima.',
      price: '$69.99',
      platforms: ['PlayStation 5', 'PC'],
      keyFeatures: ['Ultra-fidelity Photogrammetry', 'Complex Logistic Planning', 'Cerebral Speculative Lore', 'All-star Hollywood Co-stars'],
      bannerColor: 'from-slate-800 to-cyan-950',
      screenshotUrl: 'https://shared.fastly.steamstatic.com/store_images/steam/apps/1091500/header.jpg'
    }
  ];

  const handleTriggerRelease = (gameData: PreconfiguredBlockbuster) => {
    playFeedbackSound('quest');

    const finalizedGame: Game = {
      id: `sim_g_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: gameData.title,
      description: gameData.description,
      genre: gameData.genre,
      platforms: gameData.platforms,
      rating: +(9.5 + Math.random() * 0.5).toFixed(1), // Legendary rating!
      releaseYear: '2026',
      developer: gameData.developer,
      keyFeatures: gameData.keyFeatures,
      bannerColor: gameData.bannerColor,
      screenshotUrl: gameData.screenshotUrl,
      screenshots: [
        gameData.screenshotUrl,
        'https://shared.fastly.steamstatic.com/store_images/steam/apps/1245620/ss_844359bb0e7fa69966144e0586e343cc740875e4.1920x1080.jpg'
      ],
      isPaid: true,
      price: gameData.price,
      officialSite: `https://www.google.com/search?q=${encodeURIComponent(gameData.title + ' official game website')}`,
      discountDeals: [
        {
          storeName: 'Direct Publisher Portal',
          originalPrice: gameData.price,
          dealPrice: gameData.price,
          discountPercent: '0%',
          savings: '$0.00',
          purchaseUrl: `https://www.google.com/search?q=${encodeURIComponent(gameData.title + ' release date pre-order')}`
        }
      ]
    };

    onReleaseGame(finalizedGame);
    triggerBannerNotification(`🚀 SIMULATED GLOBAL LAUNCH: "${gameData.title}" Has Released Worldwide! It is now the #1 Popular Game.`);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    playFeedbackSound('quest');

    const title = customTitle.trim();
    const developer = customDeveloper.trim() || 'Indie Pioneer Studio';
    const genre = customGenre.trim() || 'Super-Genre Mashup';

    const finalizedGame: Game = {
      id: `sim_custom_${Date.now()}`,
      title: title,
      description: `The world is in absolute awe as "${title}" crashes server grids globally. Released under intense critical acclaim, this masterpiece is rewriting gamplay standards.`,
      genre: genre,
      platforms: ['PC', 'PlayStation 5', 'Xbox Series X/S', 'Nintendo Switch'],
      rating: +(9.4 + Math.random() * 0.6).toFixed(1),
      releaseYear: '2026',
      developer: developer,
      keyFeatures: ['Groundbreaking Mechanic Loop', 'Ultra-Rich Procedural Systems', 'Player-driven Sandbox Freedom', 'Glorious Interactive Vibe'],
      bannerColor: 'from-indigo-600 to-fuchsia-950',
      screenshotUrl: 'https://images.live.game-update.de/629de4bf-2d92-custom/f67f08b3a7be1772deab36ba2a730bf18df6cdca/minecraft.jpg',
      screenshots: [
        'https://shared.fastly.steamstatic.com/store_images/steam/apps/1086940/ss_13615456f3f0cc6743bbf608358485c2c7f66a7f.1920x1080.jpg'
      ],
      isPaid: customIsPaid,
      price: customIsPaid ? customPrice : 'Free to Play',
      officialSite: `https://www.google.com/search?q=${encodeURIComponent(title)}`,
      discountDeals: [
        {
          storeName: 'Direct Steam Network',
          originalPrice: customIsPaid ? customPrice : '$0.00',
          dealPrice: customIsPaid ? customPrice : '$0.00',
          discountPercent: '0%',
          savings: '$0.00',
          purchaseUrl: `https://store.steampowered.com/search/?term=${encodeURIComponent(title)}`
        }
      ]
    };

    onReleaseGame(finalizedGame);
    triggerBannerNotification(`✨ GAMEMAKER DECK: "${title}" is OFFICIALLY RELEASED! Placed as Top Popular Favorite.`);
    
    // Reset form
    setCustomTitle('');
    setCustomGenre('');
    setCustomDeveloper('');
    setCustomPrice('$69.99');
    setIsFormExpanded(false);
  };

  const triggerBannerNotification = (msg: string) => {
    setRecentNotification(msg);
    setTimeout(() => {
      setRecentNotification(null);
    }, 6000);
  };

  return (
    <div className="bg-slate-900/30 border border-slate-850 rounded-2xl p-6 relative overflow-hidden backdrop-blur-xs flex flex-col justify-between self-stretch">
      {/* Dynamic Slide In Toast Notification */}
      {recentNotification && (
        <div className="absolute top-4 left-4 right-4 bg-indigo-950 border border-indigo-500/50 text-indigo-200 px-4 py-3 rounded-xl shadow-2xl flex items-center justify-between gap-3 animate-bounce z-40">
          <div className="flex items-center gap-2 text-xs font-mono font-bold select-none">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
            <span>{recentNotification}</span>
          </div>
          <button 
            onClick={() => setRecentNotification(null)}
            className="text-indigo-400 hover:text-white font-bold text-xs"
          >
            DISMISS
          </button>
        </div>
      )}

      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 mb-4">
          <div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-2.5 py-0.5 rounded uppercase tracking-wider font-bold">
              INDUSTRY RELEASE BOARD
            </span>
            <h3 className="text-base font-black text-white mt-1.5 flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-emerald-400" />
              FAMOUS RELEASES & SIMULATOR DECK
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulate high-profile industry launches. Releasing a game automatically rotates the <strong>Popular Gamer Favourites</strong> highlight carousel on the fly!
            </p>
          </div>

          <button
            onClick={() => {
              playFeedbackSound('click');
              setIsFormExpanded(!isFormExpanded);
            }}
            className="flex items-center gap-1.5 bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-white px-3.5 py-1.5 border border-slate-700 rounded-lg text-xs font-bold uppercase transition select-none cursor-pointer"
          >
            {isFormExpanded ? (
              <>
                Cancel Builder
              </>
            ) : (
              <>
                <PlusCircle className="w-3.5 h-3.5 text-emerald-400" /> Build Custom Game
              </>
            )}
          </button>
        </div>

        {/* Custom Release Form */}
        {isFormExpanded && (
          <form onSubmit={handleCustomSubmit} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 mb-5 space-y-3.5 animate-fadeIn">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-2 mb-2">
              <Hammer className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">CREATIVE GAME DEPLOYMENT LAB</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] uppercase text-slate-500 font-bold select-none mb-1">GAME TITLE *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Witcher 5: Wild Return"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full bg-slate-900/70 border border-slate-800 text-white rounded px-3 py-1.5 text-xs outline-none focus:border-emerald-500/50"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-slate-500 font-bold select-none mb-1">MASHUP GENRE</label>
                <input
                  type="text"
                  placeholder="e.g. MMORPG Cyberpunk Sandbox"
                  value={customGenre}
                  onChange={(e) => setCustomGenre(e.target.value)}
                  className="w-full bg-slate-900/70 border border-slate-800 text-white rounded px-3 py-1.5 text-xs outline-none focus:border-emerald-500/50"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-slate-500 font-bold select-none mb-1">PUBLISHING STUDIO</label>
                <input
                  type="text"
                  placeholder="e.g. CD Projekt Blue"
                  value={customDeveloper}
                  onChange={(e) => setCustomDeveloper(e.target.value)}
                  className="w-full bg-slate-900/70 border border-slate-800 text-white rounded px-3 py-1.5 text-xs outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-900/50">
              <div className="flex items-center gap-4 text-xs">
                <label className="flex items-center gap-1.5 text-slate-400 select-none cursor-pointer text-[11px]">
                  <input
                    type="checkbox"
                    checked={customIsPaid}
                    onChange={(e) => setCustomIsPaid(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  PAID ACCESS MODEL
                </label>

                {customIsPaid && (
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-500 font-bold">MSRP:</span>
                    <input
                      type="text"
                      value={customPrice}
                      onChange={(e) => setCustomPrice(e.target.value)}
                      className="bg-slate-900 w-20 border border-slate-800 text-white rounded px-2 py-0.5 text-xs text-center"
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-505 text-white text-xs px-4 py-1.5 rounded font-extrabold uppercase tracking-widest transition flex items-center gap-1 cursor-pointer"
              >
                <Rocket className="w-3.5 h-3.5" /> DEPLOY TO GALAXY
              </button>
            </div>
          </form>
        )}

        {/* Horizontal scroll grid of preconfigured blockbusters */}
        <div>
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5 select-none">
            <Flame className="w-3.5 h-3.5 text-orange-400" /> FAMOUS TITLES IN PRE-PRODUCTION (LAUNCH ONE TO POPULATE THE HOME RELEASES!)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {blockbusters.map((game, i) => (
              <div
                key={i}
                className="bg-slate-950/30 border border-slate-850/80 rounded-xl p-3.5 flex flex-col justify-between hover:border-slate-800 transition"
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[8px] font-mono text-slate-500 font-bold uppercase tracking-wider truncate">
                      {game.developer}
                    </span>
                    <span className="text-[9px] font-mono text-amber-500 font-brand font-bold bg-amber-950/30 border border-amber-900/30 px-1.5 py-0.2 rounded-full">
                      EXPECTED {game.price}
                    </span>
                  </div>

                  <h5 className="text-white text-xs font-black mt-2 uppercase tracking-wide">
                    {game.title}
                  </h5>

                  <p className="text-[10.5px] text-slate-400 leading-normal line-clamp-2 mt-1 italic">
                    "{game.description}"
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-900/80 pt-3">
                  <div className="flex gap-1">
                    {game.platforms.slice(0, 2).map((p, idx) => (
                      <span key={idx} className="bg-slate-900 border border-slate-800/80 text-[7px] text-slate-500 font-mono px-1 rounded-sm uppercase tracking-wide">
                        {p}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => handleTriggerRelease(game)}
                    className="bg-emerald-950/80 hover:bg-emerald-900 hover:border-emerald-550 border border-emerald-900/40 text-emerald-400 text-[10px] px-3 py-1 rounded-md font-extrabold uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Rocket className="w-3 h-3 text-emerald-400 animate-pulse" /> Launch Game
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[8px] text-slate-600 font-mono mt-4 pt-3 border-t border-slate-850 select-none">
        <span>SIMULATOR NODE ACTIVATED: STATE INJECTOR PROTOCOL ACTIVE</span>
        <span>LOADED PROFILES: {blockbusters.length} TEMPLATES</span>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playSound } from '../utils/audio';

interface CursorBotProps {
  profile?: {
    nickname: string;
    favoriteGenre: string;
    favoritePlatform: string;
    playStyle: string;
    currentArchetype: string;
    hideSparky?: boolean;
  };
}

interface SparkleParticle {
  id: number;
  emoji: string;
  tx: number; // Target x offset
  ty: number; // Target y offset
}

// Sparky default base play phrases & cute noises
const DEFAULT_PHRASES = [
  "READY FOR MATCHMAKING CORES? ⚡",
  "LICENSE PRICES SYNCED! 🎫",
  "CLICK TO TEST MY CUTE CHIRP! 💖",
  "DEAL DETECTORS ARE LIVE 🛡️",
  "ANY GENRE, I'VE GOT MATCHES! 🎯",
  "CHIP TEMP STABLE AT 37°C 👾",
  "YOUR PROFILE DATA IS GLORIOUS!",
  "*PIP-POP-CHIRP* 💕",
  "*HAPPY ROBOT PURR* ⚡",
  "NEED SOME GAME CHEAT CODES?"
];

export const CursorBot: React.FC<CursorBotProps> = ({ profile }) => {
  // If the user has disabled Sparky in settings, do not render anything
  if (profile?.hideSparky) {
    return null;
  }

  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [isVisible, setIsVisible] = useState(false);
  const [isWiggling, setIsWiggling] = useState(false);
  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [eyeState, setEyeState] = useState<'normal' | 'happy' | 'blink' | 'giddy'>('normal');
  const [particles, setParticles] = useState<SparkleParticle[]>([]);
  const [isHovered, setIsHovered] = useState(false);

  // Trigger personalized greeting when profile or Sparky is mounted
  useEffect(() => {
    // Play sweet startup cute chirping sound
    const playStartup = setTimeout(() => {
      playSound('cute');
    }, 1000);

    if (profile?.nickname) {
      setSpeechBubble(`HELLO ${profile.nickname.toUpperCase()}! 🚀`);
    } else {
      setSpeechBubble("SYSTEM POWERED UP! ⚡");
    }

    // Fade greeting bubble out after 3.5 seconds
    const greetTimeout = setTimeout(() => {
      setSpeechBubble(null);
    }, 3500);

    return () => {
      clearTimeout(playStartup);
      clearTimeout(greetTimeout);
    };
  }, [profile?.nickname]);

  // Track real mouse position with a smooth offset to look like follow-along pet
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Offset slightly to the bottom-right of cursor
      setPosition({ x: e.clientX + 22, y: e.clientY + 22 });
      if (!isVisible) setIsVisible(true);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isVisible]);

  // Handle eyes blinking & occasional speech bubble cues
  useEffect(() => {
    // Eye Blinker
    const blinkInterval = setInterval(() => {
      setEyeState('blink');
      setTimeout(() => {
        setEyeState(Math.random() > 0.4 ? 'normal' : 'happy');
      }, 150);
    }, 4000);

    // Occasional Bubble Generator
    const bubbleInterval = setInterval(() => {
      // Compile phrases dynamically based on user profile
      const localPhrases = [...DEFAULT_PHRASES];
      if (profile) {
        if (profile.nickname) {
          localPhrases.push(`YOU'VE GOT THIS, ${profile.nickname.toUpperCase()}! ⚔️`);
        }
        if (profile.favoriteGenre) {
          localPhrases.push(`${profile.favoriteGenre.toUpperCase()} CORES LOADED! 👾`);
          localPhrases.push(`GAMES IN ${profile.favoriteGenre.toUpperCase()} ARE POPPING! 👑`);
        }
        if (profile.favoritePlatform) {
          localPhrases.push(`${profile.favoritePlatform.toUpperCase()} IS SUPREME! 🎮`);
        }
        if (profile.playStyle) {
          localPhrases.push(`COMPANION SPEED SET TO: ${profile.playStyle.toUpperCase()}! 🔥`);
        }
      }

      const phrase = localPhrases[Math.floor(Math.random() * localPhrases.length)];
      setSpeechBubble(phrase);
      
      // Play high quality cute chirp noise alongside dialogue bubble trigger!
      playSound('cute');

      // Dismiss after 4 seconds
      setTimeout(() => {
        setSpeechBubble(null);
      }, 4000);
    }, 12000);

    return () => {
      clearInterval(blinkInterval);
      clearInterval(bubbleInterval);
    };
  }, [profile]);

  // Trigger playful interaction on clicking Sparky
  const handleBotClick = () => {
    setEyeState('giddy');
    setIsWiggling(true);
    
    // Play both system quest sounds and cute robotic chirping sequence
    playSound('cute');
    setTimeout(() => playSound('success'), 120);

    // Spawn cute floating heart/star particles bursting from Sparky!
    const emojis = ['💖', '⚡', '✨', '👾', '🌈', '🔥'];
    const newParticles: SparkleParticle[] = Array.from({ length: 4 }).map((_, idx) => ({
      id: Date.now() + idx,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      tx: (Math.random() - 0.5) * 60, // Random spread left/right
      ty: -40 - Math.random() * 50    // Random drift upward
    }));
    
    setParticles(prev => [...prev, ...newParticles]);

    if (profile?.nickname) {
      const clickPhrases = [
        `SPARKY CORES SECURED, ${profile.nickname.toUpperCase()}! 💖`,
        `COMPANION CHIP: 100% HEALTH! ⚡`,
        `POWER CHIP BOOSTED! 🚀`,
        `SYSTEM LEVEL 99 COMPANION MODE! 👾`,
        `ROBOT PET PROTOCOL ACTIVE! 💕`,
        `*WIGGLES RADAR DISHES* 🥰`
      ];
      setSpeechBubble(clickPhrases[Math.floor(Math.random() * clickPhrases.length)]);
    } else {
      setSpeechBubble("POWER CHIP BOOSTED! 🚀");
    }

    // Reset animations
    setTimeout(() => {
      setIsWiggling(false);
      setEyeState('happy');
    }, 600);

    setTimeout(() => {
      setSpeechBubble(null);
    }, 3800);

    // Filter out historical click particle items after drift completes
    setTimeout(() => {
      setParticles([]);
    }, 1500);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    setEyeState('happy');
    playSound('hover');
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setEyeState('normal');
  };

  if (!isVisible) return null;

  return (
    <div 
      className="fixed pointer-events-none z-[9999] transition-transform duration-[220ms] ease-out leading-none"
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
      }}
    >
      {/* Sparkles particle burst anchor */}
      <div className="absolute top-4 left-6 pointer-events-none">
        <AnimatePresence>
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
              animate={{ opacity: 0, scale: 1.5, x: p.tx, y: p.ty, rotate: p.tx * 5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute text-[12px] font-sans filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] select-none"
            >
              {p.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Speech Bubble Container */}
      <AnimatePresence>
        {speechBubble && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7, y: 12, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: -4 }}
            className="absolute bottom-16 left-4 bg-slate-950/95 border-2 border-indigo-500/40 text-indigo-300 font-mono text-[9px] font-black px-3 py-1.5 rounded-xl rounded-bl-none shadow-[0_0_15px_rgba(99,102,241,0.35)] select-none uppercase tracking-wide whitespace-nowrap"
          >
            <div className="absolute -bottom-[6px] left-[2px] w-2.5 h-2.5 bg-slate-950 border-r-2 border-b-2 border-indigo-500/40 rotate-45 transform origin-top-left" />
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse block shrink-0" />
              <span>{speechBubble}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actual Sparky Bot Model */}
      <div 
        onClick={handleBotClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        title="Hi! Click me to trigger cyber sparkles! Toggle off in Settings under Identity Room anytime."
        className="pointer-events-auto cursor-pointer group relative flex flex-col items-center justify-center select-none"
      >
        <motion.div
          animate={isWiggling ? { 
            scale: [1, 1.35, 0.85, 1.15, 1],
            rotate: [0, -18, 18, -12, 0] 
          } : isHovered ? {
            scale: 1.15,
            y: -3
          } : { 
            y: [0, -5, 0] 
          }}
          transition={isWiggling ? { duration: 0.6, ease: "easeInOut" } : isHovered ? { duration: 0.2 } : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className={`relative w-12 h-12 bg-slate-950 rounded-xl border-2 flex items-center justify-center transition-shadow duration-300 ${
            isHovered 
              ? 'border-indigo-400 shadow-[0_0_22px_rgba(99,102,241,0.7),_inset_0_0_8px_rgba(99,102,241,0.4)]' 
              : 'border-indigo-500/60 shadow-[0_0_12px_rgba(99,102,241,0.35)]'
          }`}
        >
          {/* Neon Antenna / Orb with radar ripple */}
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 flex flex-col items-center">
            <div className="relative">
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 border border-cyan-200 shadow-[0_0_8px_rgb(34,211,238)] z-10 relative" />
              {isHovered && (
                <div className="absolute top-0 left-0 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping opacity-75 pointer-events-none" />
              )}
            </div>
            <div className={`w-0.5 h-1.5 transition-colors duration-200 ${isHovered ? 'bg-cyan-400' : 'bg-slate-400'}`} />
          </div>

          {/* Micro thruster fire glowing indicator */}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-1 bg-gradient-to-t from-transparent via-cyan-500 to-indigo-500 rounded-b-md animate-bounce opacity-80" />

          {/* Sparky Core Cybernetic Face */}
          <div className="w-9 h-7 bg-slate-900 border border-slate-750 rounded-md flex items-center justify-around px-1 relative overflow-hidden">
            {/* Subtle digital scanning line animation */}
            <div className="absolute inset-x-0 h-[1.5px] bg-cyan-400/25 top-0 animate-bounce pointer-events-none" />

            {eyeState === 'blink' ? (
              <>
                <div className="w-2 h-0.5 bg-cyan-400 rounded-full" />
                <div className="w-2 h-0.5 bg-cyan-400 rounded-full" />
              </>
            ) : eyeState === 'happy' ? (
              <>
                <div className="text-[10px] text-cyan-400 font-extrabold select-none leading-none mt-[-1px]">^</div>
                <div className="text-[10px] text-cyan-400 font-extrabold select-none leading-none mt-[-1px]">^</div>
              </>
            ) : eyeState === 'giddy' ? (
              <>
                <div className="text-[11px] text-pink-400 font-black select-none leading-none mt-[-1px] animate-pulse">♥</div>
                <div className="text-[11px] text-pink-400 font-black select-none leading-none mt-[-1px] animate-pulse">♥</div>
              </>
            ) : (
              <>
                {/* Normal glowing digital circular eye dots */}
                <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_5px_rgba(34,211,238,0.8)] animate-pulse" />
                <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_5px_rgba(34,211,238,0.8)] animate-pulse" />
              </>
            )}

            {/* Glowing sub-mouth */}
            <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-3.5 h-0.5 bg-indigo-500 rounded-full opacity-60" />
          </div>

          {/* Subtle Winglets */}
          <div className="absolute -left-1.5 top-[16px] w-1.5 h-2.5 bg-slate-800 rounded-l border-y border-l border-indigo-500/40 group-hover:bg-indigo-650 group-hover:scale-x-150 origin-right transition-all duration-200" />
          <div className="absolute -right-1.5 top-[16px] w-1.5 h-2.5 bg-slate-800 rounded-r border-y border-r border-indigo-500/40 group-hover:bg-indigo-650 group-hover:scale-x-150 origin-left transition-all duration-200" />
        </motion.div>
      </div>
    </div>
  );
};

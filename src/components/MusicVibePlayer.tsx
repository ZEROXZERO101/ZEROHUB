import React, { useState, useEffect } from 'react';
import { 
  Music4, Play, Pause, Volume2, VolumeX, Sparkles, AlertCircle, 
  Tv, Compass, Ship, Compass as Wand, ShieldAlert
} from 'lucide-react';
import { globalVibeMusic, MusicVibe } from '../utils/vibeMusic';

// Metadata for the different Vibes
export interface VibeItem {
  id: MusicVibe;
  title: string;
  subtitle: string;
  themeName: string;
  icon: React.ReactNode;
  accentClass: string;
  textMuted: string;
  cardBg: string;
  vibeText: string;
}

interface MusicVibePlayerProps {
  currentVibe: MusicVibe;
  onVibeChange: (vibe: MusicVibe) => void;
  playFeedbackSound: (type: 'click' | 'success' | 'hover') => void;
}

export const MusicVibePlayer: React.FC<MusicVibePlayerProps> = ({ 
  currentVibe, 
  onVibeChange,
  playFeedbackSound
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.35);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  // Sync internal states with global music instance
  useEffect(() => {
    setIsPlaying(globalVibeMusic.getIsPlaying());
  }, []);

  const handleTogglePlay = () => {
    playFeedbackSound('click');
    setHasInteracted(true);
    
    // Resume context if needed
    const playing = globalVibeMusic.toggle();
    setIsPlaying(playing);
  };

  const handleVibeSelect = (vibeId: MusicVibe) => {
    playFeedbackSound('success');
    setHasInteracted(true);
    onVibeChange(vibeId);
    globalVibeMusic.setVibe(vibeId);
    
    // Auto-start if not already playing so the transition is instant
    if (!globalVibeMusic.getIsPlaying()) {
      globalVibeMusic.start();
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (vol > 0) {
      setIsMuted(false);
      globalVibeMusic.setVolume(vol);
    } else {
      setIsMuted(true);
      globalVibeMusic.setVolume(0);
    }
  };

  const handleMuteToggle = () => {
    playFeedbackSound('click');
    if (isMuted) {
      setIsMuted(false);
      globalVibeMusic.setVolume(volume);
    } else {
      setIsMuted(true);
      globalVibeMusic.setVolume(0);
    }
  };

  const vibeList: VibeItem[] = [
    {
      id: 'chill-lofi',
      title: 'Chill Lo-fi',
      subtitle: 'Nostalgic Jazz chords & rain rustles',
      themeName: 'Lofi Coffee Shop',
      icon: <Tv className="w-5 h-5 text-indigo-400" />,
      accentClass: 'text-indigo-400 border-indigo-500/30',
      textMuted: 'text-slate-400',
      cardBg: 'from-slate-900/40 to-slate-900/10 hover:border-indigo-500/30',
      vibeText: 'Smooth minor jazz key, light vinyl static, soft guitar strings.'
    },
    {
      id: 'synthwave',
      title: 'Synthwave Retro',
      subtitle: 'Analogue sawtooth octaves & echoes',
      themeName: 'Neon Horizon Grid',
      icon: <Compass className="w-5 h-5 text-fuchsia-400" />,
      accentClass: 'text-fuchsia-400 border-fuchsia-500/30',
      textMuted: 'text-slate-400',
      cardBg: 'from-purple-950/20 to-neutral-950 hover:border-fuchsia-500/30',
      vibeText: 'Driving double-octave bass arps, soaring resonant echo lead.'
    },
    {
      id: 'space-ambient',
      title: 'Celestial Space',
      subtitle: 'Ethereal pad drones & star sparkles',
      themeName: 'Cosmic Starfield',
      icon: <Ship className="w-5 h-5 text-cyan-400" />,
      accentClass: 'text-cyan-400 border-cyan-500/30',
      textMuted: 'text-slate-400',
      cardBg: 'from-teal-950/20 to-black hover:border-cyan-500/30',
      vibeText: 'Borderless Major-9 swells, celestial pitch-swept star bells.'
    },
    {
      id: 'acoustic-fantasy',
      title: 'Fantasy Acoustic',
      subtitle: 'Dreamy cascading harp & woodwind',
      themeName: 'Ethereal Druid Glade',
      icon: <Wand className="w-5 h-5 text-emerald-400" />,
      accentClass: 'text-emerald-400 border-emerald-500/30',
      textMuted: 'text-slate-400',
      cardBg: 'from-emerald-950/20 to-neutral-950 hover:border-emerald-500/30',
      vibeText: 'Flowing multi-string cascades, beautiful rustic flute whistle.'
    },
    {
      id: 'epic-orchestral',
      title: 'Epic Orchestral',
      subtitle: 'Majestic sweeping brass & anthems',
      themeName: 'Colosseum Arena',
      icon: <ShieldAlert className="w-5 h-5 text-red-400" />,
      accentClass: 'text-red-400 border-red-500/30',
      textMuted: 'text-slate-400',
      cardBg: 'from-red-950/20 to-neutral-950 hover:border-red-500/30',
      vibeText: 'Low sweeping brass cellos, dramatic minor scale stadium tension.'
    }
  ];

  return (
    <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 relative overflow-hidden backdrop-blur-sm self-stretch flex flex-col justify-between">
      {/* Decorative grid lines */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 mb-5">
          <div>
            <span className="text-[10px] font-mono text-purple-400 bg-purple-950/40 border border-purple-900/30 px-2 py-0.5 rounded uppercase tracking-wider font-bold">
              AUDIO DECK CHILLER
            </span>
            <h3 className="text-base font-black text-white mt-1.5 flex items-center gap-2">
              <Music4 className={`w-5 h-5 ${isPlaying ? 'animate-bounce text-indigo-400' : 'text-slate-500'}`} />
              DYNAMIC GAMEPLAY SOUNDSCAPES
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Calm and focus your mind with 100% real-time procedurally synthesized background tunes.
            </p>
          </div>

          {/* Quick Active HUD indicator */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleTogglePlay}
              className={`px-4 py-2 rounded-xl font-bold text-xs uppercase cursor-pointer tracking-wider flex items-center gap-2 transition-all shadow-md ${
                isPlaying 
                  ? 'bg-indigo-600 border border-indigo-400/20 hover:bg-indigo-500 text-white' 
                  : 'bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-755'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-white" /> Pause Music
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-slate-300" /> Start Chill-Music
                </>
              )}
            </button>

            <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-800 rounded-lg px-2.5 py-1.5">
              <button 
                onClick={handleMuteToggle}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-slate-300" />}
              </button>
              <input
                type="range"
                min="0"
                max="0.8"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 md:w-20 accent-indigo-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Big visual instructions info bar */}
        {!hasInteracted && (
          <div className="mb-4 bg-indigo-950/20 border border-indigo-900/35 rounded-xl px-4 py-3 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-indigo-300 leading-relaxed">
              <strong>Autoplay Guidance:</strong> Browser audio starts on interaction. Choose any vibe below to instantly boot up and sync the ambient visual backdrop of this page with your ears!
            </p>
          </div>
        )}

        {/* Grid cards for Vibes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {vibeList.map((item) => {
            const isSelected = currentVibe === item.id;
            return (
              <div
                key={item.id}
                onClick={() => handleVibeSelect(item.id)}
                className={`border rounded-xl p-3.5 cursor-pointer relative transition-all group overflow-hidden flex flex-col justify-between bg-gradient-to-br ${item.cardBg} ${
                  isSelected 
                    ? `border-indigo-500 bg-indigo-950/15 ${item.accentClass} shadow-[0_0_15px_rgba(99,102,241,0.15)]` 
                    : 'border-slate-805/80 text-slate-300'
                }`}
              >
                {/* Floating shine circle */}
                <span className={`absolute -top-12 -right-12 w-24 h-24 rounded-full bg-indigo-500/5 group-hover:bg-indigo-500/10 blur-xl transition-all pointer-events-none`} />

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-1.5 bg-slate-950/50 rounded-lg border border-slate-800">
                      {item.icon}
                    </div>
                    {isSelected && (
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                      </span>
                    )}
                  </div>

                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-white">
                    {item.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1 italic">
                    {item.subtitle}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-800/50 pt-2 text-[9px] text-slate-500 font-mono leading-tight">
                  {item.vibeText}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono mt-4 pt-3 border-t border-slate-850">
        <span>GENERATED LOCALLY VIA HIGH-FIDELITY WEB AUDIO SYNTH DECK</span>
        <span>CURRENT STYLE: <strong className="text-indigo-400 uppercase font-bold">{currentVibe.replace('-', ' ')}</strong></span>
      </div>
    </div>
  );
};

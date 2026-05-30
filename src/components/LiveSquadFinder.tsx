import React, { useState } from 'react';
import { Users, Gamepad2, CheckCircle2, PlusCircle, Radio, Shield, LogIn, ChevronRight, Sparkles, MessageSquare, Plus, Bell } from 'lucide-react';
import { UserProfile } from '../types';

interface LiveSquadFinderProps {
  currentProfile: UserProfile;
  playFeedbackSound: (type: 'click' | 'success' | 'hover') => void;
  onJoinedPartyChatTrigger?: (message: string) => void;
}

interface SimulatedSquad {
  id: string;
  gameTitle: string;
  hostName: string;
  hostAvatarColor: string;
  description: string;
  platform: string;
  playStyle: string;
  slotsMax: number;
  members: {
    nickname: string;
    role: string;
    isSimulated: boolean;
    avatarColor: string;
  }[];
  isConnected: boolean;
  requiresMicrophone: boolean;
}

export const LiveSquadFinder: React.FC<LiveSquadFinderProps> = ({
  currentProfile,
  playFeedbackSound,
  onJoinedPartyChatTrigger
}) => {
  const [squads, setSquads] = useState<SimulatedSquad[]>([
    {
      id: 'sq_1',
      gameTitle: 'Elden Ring',
      hostName: 'DragonSlayer99',
      hostAvatarColor: 'bg-orange-500',
      description: 'Need help beating Malenia first phase or co-op rune grinding. Have some frost pots!',
      platform: 'Platforms: PC / PlayStation 5',
      playStyle: 'Hardcore',
      slotsMax: 3,
      isConnected: false,
      requiresMicrophone: true,
      members: [
        { nickname: 'DragonSlayer99', role: 'Host / Samurai Mech', isSimulated: true, avatarColor: 'bg-orange-500' },
        { nickname: 'ValkyrieGuide', role: 'Sorceress support', isSimulated: true, avatarColor: 'bg-amber-600' }
      ]
    },
    {
      id: 'sq_2',
      gameTitle: 'Baldurs Gate 3',
      hostName: 'ShadowCurator',
      hostAvatarColor: 'bg-purple-600',
      description: 'Act 3 tactical run on Honour Mode. Looking for heavy tank or a high persuasive Bard.',
      platform: 'Platforms: PC Only (Steam Hub)',
      playStyle: 'Competitive',
      slotsMax: 4,
      isConnected: false,
      requiresMicrophone: false,
      members: [
        { nickname: 'ShadowCurator', role: 'Host / Tempest Cleric', isSimulated: true, avatarColor: 'bg-purple-600' },
        { nickname: 'BardSmiting', role: 'Paladin Smiter', isSimulated: true, avatarColor: 'bg-emerald-500' },
        { nickname: 'WizardOfIce', role: 'Evacuation Wizard', isSimulated: true, avatarColor: 'bg-blue-600' }
      ]
    },
    {
      id: 'sq_3',
      gameTitle: 'Apex Legends',
      hostName: 'PixelStrategist',
      hostAvatarColor: 'bg-emerald-500',
      description: 'Diamond tier lobby pushing to Master rank. Playing controller legend, open spot for support.',
      platform: 'Platforms: Crossplay / Xbox / PC',
      playStyle: 'Competitive',
      slotsMax: 3,
      isConnected: false,
      requiresMicrophone: true,
      members: [
        { nickname: 'PixelStrategist', role: 'Host / Wattson main', isSimulated: true, avatarColor: 'bg-emerald-500' },
        { nickname: 'WraithSweat99', role: 'Skirmisher Entry Fragger', isSimulated: true, avatarColor: 'bg-rose-500' }
      ]
    },
    {
      id: 'sq_4',
      gameTitle: 'Stardew Valley',
      hostName: 'CozyVibesOnly',
      hostAvatarColor: 'bg-pink-500',
      description: 'Chill spring year 2 farm grinds. Help watering/fishing and decorating! No sweaty speedruns.',
      platform: 'Platforms: Switch / PC / Mobile',
      playStyle: 'Relaxed',
      slotsMax: 4,
      isConnected: false,
      requiresMicrophone: false,
      members: [
        { nickname: 'CozyVibesOnly', role: 'Host / Master Chef', isSimulated: true, avatarColor: 'bg-pink-500' }
      ]
    }
  ]);

  const [customGameTitle, setCustomGameTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [customMaxMembers, setCustomMaxMembers] = useState(4);
  const [customRequiresMic, setCustomRequiresMic] = useState(true);
  const [customPlatform, setCustomPlatform] = useState('PC');
  const [customRole, setCustomRole] = useState('Tactical Defense');
  
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [activeNotification, setActiveNotification] = useState<string | null>(null);

  const triggerNotification = (text: string) => {
    setActiveNotification(text);
    setTimeout(() => {
      setActiveNotification(null);
    }, 5000);
  };

  const handleJoinSquad = (squadId: string) => {
    playFeedbackSound('success');
    
    setSquads(prev => prev.map(sq => {
      if (sq.id === squadId) {
        if (sq.isConnected) {
          // Already connected, let's leave squad!
          triggerNotification(`🚪 Left the LFG squad for "${sq.gameTitle}".`);
          return {
            ...sq,
            isConnected: false,
            members: sq.members.filter(m => !m.isSimulated && m.nickname !== currentProfile.nickname)
          };
        }

        if (sq.members.length >= sq.slotsMax) {
          triggerNotification(`⚠️ That lobby for "${sq.gameTitle}" is completely full!`);
          return sq;
        }

        // Connect user!
        const newUser = {
          nickname: currentProfile.nickname || "You (Guest)",
          role: `${currentProfile.playStyle} Operator (${currentProfile.currentArchetype || 'Envoy'})`,
          isSimulated: false,
          avatarColor: currentProfile.avatarColor || 'bg-indigo-600'
        };

        triggerNotification(`⚡ LINK ESTABLISHED! Connected to @${sq.hostName}'s "${sq.gameTitle}" squad.`);
        
        // Trigger simulated message in chat if requested
        if (onJoinedPartyChatTrigger) {
          onJoinedPartyChatTrigger(`[PARTY] I just joined the LFG squad for "${sq.gameTitle}" hosted by @${sq.hostName}! Looking forward to gaming together.`);
        }

        return {
          ...sq,
          isConnected: true,
          members: [...sq.members, newUser]
        };
      }
      return sq;
    }));
  };

  const handleCreateSquad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customGameTitle.trim() || !customDescription.trim()) return;

    playFeedbackSound('success');

    const newSquad: SimulatedSquad = {
      id: `custom_sq_${Date.now()}`,
      gameTitle: customGameTitle.trim(),
      hostName: currentProfile.nickname || "You",
      hostAvatarColor: currentProfile.avatarColor || 'bg-indigo-650',
      description: customDescription.trim(),
      platform: `Platforms: ${customPlatform}`,
      playStyle: currentProfile.playStyle,
      slotsMax: customMaxMembers,
      isConnected: true,
      requiresMicrophone: customRequiresMic,
      members: [
        {
          nickname: currentProfile.nickname || "You",
          role: `Host / ${customRole}`,
          isSimulated: false,
          avatarColor: currentProfile.avatarColor || 'bg-indigo-650'
        }
      ]
    };

    setSquads(prev => [newSquad, ...prev]);
    triggerNotification(`🚀 SQUAD DEPLOYED! Recruits lobby published for "${customGameTitle.trim()}".`);
    
    // Clear inputs
    setCustomGameTitle('');
    setCustomDescription('');
    setCustomRole('Tactical Defense');
    setIsCreatorOpen(false);
  };

  return (
    <div className="bg-slate-900/30 border border-slate-850 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between self-stretch shadow-md">
      {/* Visual background lights */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Dynamic Slide In Toast Notification */}
      {activeNotification && (
        <div className="absolute top-4 left-4 right-4 bg-slate-950 border border-indigo-500/50 text-indigo-200 px-4 py-3 rounded-xl shadow-2xl flex items-center justify-between gap-3 animate-fadeIn z-40">
          <div className="flex items-center gap-2.5 text-xs font-mono font-bold select-none">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
            <span className="text-white">{activeNotification}</span>
          </div>
          <button 
            onClick={() => setActiveNotification(null)}
            className="text-slate-500 hover:text-white font-bold text-xs"
          >
            DISMISS
          </button>
        </div>
      )}

      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4 mb-4">
          <div>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/45 border border-cyan-900/30 px-2.5 py-0.5 rounded uppercase tracking-wider font-extrabold flex items-center gap-1.5 w-fit">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> TARGET SQUADS MATCHING
            </span>
            <h3 className="text-base font-black text-white mt-1.5 flex items-center gap-2 font-sans uppercase">
              <Users className="w-5 h-5 text-indigo-400" />
              Community Comms & Live LFG Locator
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Connect with legendary players globally. Instantly apply for open slots, synchronize micro-communications, or construct your own team party roster.
            </p>
          </div>

          <button
            onClick={() => {
              playFeedbackSound('click');
              setIsCreatorOpen(!isCreatorOpen);
            }}
            className="flex items-center gap-1.5 bg-slate-800/60 hover:bg-slate-750 text-slate-300 hover:text-white px-3.5 py-1.5 border border-slate-700/80 rounded-lg text-xs font-bold uppercase transition select-none cursor-pointer"
          >
            {isCreatorOpen ? 'Hide Dispatcher' : (
              <span className="flex items-center gap-1.5"><Plus className="w-3.5 h-3.5 text-indigo-400 font-black" /> Dispatch Recruitment</span>
            )}
          </button>
        </div>

        {/* Custom Squad Creator */}
        {isCreatorOpen && (
          <form onSubmit={handleCreateSquad} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 mb-5 space-y-3.5 animate-fadeIn">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-2 mb-2">
              <PlusCircle className="w-4 h-4 text-indigo-400" />
              <h4 className="text-xs font-mono font-bold text-indigo-300 uppercase tracking-wider">ROSTER CREATIVE COMMAND PANEL</h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] uppercase text-slate-500 font-bold select-none mb-1">GAME/TITLE TARGET *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Counter-Strike 2"
                  value={customGameTitle}
                  onChange={(e) => setCustomGameTitle(e.target.value)}
                  className="w-full bg-slate-900/70 border border-slate-800 text-white rounded px-3 py-1.5 text-xs outline-none focus:border-indigo-500/50"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-slate-500 font-bold select-none mb-1">SQUAD SPECIFIC ROLE LIMIT</label>
                <input
                  type="text"
                  placeholder="e.g. In-Game Leader / Duelist"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className="w-full bg-slate-900/70 border border-slate-800 text-white rounded px-3 py-1.5 text-xs outline-none focus:border-indigo-500/50"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-slate-500 font-bold select-none mb-1">COMPATIBLE DEVICES/PLATFORMS</label>
                <input
                  type="text"
                  placeholder="e.g. Crossplay / Steam Code"
                  value={customPlatform}
                  onChange={(e) => setCustomPlatform(e.target.value)}
                  className="w-full bg-slate-900/70 border border-slate-800 text-white rounded px-3 py-1.5 text-xs outline-none focus:border-indigo-500/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[10px] uppercase text-slate-500 font-bold select-none mb-1">PARTY SLOTS LIMIT</label>
                <select
                  value={customMaxMembers}
                  onChange={(e) => setCustomMaxMembers(parseInt(e.target.value))}
                  className="w-full bg-slate-900/70 border border-slate-800 text-slate-300 rounded px-3 py-1.5 text-xs outline-none focus:border-indigo-500/50"
                >
                  <option value={2}>2 Members Max</option>
                  <option value={3}>3 Members Max</option>
                  <option value={4}>4 Members Max</option>
                  <option value={5}>5 Members Max</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 pt-4">
                <input
                  type="checkbox"
                  id="customRequiresMic"
                  checked={customRequiresMic}
                  onChange={(e) => setCustomRequiresMic(e.target.checked)}
                  className="accent-indigo-500 h-4 w-4 bg-slate-900 border-slate-800 rounded"
                />
                <label htmlFor="customRequiresMic" className="text-[11px] uppercase text-slate-400 font-extrabold select-none cursor-pointer">
                  MANDATORY AUDITORY VOCAL COMMUNICATIONS (MIC ON)
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase text-slate-500 font-bold select-none mb-1">LOBBY DESCRIPTION / MOTTO *</label>
              <textarea
                required
                maxLength={120}
                placeholder="e.g. Hardcore competitive matches targeting diamond. Play fast, don't rage, call drops!"
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                rows={2}
                className="w-full bg-slate-900/70 border border-slate-800 text-white rounded p-3 text-[11px] outline-none focus:border-indigo-500/50 resize-none leading-relaxed"
              />
            </div>

            <div className="flex justify-end pt-1 border-t border-slate-900/50">
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-5 py-2 rounded font-extrabold uppercase tracking-widest transition flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(79,70,229,0.25)]"
              >
                <Radio className="w-3.5 h-3.5 animate-pulse" /> Publish Recruitment Board
              </button>
            </div>
          </form>
        )}

        {/* Squad Registry display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {squads.map((sq) => {
            const spacesLeft = sq.slotsMax - sq.members.length;
            const isFull = spacesLeft <= 0;
            
            return (
              <div 
                key={sq.id}
                className={`bg-slate-950/45 border ${sq.isConnected ? 'border-emerald-500/35 shadow-[0_0_15px_rgba(16,185,129,0.06)]' : 'border-slate-850/80 hover:border-slate-800'} rounded-xl p-4 transition-all flex flex-col justify-between relative overflow-hidden`}
              >
                {/* Micro visual overlay when linked */}
                {sq.isConnected && (
                  <div className="absolute top-2 right-2 bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-[8.5px] font-mono px-2 py-0.5 rounded-full uppercase tracking-wider font-black flex items-center gap-1.5 z-10">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                    CONNECTED SQUAD LINKED
                  </div>
                )}

                <div>
                  <div className="flex justify-between items-start gap-2.5">
                    <span className="text-[10px] font-mono text-slate-500 font-extrabold uppercase tracking-wider">
                      {sq.gameTitle}
                    </span>
                    
                    {!sq.isConnected && (
                      <span className={`text-[8.5px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                        isFull 
                          ? 'bg-rose-950/20 text-rose-400 border-rose-900/25' 
                          : 'bg-indigo-950/25 text-indigo-400 border-indigo-900/25'
                      }`}>
                        {isFull ? 'SQUAD FULL' : `${spacesLeft} OPEN SPOTS`}
                      </span>
                    )}
                  </div>

                  <p className="text-white text-xs font-black mt-2 font-sans tracking-tight uppercase leading-tight">
                    @{sq.hostName}'s Squad Suite
                  </p>

                  <p className="text-slate-400 text-[10.5px] leading-relaxed mt-2 text-justify line-clamp-2 select-none italic">
                    "{sq.description}"
                  </p>

                  {/* Platforms indicator line */}
                  <span className="text-[9px] font-mono text-slate-500 block mt-2.5 uppercase font-bold">
                    {sq.platform}
                  </span>

                  {/* Members list */}
                  <div className="mt-3.5 space-y-1.5 border-t border-slate-900/80 pt-3">
                    <span className="text-[9px] uppercase font-mono text-slate-500 font-bold tracking-wider block mb-1">SQUAD DELEGATES ROSTER:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {sq.members.map((member, idx) => (
                        <div 
                          key={idx}
                          className="flex items-center gap-1.5 bg-slate-900/50 border border-slate-850 p-1 pr-2 rounded-lg text-[9.5px] font-mono text-slate-300"
                        >
                          <div className={`w-3.5 h-3.5 rounded-full ${member.avatarColor} text-[7.5px] text-white flex items-center justify-center font-bold font-mono`}>
                            {member.nickname.slice(0, 1).toUpperCase()}
                          </div>
                          <span className="font-bold truncate max-w-[80px]" title={member.nickname}>
                            {member.nickname}
                          </span>
                        </div>
                      ))}
                      
                      {/* Empty slots placeholders */}
                      {Array.from({ length: spacesLeft }).map((_, idx) => (
                        <div 
                          key={`empty-${idx}`}
                          className="flex items-center gap-1 bg-slate-950 border border-dashed border-slate-850 py-1 px-2 rounded-lg text-[9px] font-mono text-slate-600 italic select-none"
                        >
                          <span>Waiting...</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2.5 pt-2 border-t border-slate-900/80">
                  <div className="flex gap-1.5">
                    {sq.requiresMicrophone && (
                      <span className="text-[8.5px] font-mono bg-rose-950/20 text-rose-400 border border-rose-900/30 px-1.5 py-0.5 rounded font-extrabold uppercase tracking-wide">
                        🎙️ MIC REQ
                      </span>
                    )}
                    <span className="text-[8.5px] font-mono bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-extrabold uppercase tracking-wider">
                      {sq.playStyle}
                    </span>
                  </div>

                  <button
                    onClick={() => handleJoinSquad(sq.id)}
                    className={`text-[9.5px] pr-3 pl-2 py-1 rounded font-extrabold uppercase tracking-widest transition flex items-center gap-1 cursor-pointer transition ${
                      sq.isConnected 
                        ? 'bg-rose-950/40 hover:bg-rose-900 text-rose-400 border border-rose-900/40 hover:border-rose-500/50 shadow' 
                        : isFull 
                          ? 'opacity-40 cursor-not-allowed bg-slate-950 text-slate-500 border border-slate-900' 
                          : 'bg-indigo-950/85 hover:bg-indigo-900 text-indigo-400 border border-indigo-900/40 hover:border-indigo-500/40 shadow-sm'
                    }`}
                    disabled={isFull && !sq.isConnected}
                  >
                    <LogIn className="w-3 h-3 shrink-0" />
                    <span>{sq.isConnected ? 'Disconnect' : 'Connect Link'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between text-[8px] text-slate-600 font-mono mt-4 pt-3 border-t border-slate-850 select-none">
        <span>SECURITY DECK PROXIES VERIFIED</span>
        <span className="flex items-center gap-1"><Shield className="w-2.5 h-2.5 text-indigo-400 animate-pulse" /> DIRECT DECK LINK ENABLED</span>
      </div>
    </div>
  );
};

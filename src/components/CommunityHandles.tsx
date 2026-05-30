import React, { useState } from 'react';
import { 
  Youtube, Twitch, Twitter, Github, MessageSquare, ExternalLink, 
  Check, Copy, Users, Radio, Sparkles, Award, Globe, Flame
} from 'lucide-react';

interface HandleItem {
  platform: 'discord' | 'twitch' | 'youtube' | 'twitter' | 'steam' | 'github';
  name: string;
  handle: string;
  link: string;
  subCount: string;
  status: 'LIVE' | 'ONLINE' | 'ACTIVE' | 'HOT';
  statusColor: string;
  colorClass: string;
  bgColor: string;
}

interface CommunityHandlesProps {
  playFeedbackSound: (type: 'click' | 'success' | 'hover') => void;
}

export const CommunityHandles: React.FC<CommunityHandlesProps> = ({ playFeedbackSound }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handles: HandleItem[] = [
    {
      platform: 'discord',
      name: 'Official Discord Guild',
      handle: 'discord.gg/zerohub',
      link: 'https://discord.gg',
      subCount: '8,421 ONLINE',
      status: 'ONLINE',
      statusColor: 'bg-emerald-500',
      colorClass: 'text-indigo-400 group-hover:text-indigo-350',
      bgColor: 'hover:bg-indigo-950/20 hover:border-indigo-800/40'
    },
    {
      platform: 'twitch',
      name: 'ZeroHub Twitch Live',
      handle: 'twitch.tv/zerohub_live',
      link: 'https://twitch.tv',
      subCount: '1,204 WATCHING',
      status: 'LIVE',
      statusColor: 'bg-purple-500 animate-pulse',
      colorClass: 'text-purple-400 group-hover:text-purple-350',
      bgColor: 'hover:bg-purple-950/20 hover:border-purple-800/40'
    },
    {
      platform: 'youtube',
      name: 'ZeroHub Clips & Esports',
      handle: 'youtube.com/@zerohub',
      link: 'https://youtube.com',
      subCount: '14.2K SUBS',
      status: 'HOT',
      statusColor: 'bg-red-500',
      colorClass: 'text-red-400 group-hover:text-red-350',
      bgColor: 'hover:bg-red-950/20 hover:border-red-800/40'
    },
    {
      platform: 'twitter',
      name: 'ZeroHub Arena X (Feed)',
      handle: '@ZeroHubArena',
      link: 'https://x.com',
      subCount: '6.5K FOLLOWERS',
      status: 'ACTIVE',
      statusColor: 'bg-sky-400',
      colorClass: 'text-sky-400 group-hover:text-sky-350',
      bgColor: 'hover:bg-sky-950/20 hover:border-sky-800/40'
    },
    {
      platform: 'github',
      name: 'Community Open Source SDK',
      handle: 'github.com/zerohub-net/sdk',
      link: 'https://github.com',
      subCount: '98 STARS',
      status: 'ACTIVE',
      statusColor: 'bg-slate-400',
      colorClass: 'text-slate-300 group-hover:text-white',
      bgColor: 'hover:bg-slate-900/40 hover:border-slate-700'
    }
  ];

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    playFeedbackSound('success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getIcon = (platform: string) => {
    switch (platform) {
      case 'discord':
        return <MessageSquare className="w-4 h-4" />;
      case 'twitch':
        return <Twitch className="w-4 h-4" />;
      case 'youtube':
        return <Youtube className="w-4 h-4" />;
      case 'twitter':
        return <Twitter className="w-4 h-4" />;
      default:
        return <Github className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-lg text-xs flex flex-col gap-3.5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-full blur-xl pointer-events-none" />

      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-sans flex items-center gap-1.5 select-none">
          <Award className="w-3.5 h-3.5 text-indigo-400" /> COMMUNITY HANDLES
        </h4>
        <span className="text-[8px] font-mono text-indigo-400 font-bold bg-indigo-950/50 border border-indigo-900/30 px-1.5 py-0.2 rounded-full uppercase tracking-wider">
          LIVE LINKS
        </span>
      </div>

      <div className="space-y-2">
        {handles.map((h, i) => (
          <div
            key={i}
            onMouseEnter={() => playFeedbackSound('hover')}
            className={`flex items-center justify-between p-2 rounded-lg bg-slate-950/45 border border-slate-850/80 transition-all duration-200 group/item ${h.bgColor}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`p-1.5 rounded bg-slate-900 border border-slate-800 ${h.colorClass} transition-colors`}>
                {getIcon(h.platform)}
              </div>
              
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10.5px] font-bold text-slate-200 leading-tight block truncate">
                    {h.name}
                  </span>
                  <span className="flex h-1.5 w-1.5 relative shrink-0">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${h.statusColor}`}></span>
                    <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${h.statusColor}`}></span>
                  </span>
                </div>
                
                <span className="text-[9.5px] text-slate-400 font-mono flex items-center gap-1 mt-0.5 select-all">
                  {h.handle}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 pl-2">
              <div className="text-right hidden xl:block shrink-0">
                <span className="text-[8px] text-slate-500 font-mono uppercase block font-bold leading-none tracking-tight">STATUS</span>
                <span className="text-[9px] text-slate-400 font-mono tracking-tighter mt-0.5 block leading-none">{h.subCount}</span>
              </div>

              <div className="flex gap-1">
                <button
                  onClick={() => handleCopy(h.handle, h.name)}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-705 p-1 rounded text-slate-400 hover:text-white transition cursor-pointer"
                  title="Copy Handle Tag"
                >
                  {copiedId === h.name ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
                <a
                  href={h.link}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => playFeedbackSound('click')}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-705 p-1 rounded text-slate-400 hover:text-white transition cursor-pointer flex items-center justify-center"
                  title="Visit External Channel"
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-[8px] text-slate-600 font-mono border-t border-slate-850 pt-2 select-none">
        <span>CONNECT / SHARE / LEVEL UP</span>
        <span className="flex items-center gap-1"><Users className="w-2.5 h-2.5 text-indigo-400" /> GLOBAL COMS</span>
      </div>
    </div>
  );
};

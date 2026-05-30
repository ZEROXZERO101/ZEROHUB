import React, { useState, useEffect } from 'react';
import { 
  Mail, Lock, User, LogIn, UserPlus, Shield, Sparkles, AlertCircle, 
  RefreshCw, KeyRound, Handshake, CheckCircle2, Chrome, LogOut, Download
} from 'lucide-react';
import { UserProfile } from '../types';

interface GamerIdentityPortalProps {
  currentProfile: UserProfile;
  activeTheme: {
    bgGrad?: string;
    textActive: string;
    borderActive: string;
    accentBg: string;
    hoverAccentBg: string;
    badgeBg: string;
    glowShadow: string;
    borderAccent: string;
  };
  onProfileLoaded: (profile: UserProfile, email: string) => void;
  playFeedbackSound: (type: 'click' | 'success' | 'hover') => void;
}

export const GamerIdentityPortal: React.FC<GamerIdentityPortalProps> = ({
  currentProfile,
  activeTheme,
  onProfileLoaded,
  playFeedbackSound
}) => {
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('gamer_auth_logged_in') === 'true';
  });
  const [userEmail, setUserEmail] = useState<string>(() => {
    return localStorage.getItem('gamer_auth_email') || '';
  });
  const [authMethod, setAuthMethod] = useState<'email' | 'google' | 'steam' | null>(() => {
    return (localStorage.getItem('gamer_auth_method') as any) || null;
  });

  // UI Flow State (login vs register vs select provider)
  const [authFlow, setAuthFlow] = useState<'select' | 'email-login' | 'email-register' | 'google-simulator' | 'steam-simulator'>('select');
  
  // Form values
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  
  // Custom steam inputs
  const [steamId, setSteamId] = useState('');
  const [steamUsername, setSteamUsername] = useState('');
  
  // UI Aux state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [lastSynced, setLastSynced] = useState<string | null>(() => {
    return localStorage.getItem('gamer_auth_last_sync') || null;
  });

  // Automatically trigger a server-sync if logged in and profile details change!
  useEffect(() => {
    if (isLoggedIn && userEmail) {
      syncProfileWithServer(currentProfile, userEmail);
    }
  }, [currentProfile.nickname, currentProfile.avatarColor, currentProfile.favoriteGenre, currentProfile.favoritePlatform, currentProfile.playStyle, currentProfile.currentArchetype, currentProfile.avatarUrl, currentProfile.description, currentProfile.achievements]);

  const syncProfileWithServer = async (p: UserProfile, emailAddress: string) => {
    try {
      const response = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailAddress, profile: p })
      });
      if (response.ok) {
        const timeNow = new Date().toLocaleTimeString();
        setLastSynced(timeNow);
        localStorage.setItem('gamer_auth_last_sync', timeNow);
      }
    } catch (e) {
      console.error("Auto background sync failed: ", e);
    }
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !nickname) {
      setErrorMsg("Please fill out all registration fields.");
      playFeedbackSound('click');
      return;
    }
    
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsBusy(true);
    playFeedbackSound('click');

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          nickname,
          authMethod: 'email',
          profile: {
            ...currentProfile,
            nickname: nickname
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to register account.");
      }

      setSuccessMsg("Account registered successfully! Logging you in...");
      playFeedbackSound('success');
      
      setTimeout(() => {
        completeLogin(email, 'email', {
          ...currentProfile,
          nickname: nickname
        });
        setIsBusy(false);
      }, 1500);

    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected registration failure occurred.");
      setIsBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please provide your email and account password.");
      playFeedbackSound('click');
      return;
    }

    setErrorMsg(null);
    setSuccessMsg(null);
    setIsBusy(true);
    playFeedbackSound('click');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to log in.");
      }

      setSuccessMsg("Welcome back, credentials authorized!");
      playFeedbackSound('success');

      setTimeout(() => {
        completeLogin(email, 'email', data.user.profile);
        setIsBusy(false);
      }, 1500);

    } catch (err: any) {
      setErrorMsg(err.message || "Login failed, please check security info.");
      setIsBusy(false);
    }
  };

  const handleSimulateGoogleLogin = async () => {
    if (!email.includes('@') || email.length < 5) {
      setErrorMsg("Please enter a valid Gmail address to simulate link.");
      playFeedbackSound('click');
      return;
    }

    setErrorMsg(null);
    setIsBusy(true);
    playFeedbackSound('click');

    try {
      const gProfile = {
        ...currentProfile,
        nickname: nickname.trim() || email.split('@')[0],
        avatarColor: 'bg-red-600',
        avatarUrl: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(email)}`
      };

      const response = await fetch('/api/auth/social-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          nickname: gProfile.nickname,
          authMethod: 'google',
          profile: gProfile
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to sync Google payload.");
      }

      setSuccessMsg("Google Cloud profile connected successfully!");
      playFeedbackSound('success');

      setTimeout(() => {
        completeLogin(email, 'google', data.user.profile);
        setIsBusy(false);
      }, 1500);

    } catch (err: any) {
      setErrorMsg(err.message || "Google linking simulator faulted.");
      setIsBusy(false);
    }
  };

  const handleSimulateSteamLogin = async () => {
    if (!steamUsername) {
      setErrorMsg("Steam community alias is required.");
      playFeedbackSound('click');
      return;
    }

    setErrorMsg(null);
    setIsBusy(true);
    playFeedbackSound('click');

    const fakeSteamEmail = `${steamUsername.toLowerCase().replace(/\s+/g, '')}@steamcommunity.com`;
    const cleanSteamId = steamId.trim() || Math.floor(76561197960265728 + Math.random() * 50000000).toString();

    try {
      const sProfile = {
        ...currentProfile,
        nickname: steamUsername,
        avatarColor: 'bg-slate-700',
        avatarUrl: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(steamUsername)}`,
        favoritePlatform: 'PC',
        description: currentProfile.description || `Registered steam companion. ID: ${cleanSteamId}`,
        achievements: currentProfile.achievements || "⭐ Synced Steam achievements!\n🏅 CS2 Master Prestige"
      };

      const response = await fetch('/api/auth/social-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: fakeSteamEmail,
          nickname: steamUsername,
          authMethod: 'steam',
          profile: sProfile
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to link Steam profile.");
      }

      setSuccessMsg(`Welcome, Steam link authorized! ID Code: ${cleanSteamId}`);
      playFeedbackSound('success');

      setTimeout(() => {
        completeLogin(fakeSteamEmail, 'steam', data.user.profile);
        setIsBusy(false);
      }, 1500);

    } catch (err: any) {
      setErrorMsg(err.message || "Steam validation error occurred.");
      setIsBusy(false);
    }
  };

  const completeLogin = (emailAddress: string, method: 'email' | 'google' | 'steam', profileData: UserProfile) => {
    setIsLoggedIn(true);
    setUserEmail(emailAddress);
    setAuthMethod(method);
    
    localStorage.setItem('gamer_auth_logged_in', 'true');
    localStorage.setItem('gamer_auth_email', emailAddress);
    localStorage.setItem('gamer_auth_method', method);
    
    // Notify the parent react component to swap the active guest profile with this account's loaded profile
    onProfileLoaded(profileData, emailAddress);
    
    // Trigger instant background save update
    syncProfileWithServer(profileData, emailAddress);

    // Reset modals
    setAuthFlow('select');
  };

  const handleLogout = () => {
    playFeedbackSound('click');
    setIsLoggedIn(false);
    setUserEmail('');
    setAuthMethod(null);
    setLastSynced(null);
    
    localStorage.removeItem('gamer_auth_logged_in');
    localStorage.removeItem('gamer_auth_email');
    localStorage.removeItem('gamer_auth_method');
    localStorage.removeItem('gamer_auth_last_sync');
    setAuthFlow('select');
  };

  const forceSyncNow = async () => {
    if (!isLoggedIn || !userEmail) return;
    playFeedbackSound('click');
    setIsBusy(true);
    await syncProfileWithServer(currentProfile, userEmail);
    setIsBusy(false);
    playFeedbackSound('success');
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-lg text-xs flex flex-col gap-3 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-full blur-xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 font-sans flex items-center gap-1.5 select-none">
          <Shield className={`w-3.5 h-3.5 ${activeTheme.textActive}`} /> GAMER IDENTITY & CLOUD SYNC
        </h4>
        <div className="flex items-center gap-1.5">
          <span className={`text-[8px] font-mono border px-1.5 py-0.2 rounded-full uppercase tracking-wider font-bold ${
            isLoggedIn 
              ? 'bg-emerald-950/50 text-emerald-400 border-emerald-900/30' 
              : 'bg-amber-950/50 text-amber-500 border-amber-900/30'
          }`}>
            {isLoggedIn ? '☁️ LINKED CLINICALLY' : '⚠️ STANDALONE GUEST'}
          </span>
        </div>
      </div>

      {/* Primary Display Logic */}
      {!isLoggedIn ? (
        <div className="space-y-3">
          {errorMsg && (
            <div className="p-2.5 bg-rose-950/30 border border-rose-900/40 text-rose-400 rounded-lg flex items-start gap-2 animate-shake">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <p className="text-[10.5px] leading-snug">{errorMsg}</p>
            </div>
          )}

          {successMsg && (
            <div className="p-2.5 bg-emerald-950/30 border border-emerald-900/40 text-emerald-400 rounded-lg flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <p className="text-[10.5px] leading-snug">{successMsg}</p>
            </div>
          )}

          {authFlow === 'select' && (
            <div className="space-y-2">
              <p className="text-slate-400 leading-normal text-[10.5px]">
                Create an alliance credentials deck or plug in your social profile to securely save gaming archetypes, matched sheets, companion status, and achievements across browser systems.
              </p>
              
              <div className="grid grid-cols-1 gap-1.5 pt-1">
                {/* Method 1: Email Account */}
                <button
                  onClick={() => {
                    playFeedbackSound('click');
                    setAuthFlow('email-login');
                    setErrorMsg(null);
                  }}
                  className={`w-full py-2 px-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-700 transition cursor-pointer flex items-center justify-between group/btn`}
                >
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="font-bold text-slate-200">Email & Password Alliance</span>
                  </div>
                  <LogIn className="w-3 h-3 text-slate-500 group-hover/btn:translate-x-0.5 transition-transform" />
                </button>

                {/* Method 2: Gmail Login */}
                <button
                  onClick={() => {
                    playFeedbackSound('click');
                    setAuthFlow('google-simulator');
                    setErrorMsg(null);
                    setNickname(currentProfile.nickname);
                  }}
                  className="w-full py-2 px-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-700 transition cursor-pointer flex items-center justify-between group/btn"
                >
                  <div className="flex items-center gap-2">
                    <Chrome className="w-3.5 h-3.5 text-rose-500" />
                    <span className="font-bold text-slate-200">Sign in with Google (Gmail)</span>
                  </div>
                  <Sparkles className="w-3 h-3 text-rose-400" />
                </button>

                {/* Method 3: Steam Auth */}
                <button
                  onClick={() => {
                    playFeedbackSound('click');
                    setAuthFlow('steam-simulator');
                    setErrorMsg(null);
                    setSteamUsername(currentProfile.nickname);
                  }}
                  className="w-full py-2 px-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-700 transition cursor-pointer flex items-center justify-between group/btn"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sky-400 text-xs font-bold font-mono">♨️</span>
                    <span className="font-bold text-slate-200">Connect Steam Account Link</span>
                  </div>
                  <Handshake className="w-3.5 h-3.5 text-sky-400" />
                </button>
              </div>
            </div>
          )}

          {/* Email Login Interface */}
          {authFlow === 'email-login' && (
            <form onSubmit={handleEmailLogin} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-350 uppercase">Gamer Member Sign In</span>
                <button
                  type="button"
                  onClick={() => setAuthFlow('email-register')}
                  className="text-indigo-450 hover:text-indigo-400 font-extrabold cursor-pointer"
                >
                  CREATE ACCOUNT &rarr;
                </button>
              </div>

              <div className="space-y-2">
                <div className="relative">
                  <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isBusy}
                    className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                    required
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isBusy}
                    className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAuthFlow('select')}
                  disabled={isBusy}
                  className="flex-1 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 rounded-lg text-center cursor-pointer transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className={`flex-1 py-2 ${activeTheme.accentBg} ${activeTheme.hoverAccentBg} text-white font-bold rounded-lg text-center cursor-pointer transition flex items-center justify-center gap-1.5`}
                >
                  {isBusy ? <RefreshCw className="w-3 h-3 animate-spin" /> : <LogIn className="w-3.5 h-3.5" />}
                  <span>Sign In</span>
                </button>
              </div>
            </form>
          )}

          {/* Email Register Interface */}
          {authFlow === 'email-register' && (
            <form onSubmit={handleEmailRegister} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-350 uppercase">Form Gaming Alliance Account</span>
                <button
                  type="button"
                  onClick={() => setAuthFlow('email-login')}
                  className="text-indigo-450 hover:text-indigo-400 font-extrabold cursor-pointer"
                >
                  DECK SIGN IN &rarr;
                </button>
              </div>

              <div className="space-y-2">
                <div className="relative">
                  <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Create Gaming Nickname"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    disabled={isBusy}
                    className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                    required
                  />
                </div>

                <div className="relative">
                  <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="email"
                    placeholder="Your Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isBusy}
                    className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                    required
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="password"
                    placeholder="Create Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isBusy}
                    className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAuthFlow('select')}
                  disabled={isBusy}
                  className="flex-1 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 rounded-lg text-center cursor-pointer transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className={`flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-center cursor-pointer transition flex items-center justify-center gap-1.5`}
                >
                  {isBusy ? <RefreshCw className="w-3 h-3 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                  <span>Join Alliance</span>
                </button>
              </div>
            </form>
          )}

          {/* Google Link Interface */}
          {authFlow === 'google-simulator' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-rose-950/20 pb-1.5 text-rose-400 font-bold text-[10px]">
                <Chrome className="w-3.5 h-3.5" />
                <span>GOOGLE ACC SECURE INTEGRITY PANEL</span>
              </div>
              <p className="text-slate-400 text-[10px] leading-relaxed">
                Plug in your Google Workspace identifier. This links your active matches and saves progress automatically to of ZeroHub database servers.
              </p>

              <div className="space-y-2">
                <div>
                  <label className="text-[9px] font-mono text-slate-500 font-bold block mb-1">GMAIL ADDRESS</label>
                  <input
                    type="email"
                    placeholder="e.g. yourname@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono text-slate-500 font-bold block mb-1">GAMER ALIAS</label>
                  <input
                    type="text"
                    placeholder="Gamer alias in portal"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setAuthFlow('select')}
                  disabled={isBusy}
                  className="flex-1 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 rounded-lg text-center cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleSimulateGoogleLogin}
                  disabled={isBusy}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg text-center cursor-pointer transition flex items-center justify-center gap-1.5"
                >
                  {isBusy ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Chrome className="w-3.5 h-3.5" />}
                  <span>Confirm Link</span>
                </button>
              </div>
            </div>
          )}

          {/* Steam Link Interface */}
          {authFlow === 'steam-simulator' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-1.5 text-slate-200 font-bold text-[10px] uppercase font-mono tracking-wider">
                <span className="text-sky-400 text-xs">♨️</span>
                <span>Steam Community OpenID Connector</span>
              </div>
              
              <p className="text-slate-400 text-[10px] leading-relaxed">
                Integrate Steam credentials profile with ZeroHub. Imports custom tags, Steam profile parameters, and secures cloud syncing for all matching lists.
              </p>

              <div className="space-y-2">
                <div>
                  <label className="text-[9px] font-mono text-slate-500 font-bold block mb-1">STEAM ALIAS / USERNAME</label>
                  <input
                    type="text"
                    placeholder="e.g. GabenGamer"
                    value={steamUsername}
                    onChange={(e) => setSteamUsername(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-250 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="text-[9px] font-mono text-slate-500 font-bold block mb-1">STEAMID64 CODE (OPTIONAL)</label>
                  <input
                    type="text"
                    placeholder="e.g. 76561197960265728 (Leave blank for random generation)"
                    value={steamId}
                    onChange={(e) => setSteamId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setAuthFlow('select')}
                  disabled={isBusy}
                  className="flex-1 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 rounded-lg text-center cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleSimulateSteamLogin}
                  disabled={isBusy}
                  className="flex-1 py-2 bg-sky-650 hover:bg-sky-600 text-white font-mono font-black uppercase text-[9.5px] rounded-lg text-center cursor-pointer tracking-widest transition flex items-center justify-center gap-1.5"
                >
                  {isBusy ? <RefreshCw className="w-3 h-3 animate-spin font-sans" /> : <span className="text-xs">♨️</span>}
                  <span>Verify Steam Link</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Logged In Management Suite */
        <div className="space-y-3">
          <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-850/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-[11px] font-bold border border-slate-800 ${
                authMethod === 'steam' 
                  ? 'bg-slate-700 text-sky-400' 
                  : authMethod === 'google' 
                    ? 'bg-rose-950/20 text-rose-450 border-rose-900/30' 
                    : 'bg-indigo-950/20 text-indigo-400 border-indigo-905/30'
              }`}>
                {authMethod === 'steam' ? '♨️' : authMethod === 'google' ? <Chrome className="w-3.5 h-3.5" /> : <Mail className="w-3.5 h-3.5" />}
              </div>

              <div className="min-w-0">
                <span className="text-[10.5px] font-bold text-slate-200 block truncate leading-tight">
                  {userEmail}
                </span>
                <span className="text-[8.5px] text-slate-500 font-mono block mt-0.5 uppercase tracking-tighter">
                  Provider: {authMethod} / Cloud Sync ACTIVE
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="text-slate-500 hover:text-rose-400 border border-slate-850 hover:border-rose-900/40 bg-slate-900/50 hover:bg-rose-950/10 p-1.5 rounded transition cursor-pointer shrink-0"
              title="Sign Out of ID Profile"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-2.5 bg-indigo-950/10 border border-indigo-900/20 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wide flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Auto Sync Engine
              </span>
              <span className="text-[8.5px] font-mono text-indigo-400">
                {lastSynced ? `Synced at ${lastSynced}` : 'Calculating initial state...'}
              </span>
            </div>
            
            <p className="text-slate-500 text-[9px] leading-relaxed">
              Every detail edit, matched Gaming Archetype update, setting toggle, and custom achievement detail is continuously backed up to the live ZeroHub databank.
            </p>

            <button
              onClick={forceSyncNow}
              disabled={isBusy}
              className={`w-full py-1.5 bg-indigo-955/35 hover:bg-indigo-950 border border-indigo-800/40 hover:border-indigo-505 rounded text-[9px] font-mono font-bold uppercase text-indigo-350 tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 ${isBusy ? 'opacity-50' : ''}`}
            >
              {isBusy ? <RefreshCw className="w-3 h-3 animate-spin text-indigo-400" /> : <RefreshCw className="w-3 h-3" />}
              <span>Force Server Progress Backup Now</span>
            </button>
          </div>

          <div className="flex items-center justify-between text-[8px] text-slate-600 font-mono border-t border-slate-850 pt-2 select-none">
            <span>PERMANENT ENVOY IDENTIFIED</span>
            <span className="flex items-center gap-1"><Shield className="w-2.5 h-2.5 text-indigo-400" /> SECURE DECK</span>
          </div>
        </div>
      )}
    </div>
  );
};

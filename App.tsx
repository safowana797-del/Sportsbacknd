import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Activity, 
  TrendingUp, 
  User, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  LayoutDashboard, 
  CreditCard, 
  History, 
  HelpCircle,
  Home,
  Play,
  Zap,
  BarChart3,
  Search,
  Bell,
  ChevronRight,
  Calendar,
  Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Match, UserStats, View, Prediction, Transaction } from './types';
import { auth, db, isFirebaseConfigured } from './services/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const TeamLogo = ({ team, logo, size = 16, className }: { team: string, logo: string, size?: number, className?: string }) => {
  const [error, setError] = useState(false);
  
  // Reset error when logo changes
  useEffect(() => {
    setError(false);
  }, [logo]);

  const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(team)}&background=random&color=fff&bold=true&size=128`;

  return (
    <div className={cn(
      "rounded-[2rem] bg-white/5 p-3 relative z-10 border border-white/10 flex items-center justify-center overflow-hidden backdrop-blur-sm",
      size === 24 ? "w-24 h-24 rounded-3xl p-4" : "w-16 h-16",
      className
    )}>
      <img 
        src={error ? fallbackUrl : logo} 
        alt={team} 
        className="w-full h-full object-contain transition-transform duration-500 group-hover/logo:scale-110" 
        referrerPolicy="no-referrer"
        onError={() => setError(true)}
      />
    </div>
  );
};

// Backend URLs for production (Netlify/Render)
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';
const WS_URL = BACKEND_URL ? BACKEND_URL.replace(/^http/, 'ws') : `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}`;

const Logo = ({ className, size = 24 }: { className?: string, size?: number }) => (
  <div className={cn("relative flex items-center justify-center group", className)}>
    <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full animate-pulse group-hover:bg-blue-500/40 transition-colors" />
    <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 flex items-center justify-center shadow-2xl shadow-blue-500/30 border border-white/10 group-hover:scale-110 transition-transform duration-500">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
      <Trophy className="text-white fill-white/20 relative z-10" size={size} />
      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-emerald-500 rounded-lg border-2 border-[#05060f] flex items-center justify-center shadow-lg shadow-emerald-500/20">
        <Zap size={10} className="text-white fill-white animate-pulse" />
      </div>
      <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-blue-400/40 rounded-bl-lg" />
      <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-indigo-400/40 rounded-tr-lg" />
    </div>
  </div>
);

const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-white/5 rounded-2xl", className)} />
);

const MatchCardSkeleton = () => (
  <div className="glass p-5 rounded-3xl flex flex-col gap-5 border border-white/5">
    <div className="flex justify-between">
      <Skeleton className="w-8 h-8 rounded-full" />
      <Skeleton className="w-20 h-6 rounded-full" />
    </div>
    <div className="flex items-center justify-between">
      <div className="flex flex-col items-center gap-3 w-1/3">
        <Skeleton className="w-14 h-14 rounded-2xl" />
        <Skeleton className="w-20 h-3" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <Skeleton className="w-12 h-8" />
        <Skeleton className="w-16 h-2" />
      </div>
      <div className="flex flex-col items-center gap-3 w-1/3">
        <Skeleton className="w-14 h-14 rounded-2xl" />
        <Skeleton className="w-20 h-3" />
      </div>
    </div>
    <div className="grid grid-cols-3 gap-2">
      <Skeleton className="h-10 rounded-xl" />
      <Skeleton className="h-10 rounded-xl" />
      <Skeleton className="h-10 rounded-xl" />
    </div>
  </div>
);

const LiveScore = ({ score, status }: { score: string, status: string }) => {
  const [prevScore, setPrevScore] = useState(score);
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    if (score !== prevScore) {
      setIsFlashing(true);
      const timer = setTimeout(() => setIsFlashing(false), 3000);
      setPrevScore(score);
      return () => clearTimeout(timer);
    }
  }, [score, prevScore]);

  return (
    <div className="flex flex-col items-center gap-1 relative">
      <motion.div
        key={score}
        initial={{ scale: 1.5, filter: "brightness(2)" }}
        animate={{ 
          scale: [1.5, 0.9, 1.1, 1],
          filter: ["brightness(2)", "brightness(1)"],
          textShadow: isFlashing ? ["0 0 20px rgba(52, 211, 153, 0.8)", "0 0 0px rgba(52, 211, 153, 0)"] : "none"
        }}
        transition={{ duration: 0.6, times: [0, 0.4, 0.7, 1] }}
        className={cn(
          "text-3xl font-black tracking-tighter transition-colors duration-700",
          isFlashing ? "text-emerald-400" : "text-white"
        )}
      >
        {score}
      </motion.div>
      <AnimatePresence>
        {isFlashing && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.5 }}
            animate={{ opacity: 1, y: -25, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 1.2 }}
            className="absolute left-1/2 -translate-x-1/2 bg-emerald-500 text-[9px] font-black px-2 py-0.5 rounded-full text-white shadow-[0_0_15px_rgba(16,185,129,0.5)] z-20"
          >
            GOAL!
          </motion.div>
        )}
      </AnimatePresence>
      <span className="text-[10px] text-slate-500 font-medium uppercase tracking-widest">{status}</span>
    </div>
  );
};

const OddsButton = ({ label, value, active }: { label: string, value: number, active?: boolean }) => (
  <motion.button 
    whileHover={{ y: -2 }}
    whileTap={{ scale: 0.95 }}
    className={cn(
      "flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-xl border transition-all duration-300",
      active 
        ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400" 
        : "bg-white/5 border-white/5 text-slate-400 hover:border-white/20 hover:bg-white/10"
    )}
  >
    <span className="text-[8px] font-bold uppercase opacity-60 mb-0.5">{label}</span>
    <span className="text-xs font-mono font-bold tracking-tight">{value.toFixed(2)}</span>
  </motion.button>
);

interface MatchCardProps {
  match: Match;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  onClick: (match: Match) => void;
}

const MatchCard: React.FC<MatchCardProps> = ({ match, isFavorite, onToggleFavorite, onClick }) => {
  const [showStats, setShowStats] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, borderColor: 'rgba(59, 130, 246, 0.5)', boxShadow: '0 0 30px rgba(59, 130, 246, 0.15)' }}
      onClick={() => onClick(match)}
      className="glass p-6 rounded-[2.5rem] flex flex-col gap-6 relative overflow-hidden group shadow-2xl shadow-black/40 border border-white/5 transition-all duration-500 cursor-pointer"
    >
      {/* Background Glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/5 blur-[100px] rounded-full group-hover:bg-blue-500/10 transition-colors" />
      
      <div className="absolute top-0 right-0 p-5 flex gap-2 items-center z-10">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(match.id);
          }}
          className={cn(
            "p-2.5 rounded-2xl transition-all duration-300",
            isFavorite ? "text-red-500 bg-red-500/10 shadow-[0_0_15px_rgba(239,68,68,0.2)]" : "text-slate-500 bg-white/5 hover:bg-white/10"
          )}
        >
          <Heart size={16} fill={isFavorite ? "currentColor" : "none"} />
        </button>
        {match.status === 'live' && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setShowStats(!showStats);
            }}
            className={cn(
              "text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest transition-all duration-300",
              showStats ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20" : "bg-white/10 text-slate-400 hover:bg-white/20"
            )}
          >
            Stats
          </button>
        )}
        <div className={cn(
          "text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest flex items-center gap-2",
          match.status === 'live' ? "bg-red-500/20 text-red-400 border border-red-500/20" : 
          match.status === 'completed' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/20" : "bg-white/10 text-slate-400 border border-white/5"
        )}>
          {match.status === 'live' && <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />}
          {match.time}
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-6">
        <div className="flex flex-col items-center gap-4 w-1/3">
          <div className="relative group/logo">
            <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full group-hover/logo:bg-blue-500/40 transition-all duration-500" />
            <TeamLogo team={match.homeTeam} logo={match.homeLogo} />
          </div>
          <span className="text-xs font-black text-center truncate w-full tracking-tight uppercase text-slate-200">{match.homeTeam}</span>
        </div>
        
        <LiveScore score={match.score} status={match.league} />
        
        <div className="flex flex-col items-center gap-4 w-1/3">
          <div className="relative group/logo">
            <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full group-hover/logo:bg-indigo-500/40 transition-all duration-500" />
            <TeamLogo team={match.awayTeam} logo={match.awayLogo} />
          </div>
          <span className="text-xs font-black text-center truncate w-full tracking-tight uppercase text-slate-200">{match.awayTeam}</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {showStats && match.stats ? (
          <motion.div 
            key="stats"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 py-2"
          >
            <div className="space-y-1.5">
              <div className="flex justify-between text-[8px] font-black text-slate-500 uppercase tracking-widest">
                <span>Possession</span>
                <div className="flex gap-4">
                  <span className="text-blue-400">{match.stats.possession.home}%</span>
                  <span className="text-indigo-400">{match.stats.possession.away}%</span>
                </div>
              </div>
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden flex">
                <motion.div 
                  animate={{ width: `${match.stats.possession.home}%` }}
                  className="h-full bg-blue-500" 
                />
                <motion.div 
                  animate={{ width: `${match.stats.possession.away}%` }}
                  className="h-full bg-indigo-500" 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center gap-1">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Shots</span>
                <div className="flex items-center gap-3 font-mono font-bold text-sm">
                  <span className="text-blue-400">{match.stats.shots.home}</span>
                  <span className="text-slate-600">vs</span>
                  <span className="text-indigo-400">{match.stats.shots.away}</span>
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Corners</span>
                <div className="flex items-center gap-3 font-mono font-bold text-sm">
                  <span className="text-blue-400">{match.stats.corners.home}</span>
                  <span className="text-slate-600">vs</span>
                  <span className="text-indigo-400">{match.stats.corners.away}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="odds"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-5"
          >
            <div className="grid grid-cols-3 gap-2">
              <OddsButton label="Home" value={match.odds.home} />
              <OddsButton label="Draw" value={match.odds.draw} />
              <OddsButton label="Away" value={match.odds.away} />
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-[9px] font-black text-slate-500 uppercase tracking-widest">
                <span>AI Probability</span>
                <div className="flex gap-3">
                  <span className="text-blue-400">{match.homeTeam} {match.probability.home}%</span>
                  <span className="text-indigo-400">{match.awayTeam} {match.probability.away}%</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-[8px] font-black text-slate-600 uppercase w-12 truncate">{match.homeTeam}</span>
                  <div className="h-1.5 flex-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${match.probability.home}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full" 
                    />
                  </div>
                  <span className="text-[9px] font-mono font-bold text-blue-400 w-8 text-right">{match.probability.home}%</span>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="text-[8px] font-black text-slate-600 uppercase w-12 truncate">{match.awayTeam}</span>
                  <div className="h-1.5 flex-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${match.probability.away}%` }}
                      transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                      className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full" 
                    />
                  </div>
                  <span className="text-[9px] font-mono font-bold text-indigo-400 w-8 text-right">{match.probability.away}%</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const Sidebar = ({ isOpen, onClose, userStats, setView, user }: { isOpen: boolean, onClose: () => void, userStats: UserStats | null, setView: (v: View) => void, user: FirebaseUser }) => (
  <>
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}
    </AnimatePresence>
    
    <motion.div 
      initial={{ x: '100%' }}
      animate={{ x: isOpen ? 0 : '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed right-0 top-0 bottom-0 w-80 glass border-l border-white/5 z-50 p-8 flex flex-col gap-10 shadow-2xl"
    >
      <div className="flex items-center justify-between">
        <Logo size={18} />
        <button onClick={onClose} className="p-3 glass rounded-2xl hover:bg-white/10 transition-colors">
          <X size={20} />
        </button>
      </div>

      <div className="flex items-center gap-4 p-6 glass rounded-[2.5rem] border-white/5 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-0.5 shadow-xl shadow-blue-500/10">
          <img 
            src={`https://i.pravatar.cc/150?u=${user.uid}`} 
            alt="User Avatar" 
            className="w-full h-full object-cover rounded-[1.1rem] border-2 border-[#05060f]"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10">
          <div className="text-lg font-black tracking-tight truncate max-w-[140px]">{user.email?.split('@')[0]}</div>
          <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Pro Member</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass p-5 rounded-3xl flex flex-col gap-2 border-white/5 bg-white/[0.02]">
          <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Credits</span>
          <span className="font-mono text-blue-400 font-black text-lg tracking-tighter">🪙 {userStats?.balance}</span>
        </div>
        <div className="glass p-5 rounded-3xl flex flex-col gap-2 border-white/5 bg-white/[0.02]">
          <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Accuracy</span>
          <span className="font-mono text-emerald-400 font-black text-lg tracking-tighter">{userStats?.winRate}%</span>
        </div>
      </div>

      <nav className="flex flex-col gap-3">
        <MenuItem icon={<User size={18} />} label="Account Profile" onClick={() => { setView('profile'); onClose(); }} />
        <MenuItem icon={<Zap size={18} />} label="Elite Subscription" />
        <MenuItem icon={<History size={18} />} label="Financial Ledger" onClick={() => { setView('transactions'); onClose(); }} />
        <MenuItem icon={<Settings size={18} />} label="System Settings" />
        <MenuItem icon={<HelpCircle size={18} />} label="Neural Support" />
        <div className="h-px bg-white/5 my-4 mx-4" />
        <MenuItem icon={<LogOut size={18} />} label="Terminate Session" className="text-red-400 hover:bg-red-500/10" onClick={() => signOut(auth)} />
      </nav>

      <div className="mt-auto p-6 glass rounded-[2.5rem] border-white/5 text-center space-y-3">
        <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Neural Engine</div>
        <div className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Build v2.5.42-stable</div>
      </div>
    </motion.div>
  </>
);

const MenuItem = ({ icon, label, className, onClick }: { icon: React.ReactNode, label: string, className?: string, onClick?: () => void }) => (
  <button onClick={onClick} className={cn("flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-sm font-medium w-full text-left", className)}>
    {icon}
    {label}
  </button>
);

const MatchModal = ({ match, onClose, onToggleFavorite, isFavorite }: { match: Match, onClose: () => void, onToggleFavorite: (id: number) => void, isFavorite: boolean }) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
      
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        className="glass w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[3rem] border-white/10 relative z-10 scrollbar-hide"
      >
        <div className="sticky top-0 z-20 p-6 flex justify-between items-center glass border-x-0 border-t-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <BarChart3 className="text-blue-400" size={20} />
            </div>
            <div>
              <h3 className="text-xl font-black tracking-tight">Match Intelligence</h3>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{match.league}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onToggleFavorite(match.id)}
              className={cn(
                "p-3 rounded-2xl transition-all",
                isFavorite ? "text-red-500 bg-red-500/10" : "text-slate-500 bg-white/5 hover:bg-white/10"
              )}
            >
              <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
            </button>
            <button onClick={onClose} className="p-3 glass rounded-2xl hover:bg-white/10 transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-8 space-y-12">
          {/* Main Scoreboard */}
          <div className="flex items-center justify-between gap-8">
            <div className="flex flex-col items-center gap-4 flex-1">
              <TeamLogo team={match.homeTeam} logo={match.homeLogo} size={24} />
              <span className="text-xl font-black text-center">{match.homeTeam}</span>
              <div className="flex gap-1">
                {match.pastPerformance?.home.map((res, i) => (
                  <span key={i} className={cn(
                    "w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black",
                    res === 'W' ? "bg-emerald-500 text-white" : res === 'D' ? "bg-slate-500 text-white" : "bg-red-500 text-white"
                  )}>{res}</span>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="text-6xl font-black tracking-tighter">{match.score}</div>
              <div className={cn(
                "px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                match.status === 'live' ? "bg-red-500/20 text-red-400 animate-pulse" : "bg-white/10 text-slate-400"
              )}>
                {match.status === 'live' ? "Live Action" : match.time}
              </div>
            </div>

            <div className="flex flex-col items-center gap-4 flex-1">
              <TeamLogo team={match.awayTeam} logo={match.awayLogo} size={24} />
              <span className="text-xl font-black text-center">{match.awayTeam}</span>
              <div className="flex gap-1">
                {match.pastPerformance?.away.map((res, i) => (
                  <span key={i} className={cn(
                    "w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black",
                    res === 'W' ? "bg-emerald-500 text-white" : res === 'D' ? "bg-slate-500 text-white" : "bg-red-500 text-white"
                  )}>{res}</span>
                ))}
              </div>
            </div>
          </div>

          {/* H2H Stats */}
          {match.h2h && (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-6 bg-blue-500 rounded-full" />
                <h4 className="text-xl font-black tracking-tight">Head to Head History</h4>
              </div>
              
              <div className="grid grid-cols-3 gap-6">
                <div className="glass p-6 rounded-3xl text-center space-y-2">
                  <div className="text-3xl font-black text-blue-400">{match.h2h.homeWins}</div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{match.homeTeam} Wins</div>
                </div>
                <div className="glass p-6 rounded-3xl text-center space-y-2">
                  <div className="text-3xl font-black text-slate-400">{match.h2h.draws}</div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Draws</div>
                </div>
                <div className="glass p-6 rounded-3xl text-center space-y-2">
                  <div className="text-3xl font-black text-indigo-400">{match.h2h.awayWins}</div>
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{match.awayTeam} Wins</div>
                </div>
              </div>

              <div className="space-y-4">
                {match.h2h.lastMatches.map((m, i) => (
                  <div key={i} className="flex items-center justify-between p-4 glass rounded-2xl border-white/5">
                    <span className="text-xs font-bold text-slate-500">{m.date}</span>
                    <span className="text-sm font-black tracking-tight">{m.score}</span>
                    <span className={cn(
                      "text-[10px] font-black uppercase tracking-widest",
                      m.winner === 'Draw' ? "text-slate-500" : "text-blue-400"
                    )}>{m.winner}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Probability Deep Dive */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
              <h4 className="text-xl font-black tracking-tight">AI Probability Analysis</h4>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">Home Win</span>
                    <span className="text-blue-400">{match.probability.home}%</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${match.probability.home}%` }} className="h-full bg-blue-500" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">Draw</span>
                    <span className="text-slate-400">{match.probability.draw}%</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${match.probability.draw}%` }} className="h-full bg-slate-500" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">Away Win</span>
                    <span className="text-indigo-400">{match.probability.away}%</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${match.probability.away}%` }} className="h-full bg-indigo-500" />
                  </div>
                </div>
              </div>

              <div className="glass p-6 rounded-3xl border-emerald-500/20 flex flex-col justify-center gap-4">
                <div className="flex items-center gap-3">
                  <Zap className="text-emerald-400" size={20} />
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-400">AI Insight</span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed font-medium">
                  Based on recent form and H2H history, our model suggests a high probability of a {match.probability.home > match.probability.away ? 'Home' : 'Away'} victory. {match.homeTeam} has shown exceptional defensive stability in their last 3 home games.
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
// ... (Continued in next part)

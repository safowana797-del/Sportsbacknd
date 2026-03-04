export interface MatchStats {
  possession: { home: number; away: number };
  shots: { home: number; away: number };
  corners: { home: number; away: number };
}

export interface Match {
  id: number;
  homeTeam: string;
  awayTeam: string;
  homeLogo: string;
  awayLogo: string;
  league: string;
  time: string;
  score: string;
  probability: {
    home: number;
    draw: number;
    away: number;
  };
  odds: {
    home: number;
    draw: number;
    away: number;
  };
  status: 'live' | 'upcoming' | 'finished' | 'completed';
  stats?: MatchStats;
  h2h?: {
    homeWins: number;
    awayWins: number;
    draws: number;
    lastMatches: {
      date: string;
      score: string;
      winner: string;
    }[];
  };
  pastPerformance?: {
    home: ('W' | 'D' | 'L')[];
    away: ('W' | 'D' | 'L')[];
  };
}

export interface UserStats {
  balance: number;
  winRate: number;
  rank: number;
  predictions: number;
}

export interface Prediction {
  id: number;
  match: string;
  date: string;
  prediction: 'Home' | 'Draw' | 'Away';
  odds: number;
  stake: number;
  outcome: 'won' | 'lost' | 'pending';
  profit?: number;
}

export interface Transaction {
  id: string;
  date: string;
  type: 'deposit' | 'withdrawal' | 'prediction_win' | 'prediction_stake';
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  description: string;
}

export type View = 'home' | 'live' | 'today' | 'favorites' | 'predictions' | 'activity' | 'profile' | 'admin' | 'transactions';

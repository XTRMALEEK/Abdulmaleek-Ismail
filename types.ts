


export enum TradeDirection {
  Long = 'Long',
  Short = 'Short',
}

export enum AssetType {
  Stock = 'Stock',
  Option = 'Option',
  Future = 'Future',
  Forex = 'Forex',
  Crypto = 'Crypto',
}

export enum TradeStatus {
  Open = 'Open',
  Closed = 'Closed',
  Partial = 'Partial',
  Win = 'Win', // Added for filtering
  Loss = 'Loss', // Added for filtering
}

export enum MarketSession {
  Premarket = 'Pre-Market',
  Regular = 'Regular',
  AfterHours = 'After-Hours',
  London = 'London',
  NewYork = 'New York',
  Tokyo = 'Tokyo',
  Sydney = 'Sydney',
}

export interface Trade {
  id: string;
  // Core Details
  entryDate: string; 
  exitDate?: string;
  ticker: string;
  assetType: AssetType;
  instrumentClass?: string;
  direction: TradeDirection;
  quantity: number; 
  status: TradeStatus;

  // Price & Targets
  entryPrice: number;
  exitPrice?: number;
  stopLoss?: number;
  takeProfit?: number; 

  // Commissions
  commission: number;

  // Options/Futures Specific
  contractMultiplier?: number;
  expirationDate?: string;
  strikePrice?: number;

  // Performance & Risk
  risk?: number; 
  rewardToRiskRatio?: number;
  rMultiple?: number;
  netPnl?: number;

  // Analysis & Notes
  strategy: string;
  tradeSetup?: string;
  entryReason?: string;
  exitReason?: string;
  notes: string;
  tags?: string; 
  planVsActual?: string;

  // Meta Info
  screenshot?: string;
  magic?: number; 
}

export interface DailySummary {
  date: string;
  pnl: number;
  tradeCount: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  picture: string;
}

// Updated Account interface for MyFxBook integration
export interface Account {
  id: string;
  name: string;
  size: number; // balance
  currency: string;
  accountType?: string;
  
  // User Preferences
  newsCurrencies?: string[];
  timeZone?: string;
}

export interface TradeFilters {
  ticker?: string;
  direction?: TradeDirection | 'all';
  assetType?: AssetType | 'all';
  outcome?: 'win' | 'loss' | 'all';
  startDate?: string;
  endDate?: string;
}

export type AccentColor = 'indigo' | 'sky' | 'rose' | 'emerald' | 'amber' | 'violet' | 'teal' | 'slate';
export type Theme = 'light' | 'dim' | 'dark';

export type NewsImpact = 'High' | 'Medium' | 'Low';

export type EconomicEvent = {
    id: string;
    timestamp: string;
    currency: string;
    impact: NewsImpact;
    event: string;
    actual?: string;
    forecast?: string;
    previous?: string;
};
export interface BuyTarget {
  id: string;
  price: number;
  note: string;
  createdAt: number;
}

export interface SellTarget {
  id: string;
  price: number;
  note: string;
  createdAt: number;
}

export type ConvictionLevel = 1 | 2 | 3 | 4 | 5;
export type RiskLevel = "low" | "medium" | "high" | "extreme";

export interface TimelineEntry {
  id: string;
  action: string;
  timestamp: number;
  details: string;
}

export interface TokenResearch {
  tokenId: string;
  tokenName: string;
  tokenSymbol: string;
  tokenImage?: string;
  notes: string;
  buyTargets: BuyTarget[];
  sellTargets: SellTarget[];
  conviction: ConvictionLevel;
  riskLevel: RiskLevel;
  riskNotes: string;
  tags: string[];
  timeline: TimelineEntry[];
  createdAt: number;
  updatedAt: number;
}

export interface TokenPublicData {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  current_price?: number;
  market_cap?: number;
  total_volume?: number;
  price_change_percentage_24h?: number;
  market_cap_rank?: number;
  high_24h?: number;
  low_24h?: number;
  ath?: number;
  ath_change_percentage?: number;
  atl?: number;
}

// CoinGecko coin list item for search
export interface CoinListItem {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  current_price?: number;
  market_cap?: number;
  price_change_percentage_24h?: number;
  market_cap_rank?: number;
}

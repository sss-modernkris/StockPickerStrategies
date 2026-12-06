export interface StrategyResult {
    strategy_name: string;
    match_percentage: number;
    justifications: string[];
}

export interface PricePoint {
    date: string;
    close: number;
    volume?: number | null;
    open?: number | null;
    high?: number | null;
    low?: number | null;
    bx_short?: number | null;
    bx_long?: number | null;
    macd?: number | null;
    macd_signal?: number | null;
    macd_hist?: number | null;
    sma_9?: number | null;
    sma_12?: number | null;
    sma_26?: number | null;
    sma_50?: number | null;
    sma_200?: number | null;
    rsi_14?: number | null;
    bb_upper?: number | null;
    bb_lower?: number | null;
    bb_middle?: number | null;
    vwap_upper?: number | null;
    vwap_lower?: number | null;
    willy_vwap?: number | null;
}

export interface TickerHistory {
    symbol: string;
    history: PricePoint[];
}

export interface TechnicalIndicators {
    sma_50?: number;
    sma_200?: number;
    ema_20?: number;
    rsi_14?: number;
    rsi_slope?: number;
    macd_line?: number;
    macd_signal?: number;
    macd_slope?: number;
    bollinger_upper?: number;
    bollinger_middle?: number;
    bollinger_lower?: number;
    volume?: number;
    volume_avg_20?: number;
    willy_vwap?: number;
    willy_vwap_ratio?: number;
    willy_vwap_atr?: number | null;
}

export interface TickerAnalysis {
    symbol: string;
    strategies: StrategyResult[];
    alpha_probability?: number;
    top_factor?: string;
    price_history?: PricePoint[];
    technical_indicators?: TechnicalIndicators;
    option_analytics?: VolatilityCalculationResponse;
    raw_data?: Record<string, unknown>;
    error?: string;
}
export interface Holding {
  symbol: string;
  total_quantity: number;
  avg_buy_price: number;
  current_price: number;
  total_value: number;
  unrealized_pnl: number;
}

export interface Transaction {
  date: string;
  symbol: string;
  quantity: number;
  price: number;
  total_cost: number;
  current_close_price: number | null;
  total_current_value: number | null;
  cash_balance: number;
  action: string;
}

export interface IBOrder {
  order_id: number;
  account: string;
  symbol: string;
  ticker?: string;
  action: string;
  total_quantity: number;
  filled: number;
  remaining: number;
  status: string;
  price: number;
  avg_fill_price: number;
  last_update: string;
}

export interface PortfolioSummary {
  current_cash: number;
  invested_capital: number;
  total_equity: number;
  holdings: Holding[];
  transactions: Transaction[];
  ib_orders?: IBOrder[];
  rh_orders?: IBOrder[];
}
export interface IBData {
  cash_available: number;
  invested_capital: number;
  total_equity: number;
  unrealized_pnl: number;
  realized_pnl: number;
  buying_power: number;
  holdings: Holding[];
  orders: IBOrder[];
}

export interface StockAnalysisItem {
  symbol: string;
  close: number;
  willy_vwap: number;
  vwap_upper: number;
  vwap_lower: number;
  posture: string;
  recommendation: string;
  details: string[];
}

export interface PortfolioAnalysisResponse {
  filename: string;
  items: StockAnalysisItem[];
  status: string;
}

export interface CallOptionIndicatorDetail {
  positive: boolean;
  value_str: string;
  details: string;
}

export interface TickerCallStats {
  symbol: string;
  index_source: string;
  stock_price: number;
  positive_count: number;
  total_indicators: number;
  score_pct: number;
  indicators: Record<string, CallOptionIndicatorDetail>;
  slope_1w?: number | null;
  std_1w?: number | null;
  slope_2w?: number | null;
  slope_2w_pct?: number | null;
  std_2w?: number | null;
  std_2w_pct?: number | null;
  slope_4w?: number | null;
  std_4w?: number | null;
  slope_6w?: number | null;
  std_6w?: number | null;
  slope_3m?: number | null;
  std_3m?: number | null;
  slope_6m?: number | null;
  std_6m?: number | null;
}

export interface CallOptionStatsResponse {
  timestamp: string;
  total_tickers: number;
  items: TickerCallStats[];
  status: string;
}

export interface VolatilityCalculationRequest {
  symbol: string;
  stock_price?: number | null;
  strike_price?: number | null;
  option_premium?: number | null;
  bid_price?: number | null;
  ask_price?: number | null;
  expiration_date?: string | null;
  days_to_expiration?: number | null;
  risk_free_rate?: number | null;
  dividend_yield?: number | null;
  option_volume?: number | null;
  open_interest?: number | null;
  stock_volume?: number | null;
}

export interface VolatilityCalculationResponse {
  symbol: string;
  stock_price: number;
  strike_price: number;
  days_to_expiration: number;
  option_premium: number;
  midpoint_premium?: number | null;
  bid_price?: number | null;
  ask_price?: number | null;
  option_volume?: number | null;
  open_interest?: number | null;
  stock_volume?: number | null;
  bid_ask_spread?: number | null;
  bid_ask_spread_pct?: number | null;
  liquidity_rating?: string | null;
  historical_volatility_20d: number;
  implied_volatility: number;
  implied_volatility_bid?: number | null;
  implied_volatility_ask?: number | null;
  volatility_spread: number;
  volatility_spread_pct: number;
  interpretation: string;
  breakeven_price: number;
  required_move_pct: number;
  greeks: {
    call_delta: number;
    put_delta: number;
    gamma: number;
    call_theta: number;
    put_theta: number;
    vega: number;
    call_rho: number;
    put_rho: number;
  };
  greeks_bullish_score?: number;
  greeks_bullish_pct?: number;
  stage1_score?: number;
  stage2_score?: number;
  delta_theta_ratio?: number | null;
  theta_delta_ratio?: number | null;
  daily_theta_pct?: number | null;
  req_daily_stock_rise?: number | null;
  stage1_details?: Record<string, boolean>;
  stage2_details?: Record<string, boolean>;
  status?: string;
  message?: string | null;
}



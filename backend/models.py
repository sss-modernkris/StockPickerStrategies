from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class StrategyResult(BaseModel):
    strategy_name: str
    match_percentage: int
    justifications: List[str]

class PricePoint(BaseModel):
    date: str
    close: float
    volume: Optional[float] = None
    open: Optional[float] = None
    high: Optional[float] = None
    low: Optional[float] = None
    bx_short: Optional[float] = None
    bx_long: Optional[float] = None
    macd: Optional[float] = None
    macd_signal: Optional[float] = None
    macd_hist: Optional[float] = None
    sma_9: Optional[float] = None
    sma_12: Optional[float] = None
    sma_26: Optional[float] = None
    sma_50: Optional[float] = None
    sma_200: Optional[float] = None
    rsi_14: Optional[float] = None
    bb_upper: Optional[float] = None
    bb_lower: Optional[float] = None
    bb_middle: Optional[float] = None
    vwap_upper: Optional[float] = None
    vwap_lower: Optional[float] = None
    willy_vwap: Optional[float] = None
class TickerHistory(BaseModel):
    symbol: str
    history: List[PricePoint]
class HistoryResponse(BaseModel):
    period: str
    data: List[TickerHistory]
    error: Optional[str] = None


class TechnicalIndicators(BaseModel):
    sma_50: Optional[float] = None
    sma_200: Optional[float] = None
    ema_20: Optional[float] = None
    rsi_14: Optional[float] = None
    rsi_slope: Optional[float] = None
    macd_line: Optional[float] = None
    macd_signal: Optional[float] = None
    macd_slope: Optional[float] = None
    bollinger_upper: Optional[float] = None
    bollinger_middle: Optional[float] = None
    bollinger_lower: Optional[float] = None
    volume: Optional[int] = None
    volume_avg_20: Optional[float] = None
    willy_vwap: Optional[float] = None
    willy_vwap_ratio: Optional[float] = None
    willy_vwap_atr: Optional[float] = None


class TickerAnalysis(BaseModel):
    symbol: str
    strategies: List[StrategyResult]
    alpha_probability: Optional[float] = None
    top_factor: Optional[str] = None
    price_history: Optional[List[PricePoint]] = None
    technical_indicators: Optional[TechnicalIndicators] = None
    option_analytics: Optional[Dict[str, Any]] = None
    raw_data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None

class TransactionModel(BaseModel):
    symbol: str
    quantity: float
    price: float
    total_cost: float
    transaction_type: str
    filename: Optional[str] = "PaperStudy.csv"

class TransactionResponse(BaseModel):
    date: str
    symbol: str
    quantity: float
    price: float
    total_cost: float
    current_close_price: Optional[float] = None
    total_current_value: Optional[float] = None
    cash_balance: Optional[float] = None
    action: Optional[str] = None

class HoldingModel(BaseModel):
    symbol: str
    total_quantity: float
    avg_buy_price: float
    current_price: float
    total_value: float
    unrealized_pnl: float

class IBOrderModel(BaseModel):
    order_id: int
    account: str
    symbol: str
    action: str
    total_quantity: float
    filled: float
    remaining: float
    status: str
    price: float
    avg_fill_price: float
    last_update: str

class PortfolioSummaryResponse(BaseModel):
    current_cash: float
    invested_capital: float
    total_equity: float
    holdings: List[HoldingModel]
    transactions: List[TransactionResponse]
    ib_orders: Optional[List[IBOrderModel]] = []
    rh_orders: Optional[List[IBOrderModel]] = []

class StockAnalysisItem(BaseModel):
    symbol: str
    close: float
    willy_vwap: float
    vwap_upper: float
    vwap_lower: float
    posture: str
    recommendation: str
    details: List[str]

class PortfolioAnalysisResponse(BaseModel):
    filename: str
    items: List[StockAnalysisItem]
    status: str

class SaveReportRequest(BaseModel):
    filename: str

class CallOptionIndicatorDetail(BaseModel):
    positive: bool
    value_str: str
    details: str

class TickerCallStats(BaseModel):
    symbol: str
    index_source: str
    stock_price: float
    positive_count: int
    total_indicators: int = 14
    score_pct: float
    indicators: Dict[str, CallOptionIndicatorDetail]
    slope_1w: Optional[float] = None
    std_1w: Optional[float] = None
    slope_2w: Optional[float] = None
    slope_2w_pct: Optional[float] = None
    std_2w: Optional[float] = None
    std_2w_pct: Optional[float] = None
    slope_4w: Optional[float] = None
    std_4w: Optional[float] = None
    slope_6w: Optional[float] = None
    std_6w: Optional[float] = None
    slope_3m: Optional[float] = None
    std_3m: Optional[float] = None
    slope_6m: Optional[float] = None
    std_6m: Optional[float] = None

class CallOptionStatsResponse(BaseModel):
    timestamp: str
    total_tickers: int
    items: List[TickerCallStats]
    status: str = "success"

class VolatilityCalculationRequest(BaseModel):
    symbol: str
    stock_price: Optional[float] = None
    strike_price: Optional[float] = None
    option_premium: Optional[float] = None
    bid_price: Optional[float] = None
    ask_price: Optional[float] = None
    expiration_date: Optional[str] = None
    days_to_expiration: Optional[int] = 30
    risk_free_rate: Optional[float] = 0.04
    dividend_yield: Optional[float] = 0.0
    option_volume: Optional[int] = None
    open_interest: Optional[int] = None
    stock_volume: Optional[int] = None

class VolatilityCalculationResponse(BaseModel):
    symbol: str
    stock_price: float
    strike_price: float
    days_to_expiration: int
    option_premium: float
    midpoint_premium: Optional[float] = None
    bid_price: Optional[float] = None
    ask_price: Optional[float] = None
    option_volume: Optional[int] = None
    open_interest: Optional[int] = None
    stock_volume: Optional[int] = None
    bid_ask_spread: Optional[float] = None
    bid_ask_spread_pct: Optional[float] = None
    liquidity_rating: Optional[str] = None
    historical_volatility_20d: float
    implied_volatility: float
    implied_volatility_bid: Optional[float] = None
    implied_volatility_ask: Optional[float] = None
    volatility_spread: float
    volatility_spread_pct: float
    interpretation: str
    breakeven_price: float
    required_move_pct: float
    greeks: Dict[str, float]
    greeks_bullish_score: Optional[int] = 0
    greeks_bullish_pct: Optional[float] = 0.0
    stage1_score: Optional[int] = 0
    stage2_score: Optional[int] = 0
    delta_theta_ratio: Optional[float] = None
    theta_delta_ratio: Optional[float] = None
    daily_theta_pct: Optional[float] = None
    req_daily_stock_rise: Optional[float] = None
    stage1_details: Optional[Dict[str, bool]] = None
    stage2_details: Optional[Dict[str, bool]] = None
    status: str = "success"
    message: Optional[str] = None


class SaveRawTechOptionRequest(BaseModel):
    ticker: str
    data: Dict[str, Any]




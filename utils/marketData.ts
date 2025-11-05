// A comprehensive list of common market symbols to provide as default suggestions.

// Major Forex Pairs
const forexPairs = [
    'EUR/USD', 'USD/JPY', 'GBP/USD', 'USD/CHF', 'AUD/USD', 'USD/CAD', 'NZD/USD',
    'EUR/GBP', 'EUR/JPY', 'GBP/JPY', 'CHF/JPY', 'AUD/JPY', 'CAD/JPY', 'NZD/JPY',
    'EUR/AUD', 'EUR/CAD', 'GBP/AUD', 'GBP/CAD',
];

// Major US Stocks (by market cap, approx.)
const usStocks = [
    'AAPL', 'MSFT', 'GOOGL', 'GOOG', 'AMZN', 'NVDA', 'TSLA', 'META', 'BRK.A', 'BRK.B',
    'LLY', 'V', 'JPM', 'XOM', 'WMT', 'UNH', 'MA', 'JNJ', 'PG', 'AVGO',
    'ORCL', 'HD', 'CVX', 'MRK', 'KO', 'PEP', 'ADBE', 'BAC', 'CSCO', 'ACN',
    'TMO', 'MCD', 'CRM', 'ABBV', 'PFE', 'NFLX', 'CMCSA', 'AMD', 'WFC', 'DHR',
    'INTC', 'DIS', 'TXN', 'VZ', 'INTU', 'CAT', 'IBM', 'GE', 'NOW', 'UBER'
];

// Major Futures Contracts
const futuresContracts = [
    'ES', // E-mini S&P 500
    'NQ', // E-mini Nasdaq 100
    'YM', // E-mini Dow
    'RTY', // E-mini Russell 2000
    'CL', // Crude Oil WTI
    'NG', // Natural Gas
    'GC', // Gold
    'SI', // Silver
    'HG', // Copper
    'ZB', // 30-Year U.S. Treasury Bond
    'ZN', // 10-Year U.S. Treasury Note
    'ZC', // Corn
    'ZS', // Soybeans
    'ZW', // Wheat
    '6E', // Euro FX
    '6J', // Japanese Yen
    '6B', // British Pound
];

// Major Cryptocurrencies
const cryptoPairs = [
    'BTC/USD', 'ETH/USD', 'SOL/USD', 'XRP/USD', 'DOGE/USD', 'ADA/USD', 'AVAX/USD',
    'LINK/USD', 'DOT/USD', 'MATIC/USD', 'SHIB/USD', 'LTC/USD', 'BCH/USD', 'TRX/USD'
];

export const MARKET_SYMBOLS = [
    ...forexPairs,
    ...usStocks,
    ...futuresContracts,
    ...cryptoPairs
].sort();
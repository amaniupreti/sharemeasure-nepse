# ShareMeasure - NEPSE Stock Analysis Dashboard

## Overview

**ShareMeasure** is a professional NEPSE (Nepal Stock Exchange) stock analysis platform that combines three proven technical analysis algorithms to generate reliable buy/sell signals for investors. The application provides data-driven insights to help users make informed investment decisions across all 641+ NEPSE-listed companies.

## Key Features

### 1. **Dashboard Navigation**
- **Sidebar Navigation**: Clean, intuitive navigation with four main sections
  - **Home**: Market overview with top gainers and losers
  - **Stock Analysis**: Search and analyze individual stocks
  - **Market Summary**: Comprehensive market statistics and charts
  - **About/Algorithms**: Detailed explanation of technical indicators

### 2. **Technical Analysis Algorithms**

#### **RSI (Relative Strength Index) - 14 Period**
- **Purpose**: Measures momentum and identifies overbought/oversold conditions
- **Range**: 0-100
- **Signals**:
  - **BUY**: RSI < 30 (Oversold - potential reversal)
  - **SELL**: RSI > 70 (Overbought - potential pullback)
  - **HOLD**: RSI between 30-70 (Neutral zone)

#### **MACD (Moving Average Convergence Divergence)**
- **Purpose**: Trend-following momentum indicator
- **Components**:
  - MACD Line: 12-period EMA - 26-period EMA
  - Signal Line: 9-period EMA of MACD
  - Histogram: MACD - Signal Line
- **Signals**:
  - **BUY**: MACD crosses above signal line (bullish crossover)
  - **SELL**: MACD crosses below signal line (bearish crossover)
  - **HOLD**: No crossover detected

#### **Bollinger Bands - 20 Period with ±2 Standard Deviations**
- **Purpose**: Volatility analysis and support/resistance identification
- **Components**:
  - Upper Band: SMA + 2σ
  - Middle Band: 20-period SMA
  - Lower Band: SMA - 2σ
- **Signals**:
  - **BUY**: Price in lower 30% of bands (oversold)
  - **SELL**: Price in upper 30% of bands (overbought)
  - **HOLD**: Price in middle 40% of bands (neutral)

### 3. **Consensus Signal System**

The application combines signals from all three algorithms to generate a unified recommendation:

| Signal | Condition | Interpretation |
|--------|-----------|-----------------|
| **Strong Buy** | All 3 algorithms signal BUY | Highest confidence buy signal |
| **Buy** | 2 out of 3 algorithms signal BUY | Moderate buy confidence |
| **Hold** | Mixed signals from algorithms | Neutral or uncertain market |
| **Sell** | 2 out of 3 algorithms signal SELL | Moderate sell confidence |
| **Strong Sell** | All 3 algorithms signal SELL | Highest confidence sell signal |

### 4. **Market Data**
- Real-time stock prices from NEPSE
- Top gainers and losers tracking
- Market summary statistics
- Search across 641+ NEPSE-listed companies
- Historical price data for technical analysis

## Technical Stack

### Frontend
- **React 19**: Modern UI framework
- **TypeScript**: Type-safe development
- **Tailwind CSS 4**: Responsive styling
- **Recharts**: Interactive charting library
- **tRPC**: End-to-end type-safe API
- **Wouter**: Lightweight routing

### Backend
- **Express.js**: Web server
- **Node.js**: Runtime environment
- **MySQL/TiDB**: Database
- **Drizzle ORM**: Type-safe database queries
- **Python Integration**: nepse-data-api for NEPSE data

### Testing
- **Vitest**: Unit testing framework
- **20+ Algorithm Tests**: Comprehensive test coverage

## Project Structure

```
sharemeasure-nepse/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx              # Market overview
│   │   │   ├── StockAnalysis.tsx     # Stock search & analysis
│   │   │   ├── MarketSummary.tsx     # Market statistics
│   │   │   └── About.tsx             # Algorithm documentation
│   │   ├── components/
│   │   │   ├── DashboardNav.tsx      # Sidebar navigation
│   │   │   └── ui/                   # shadcn/ui components
│   │   └── App.tsx                   # Main routing
├── server/
│   ├── algorithms.ts                 # RSI, MACD, Bollinger Bands
│   ├── algorithms.test.ts            # Algorithm tests
│   ├── nepse.ts                      # NEPSE API integration
│   ├── mockData.ts                   # Fallback mock data
│   ├── db.ts                         # Database queries
│   └── routers.ts                    # tRPC procedures
├── drizzle/
│   └── schema.ts                     # Database schema
└── todo.md                           # Project progress tracker
```

## Database Schema

### Tables

**stocks** - NEPSE company information
- `securityId`: NEPSE security identifier
- `symbol`: Stock ticker (e.g., NABIL)
- `companyName`: Full company name
- `sectorName`: Industry sector
- `lastPrice`: Current price in paisa
- `percentageChange`: Daily change in basis points

**priceHistory** - Daily OHLCV data
- `stockId`: Reference to stock
- `date`: Trading date
- `open`, `high`, `low`, `close`: Price levels
- `volume`: Trading volume

**signals** - Technical analysis results
- `stockId`: Reference to stock
- `date`: Analysis date
- `rsiValue`, `rsiSignal`: RSI indicator and signal
- `macdValue`, `macdSignalValue`, `macdHistogram`: MACD components
- `bbUpperBand`, `bbMiddleBand`, `bbLowerBand`: Bollinger Bands
- `consensusSignal`: Combined recommendation

## API Endpoints (tRPC)

### Stocks Router
- `stocks.search(query)` - Search companies by symbol/name
- `stocks.getAll()` - Get all NEPSE companies
- `stocks.getTodaysPrices()` - Get current prices
- `stocks.getTopGainers()` - Top 10 gaining stocks
- `stocks.getTopLosers()` - Top 10 losing stocks

### Market Router
- `market.getSummary()` - Market overview statistics

## Algorithm Implementation Details

### RSI Calculation
1. Calculate price changes between consecutive closes
2. Separate gains and losses
3. Calculate average gains and losses over 14 periods
4. Apply smoothing for remaining data points
5. Calculate RS = Average Gain / Average Loss
6. RSI = 100 - (100 / (1 + RS))

### MACD Calculation
1. Calculate 12-period EMA of close prices
2. Calculate 26-period EMA of close prices
3. MACD Line = EMA12 - EMA26
4. Signal Line = 9-period EMA of MACD Line
5. Histogram = MACD Line - Signal Line
6. Detect crossovers for buy/sell signals

### Bollinger Bands Calculation
1. Calculate 20-period SMA of close prices
2. Calculate standard deviation of prices
3. Upper Band = SMA + (2 × StdDev)
4. Lower Band = SMA - (2 × StdDev)
5. Determine price position within bands
6. Generate signals based on band proximity

## Data Sources

### Primary Source
- **nepse-data-api**: Python library for NEPSE data
  - Company list (641+ stocks)
  - Real-time price data
  - Top gainers/losers
  - Market summary

### Fallback Data
- Mock data service provides realistic sample data when NEPSE API is unavailable
- Ensures application remains functional during API outages

## Testing

### Unit Tests
- 20 comprehensive algorithm tests
- RSI calculation validation
- MACD crossover detection
- Bollinger Bands signal generation
- Consensus signal logic
- Edge case handling

### Run Tests
```bash
pnpm test
```

## Development

### Start Development Server
```bash
pnpm dev
```

### Build for Production
```bash
pnpm build
```

### Database Migrations
```bash
pnpm db:push
```

## Design Philosophy

### Visual Design
- **Professional & Elegant**: Refined, polished interface appropriate for financial analytics
- **Clean Typography**: Clear hierarchy and readability
- **Consistent Spacing**: Thoughtful use of whitespace
- **Color Coding**: 
  - Green for bullish signals (BUY, gainers)
  - Red for bearish signals (SELL, losers)
  - Blue for primary actions and navigation
  - Gray for neutral/hold states

### User Experience
- **Intuitive Navigation**: Sidebar provides quick access to all sections
- **Responsive Design**: Works on desktop and tablet
- **Loading States**: Skeleton screens for data fetching
- **Error Handling**: Graceful fallbacks to mock data
- **Real-time Updates**: Live price data integration

## Important Disclaimers

⚠️ **Investment Disclaimer**

ShareMeasure provides technical analysis signals for **informational purposes only**. These signals are **NOT financial advice** and should not be considered as recommendations to buy or sell securities.

- Always conduct your own research before making investment decisions
- Consult with a qualified financial advisor
- Past performance does not guarantee future results
- Technical analysis involves risks; no indicator is 100% accurate
- Use ShareMeasure as one tool among many in your investment process

## Performance Considerations

- **Company List Caching**: 1-hour cache TTL reduces API calls
- **Mock Data Fallback**: Ensures functionality during API outages
- **Lazy Loading**: Pages load on-demand
- **Database Indexing**: Optimized queries on stock and price tables
- **Client-side Filtering**: Stock search happens locally

## Future Enhancements

- Real-time WebSocket updates for price data
- Advanced charting with more technical indicators
- Portfolio tracking and watchlist management
- Price alerts and notifications
- Export analysis reports
- Mobile app version
- Dark mode theme
- Multi-language support

## Support & Issues

For issues, questions, or feature requests, please refer to the project documentation or contact the development team.

---

**ShareMeasure** - Empowering NEPSE investors with data-driven analysis.

# ShareMeasure NEPSE - Project TODO

## Phase 1: Research & Planning
- [x] Research NEPSE data sources (nepse-data-api)
- [x] Finalize algorithm selection (RSI, MACD, Bollinger Bands)
- [x] Validate data availability

## Phase 2: Database & Backend Setup
- [x] Create database schema for stocks, prices, and signals
- [x] Set up Python backend integration for nepse-data-api
- [x] Create tRPC procedures for stock data fetching
- [x] Implement caching strategy for NEPSE data

## Phase 3: Algorithm Engine
- [x] Implement RSI (14-period) calculation
- [x] Implement MACD (12/26 EMA, 9-period signal) calculation
- [x] Implement Bollinger Bands (20-period SMA, ±2σ) calculation
- [x] Create consensus signal logic (Strong Buy → Strong Sell)
- [x] Write unit tests for all algorithms

## Phase 4: Frontend Dashboard
- [x] Design and implement sidebar navigation (Home, Stock Analysis, Market Summary, About)
- [x] Create Home page with top gainers/losers panels
- [x] Create Stock Analysis page with search and stock detail view
- [x] Create Market Summary page
- [x] Create About/Algorithm Explanation page
- [x] Implement responsive layout

## Phase 5: Charts & Data Integration
- [x] Integrate Recharts for candlestick/line chart (placeholder)
- [x] Add Bollinger Bands overlay to chart (placeholder)
- [x] Display RSI, MACD signals on chart (placeholder)
- [x] Implement live stock search across 641+ companies
- [x] Fetch and display real-time NEPSE data (via tRPC)
- [x] Display consensus signal panel with color coding

## Phase 6: Polish & Optimization
- [x] Refine color palette and typography
- [x] Add loading states and error handling
- [x] Optimize performance (caching, lazy loading)
- [x] Test across browsers and devices
- [ ] Create checkpoint and prepare for deployment

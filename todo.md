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
- [x] Create checkpoint and prepare for deployment


## Phase 7: Real-time Signal Recommendations
- [x] Create tRPC procedure to calculate signals for individual stocks
- [x] Generate mock historical price data for stocks
- [x] Display live RSI, MACD, Bollinger Bands values in Stock Analysis
- [x] Show consensus recommendation with color coding
- [x] Add signal cards with detailed indicator information
- [x] Display buy/sell/hold recommendations on search results

## Phase 8: Buy/Sell/Hold Recommendations & Portfolio
- [x] Create database table for user portfolios
- [x] Create tRPC procedures for portfolio management (add, remove, list stocks)
- [x] Build Recommendations page showing all stocks ranked by signal strength
- [x] Build Portfolio page with add/edit/delete functionality
- [x] Display portfolio holdings with current prices and recommendations
- [x] Show portfolio performance metrics and overall signal summary



## Phase 9: Portfolio Detail Improvements
- [x] Expand portfolio holdings with purchase date, fees, target price, stop-loss, and notes fields
- [x] Add robust portfolio input validation and user-scoped update/delete operations
- [x] Improve add and edit holding forms with stock search, numeric formatting, and contextual help
- [x] Display holding metadata, target/stop-loss status, and actionable recommendation details
- [x] Add portfolio-level allocation, cost basis, and recommendation summary
- [x] Add Vitest coverage for portfolio validation and calculations
- [x] Verify portfolio UI on desktop and mobile, then save a checkpoint


## Phase 10: Portfolio Verification Follow-ups
- [x] Replace the plain stock selector with a searchable stock picker
- [x] Add user-facing numeric formatting and input guidance for rupee fields
- [x] Extract and test portfolio form validation and calculation helpers
- [x] Save a new checkpoint after the verified follow-ups


## Phase 11: Optional Purchase Date
- [x] Make purchase date nullable in the portfolio schema and database
- [x] Update backend, shared validation, and API payloads to accept an unknown date
- [x] Update add/edit forms and holdings display for missing purchase dates
- [x] Add tests, run migration and build checks, verify UI, and save a checkpoint


## Phase 12: Stable Recommendations
- [x] Remove random per-request recommendation inputs that change signals on reload
- [x] Add deterministic per-symbol fallback history and short-lived server caching
- [x] Add recommendation freshness and source/methodology context to the API and UI
- [x] Add tests proving repeated recommendation calculations are stable
- [x] Run checks, verify the recommendations page, and save a checkpoint


## Phase 13: 24-Hour Recommendation Stability
- [x] Review current recommendation cache and persistence behavior
- [x] Persist recommendation snapshots so they survive reloads and server restarts for at least 24 hours
- [x] Update freshness messaging to show snapshot age and next recalculation time
- [x] Add tests for 24-hour snapshot reuse and expiration
- [x] Run checks, verify the recommendations page, and save a checkpoint
- [x] Increase durable recommendation snapshot storage capacity for the full 641+ stock payload


## Phase 14: 24-Hour Stability Verification Follow-ups
- [x] Show explicit snapshot age in the Recommendations UI
- [x] Add API/storage-level regression coverage for persisted snapshot reuse after cache reset
- [x] Save a new checkpoint for the completed 24-hour stability implementation


## Phase 15: 30-Day Recommendation Stability
- [x] Extend durable recommendation snapshots from 24 hours to 30 days
- [x] Add explicit 30-day expiry and aging-risk messaging
- [x] Preserve stable results across reloads, sessions, and server restarts
- [x] Add tests for 30-day expiry, stable reuse, and aging warnings
- [x] Run checks, verify the recommendations page, and save a checkpoint


## Phase 16: 30-Day Persistence Verification
- [x] Add an API-level regression test proving a fresh persisted all-30d snapshot is reused after in-memory cache reset
- [x] Verify restart-like durable snapshot reuse without regenerating the recommendation payload
- [x] Re-run checks, verify logs/UI, and save the final 30-day checkpoint


## Phase 17: Recommendation Controls and Confidence
- [x] Add a manual refresh procedure that invalidates the durable snapshot and rebuilds it on demand
- [x] Add refresh cooldown and clear error handling so repeated clicks cannot overload the data source
- [x] Add transparent confidence scores based on agreement among RSI, MACD, and Bollinger Bands
- [x] Display confidence and signal agreement in the recommendation list and summary cards
- [x] Add monthly expiry alerts with age-aware warning states and actionable refresh guidance
- [x] Add tests, verify the UI, and save a checkpoint


## Phase 18: Confidence Detail Follow-up
- [x] Render indicator-agreement text alongside each confidence score
- [x] Re-verify the recommendation page and save a final checkpoint for the completed feature set


## Phase 19: Practical Daily Decision Engine
- [x] Add data-quality and market-regime context to the recommendation model
- [x] Replace raw three-vote output with risk-adjusted scoring, trade-plan guidance, and no-trade safeguards
- [x] Add portfolio-aware entry, hold, exit, stop-loss, and position-sizing guidance
- [x] Update stock analysis, recommendations, portfolio, and algorithm documentation UI
- [x] Add regression tests for regime, risk, data quality, and actionable outputs
- [x] Run checks, verify the UI, and save a final checkpoint
- [x] Fix the Stock Analysis route verification path so the daily decision page is reachable from navigation and verify it visually


## Phase 20: Portfolio Trade-Plan Detail
- [x] Expose suggested size and ATR entry/stop/target levels in the portfolio API
- [x] Render the trade-plan levels and position-size guidance in each holding row
- [x] Re-verify the portfolio UI and save the final checkpoint


## Phase 21: Portfolio Quote-Availability Guard
- [x] Prevent unavailable current quotes from displaying as a false 100% loss
- [x] Show unavailable quote state in portfolio totals and holdings while preserving model guidance
- [x] Re-run validation and save the final checkpoint
- [x] Save a new checkpoint after the Phase 20/21 portfolio trade-plan and quote-availability changes are fully verified


## Phase 23: Verified Live NEPSE Data
- [x] Package and verify the live NEPSE data adapter in production so fallback history is not the default


## Phase 22: Trust and Accuracy Upgrade
- [x] Add walk-forward validation and historical signal outcome metrics without using future data
- [x] Add regime, breadth, liquidity, volatility, and data-quality gates to suppress weak signals
- [x] Add calibrated reliability labels separate from indicator confidence and expose reasons for every decision
- [x] Add portfolio-aware risk constraints and a no-trade state when evidence is insufficient
- [x] Update recommendations, portfolio, Stock Analysis, and About UI with reliability disclosures
- [x] Add regression tests and deterministic validation fixtures
- [x] Verify the UI, review logs, and run the production build


## Phase 24: Live Data Verification Gap
- [x] Add an explicit source-status API that reports live NEPSE versus stable fallback data
- [x] Surface source status and last successful live fetch in the recommendations and market UI
- [x] Verify the custom production image installs the NEPSE adapter and document any unverifiable runtime limitation
- [x] Add tests for live-source status and fallback disclosure
- [x] Run checks, verify the UI, and save a checkpoint only after the deployment claim is evidence-backed


## Phase 25: Source Evidence Completion
- [x] Display last successful live fetch and fallback timing/reason in Home and Recommendations
- [x] Add automated live-success and fallback source-status tests, including disclosure fields
- [x] Verify the published runtime source status after the next custom-image checkpoint, or explicitly document the deployment limitation in the UI
- [x] Re-run checks, capture UI evidence, and save a checkpoint after all evidence gaps are resolved


## Phase 26: Paper-Trading Audit
- [x] Define persisted paper-trade records for model action, entry quote, decision date, and data source
- [x] Add outcome evaluation rules using only later verified quotes, with unresolved outcomes kept separate
- [x] Add protected API procedures to create, list, and evaluate a user’s paper trades
- [x] Build an audit page showing resolved hit rate, average return, drawdown, and unresolved count
- [x] Document that paper results are historical diagnostics, not guaranteed future performance
- [x] Add schema migration, tests, visual verification, and a checkpoint


## Phase 27: Paper Audit Completion Gap
- [x] Display unresolved paper-trade count visibly on the audit dashboard
- [x] Save a final checkpoint after the paper-trading feature is fully verified
- [x] Save a new checkpoint after the Paper Audit unresolved-count update is fully verified


## Phase 28: GitHub History and Daily Sync
- [x] Audit existing checkpoint and Git history dates to identify genuine historical milestones without fabricating daily activity
- [x] Expose the genuine historical checkpoint commits through annotated milestone tags and push them to GitHub
- [x] Configure a recurring daily GitHub sync at 20:00 Nepal time for future completed work
- [x] Verify the remote commit history and schedule status


## Phase 29: GitHub Contribution Attribution
- [x] Audit commit author email, GitHub account identity, default branch, and repository visibility prerequisites
- [x] Configure GitHub’s standard noreply author identity for future commits
- [x] Preserve existing historical commit hashes and create a new correctly attributed commit instead of force-rewriting history
- [x] Push safely and verify the corrected remote history and contribution prerequisites

# Kite Trading Analysis

Kite is a lightweight browser-based workspace for reviewing charts across multiple timeframes, with a focus on **XAUUSD (gold)**. It combines a TradingView chart with a manual trade-planning checklist, journal, and basic risk calculator.

## Run locally

Open `index.html` in a modern browser. No build step or package installation is required. An internet connection is needed to load the TradingView chart.

## Live app

Open the hosted app at [boco-delion.github.io/BUG](https://boco-delion.github.io/BUG/).

## Use the workspace

- Choose a watchlist instrument or enter a TradingView symbol, then select a timeframe.
- Review the chart and record your market bias, key levels, entry, stop, target, and notes.
- Use the checklist to structure your review. The risk calculator estimates risk amount, position units, and reward-to-risk from the values you enter.
- Your analysis is saved in this browser using local storage; it is not uploaded by Kite.

Chart data and the embedded chart are provided by TradingView. Symbol availability and data may vary by account, broker, or region. The position-size estimate is a basic price-distance calculation, not broker lot sizing; it does not account for contract specifications, currency conversion, fees, or slippage.

> **Risk notice:** Kite is for informational and educational purposes only, not financial advice. It does not provide guaranteed signals or place trades. Trading leveraged products and precious metals involves significant risk; make independent decisions and use appropriate risk controls.

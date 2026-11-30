<div align="center">

# OMEGA

### Discover the opportunity. Understand the uncertainty. Evaluate the cost.

**Snapshot-driven DeFi intelligence for token discovery, conditional valuation and risk-aware farming research.**

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![Rank](https://make.fun/badge/token-radar-01/amitkumar-bit/alpha-radar-omega-token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard)
[![Reward](https://make.fun/badge/token-radar-01/amitkumar-bit/alpha-radar-omega-token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e)](LICENSE)
[![Node.js 22](https://img.shields.io/badge/Node.js-22-334155)](https://nodejs.org/)

[Explore the submitted build](https://github.com/amitkumar-bit/alpha-radar-omega-token-radar-01/tree/f6bd53c7d47fdf07c2adf84ffa7920369953762b) · [Official evaluation](https://make.fun/s/01a21872-bdd2-74ef-bc82-8805f66a978d) · [Methodology](docs/METHODOLOGY.md) · [Quick start](#quick-start)

</div>

![OMEGA discovery workspace — original selected V4.2.1 release](https://raw.githubusercontent.com/amitkumar-bit/alpha-radar-omega-token-radar-01/f6bd53c7d47fdf07c2adf84ffa7920369953762b/screenshots/1-board.png)

## Research beyond the leaderboard

A large TVL figure is not a token valuation. A missing token record is not a confirmed launch opportunity. A hypothetical reward is not profit.

OMEGA brings these distinctions into one interactive research workspace. It combines protocol discovery, comparable-token valuation, uncertainty diagnostics and transparent scenario economics — with the assumptions visible rather than hidden behind a score.

| Protocols accounted for | Ranked candidates | Required watchlist | Median held-out valuation error |
| :---: | :---: | :---: | :---: |
| **758** | **184** | **40/40** | **3.06×** |

*Selected V4.2.1 release; reference snapshot dated November 14, 2026. Not live market data.*

## Built for the research workflow

| Workspace | What you can investigate |
|---|---|
| **Discover** | Sort and filter candidates by conditional value, growth, maturity and execution constraints. |
| **Research** | Inspect comparable tokens, valuation decomposition, prediction ranges and protocol-specific assumptions. |
| **Simulate** | Explore capital tiers, reward realization, slippage, opportunity cost, principal loss and break-even thresholds. |
| **Audit** | Inspect recorded-token and excluded protocols, with explicit universe reconciliation. |
| **Compare** | Evaluate protocols side by side, review model diagnostics and export research data. |

### Understand the valuation

![Protocol research brief — Firelight](https://raw.githubusercontent.com/amitkumar-bit/alpha-radar-omega-token-radar-01/f6bd53c7d47fdf07c2adf84ffa7920369953762b/screenshots/2-detail.png)

Robust comparable-token regression provides a conditional circulating-market-cap estimate. Sector and category shrinkage, bounded growth and tracking-age adjustments, prediction ranges and peer evidence make the model's assumptions inspectable.

### Understand the economics

![Farming scenarios and risk controls](https://raw.githubusercontent.com/amitkumar-bit/alpha-radar-omega-token-radar-01/f6bd53c7d47fdf07c2adf84ffa7920369953762b/screenshots/3-filtered.png)

Evaluate conditional reward scenarios against transaction friction, opportunity cost, principal-loss assumptions and active working time. Execution gates and zero-reward downside remain visible. A modeled positive return is not a guarantee of eligibility, safety or realized profit.

## Evidence, not promises

| Evaluation | Selected release |
|---|---:|
| Median leave-one-out multiplicative error | 3.06× |
| Starter heuristic error | 4.43× |
| Nominal 80% range coverage, nested LOO | 79.8% |
| Nominal 80% range coverage, later-listed holdout | 61.9% |
| Protocol accounting | 184 ranked + 416 recorded + 158 excluded = 758 |

The model combines a Huber log-TVL comparable base and shrunk empirical-Bayes category effects with bounded heuristic growth and maturity multipliers. The later-listed holdout is cross-sectional, not a prospective launch backtest. Undercoverage and model trade-offs are documented in the [research methodology](docs/METHODOLOGY.md).

## Competition performance

OMEGA was developed for [make.fun Token Radar 01](https://make.fun/bounty/token-radar-01). Its best recorded development evaluation, Attempt 03, remains the selected entry according to the November 30, 2026 project evaluation report.

| Milestone | Development rating | Match record |
|---|---:|---|
| [Selected V4.2.1 · Attempt 03](https://make.fun/s/01a21872-bdd2-74ef-bc82-8805f66a978d) | **94.1086%** | **20W / 0D / 0L** |
| [Surgical refinement · Attempt 10](https://make.fun/s/01a22c53-657a-71b5-bebe-26d5b55643ac) | 94.0200% | 20W / 0D / 0L |

These are provisional development ratings, not investment returns, final competition results or prize awards. See the [official leaderboard](https://make.fun/bounty/token-radar-01/leaderboard) for updated standings.

## Quick start

**Requirements:** Node.js 22 with native TypeScript support and the authorized competition snapshot. No npm dependencies or live API credentials are required for the pinned offline build.

```sh
git clone https://github.com/amitkumar-bit/alpha-radar-omega-token-radar-01.git
cd alpha-radar-omega-token-radar-01
git checkout f6bd53c7d47fdf07c2adf84ffa7920369953762b
node main.ts --input /path/to/snapshot.json --output out
```

Open `out/dashboard/index.html` in your browser. The builder also emits `board.json`, `data.js` and a packaged `dossier.json`.

## Architecture

```mermaid
flowchart LR
    A[Sealed snapshot] --> B[Classification and ranking]
    B --> C[Comparable valuation]
    C --> D[Scenario economics]
    D --> E[Interactive dashboard]
    E --> F[Reproducible dossier]
```

| Component | Responsibility |
|---|---|
| [main.ts](https://github.com/amitkumar-bit/alpha-radar-omega-token-radar-01/blob/f6bd53c7d47fdf07c2adf84ffa7920369953762b/main.ts) | Deterministic builder and output validation |
| [analysis.js](https://github.com/amitkumar-bit/alpha-radar-omega-token-radar-01/blob/f6bd53c7d47fdf07c2adf84ffa7920369953762b/dashboard/analysis.js) | Classification, valuation, diagnostics and scenario economics |
| [app.js](https://github.com/amitkumar-bit/alpha-radar-omega-token-radar-01/blob/f6bd53c7d47fdf07c2adf84ffa7920369953762b/dashboard/app.js) | Interactive workspaces, filters and exports |
| [styles.css](https://github.com/amitkumar-bit/alpha-radar-omega-token-radar-01/blob/f6bd53c7d47fdf07c2adf84ffa7920369953762b/dashboard/styles.css) | Responsive light and dark presentation |
| [lib/](https://github.com/amitkumar-bit/alpha-radar-omega-token-radar-01/tree/f6bd53c7d47fdf07c2adf84ffa7920369953762b/lib) | Protocol and farming specifications |

Read the [reproducibility notes](docs/REPRODUCIBILITY.md) for verification scope. The default branch is the project landing page; the pinned commit above is the official selected implementation.

## Research limitations

OMEGA is a research prototype, not a live market feed, execution service or investment recommendation. Missing token records do not establish token absence. Conditional valuation is not FDV or a launch forecast. Peer incidence does not establish future launch probability. Reward allocation, APY, eligibility, vesting, liquidity and principal safety require independent verification. Classification and valuation assumptions can be wrong.

## License

[MIT](LICENSE).

---

<div align="center">

**OMEGA · Evidence-first DeFi research**

<sub>Entered on [make.fun](https://make.fun/?ref=amitkumar-bit&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>

</div>

// Offline Farm Spec & Playbook Builder for all 184 pre-token protocols (Node 22)
const T1 = new Set('Arbitrum,Base,Optimism,Polygon,Solana,Sui,BSC,Binance,Avalanche,Flare,Ink,Monad,Plasma,CORE,Sei,Mantle,Scroll,Linea,Blast,Sonic,Abstract,Berachain,Unichain,Hyperliquid L1,Stellar,Algorand,Noble,Tron,Plume Mainnet,Ripple,Bittensor,BSquared,Mezo,Aptos,Near,TON'.split(','));
const T2 = new Set('Starknet,zkSync Era,Cardano,Bitcoin,Babylon Genesis,Pharos,Arc'.split(','));

const fx = (n: number, d = 2) => +n.toFixed(d);

export function routeChain(chains: string[] | undefined, pref?: string) {
  const list = Array.isArray(chains) && chains.length ? chains : ['Ethereum'];
  const tierOf = (c: string) => (T1.has(c) ? 1 : T2.has(c) || c !== 'Ethereum' ? 2 : 3);
  const chain = pref || [...list].sort((a, b) => tierOf(a) - tierOf(b))[0]!;
  const tier = chain === 'Ethereum' ? 3 : tierOf(chain);
  return { chain, tier, txGas: tier === 1 ? 0.15 : tier === 2 ? 0.65 : 6.0, defBridge: tier === 1 ? 1.5 : tier === 2 ? 3.0 : 12.0 };
}

const fmtUsd = (n: number) => (n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : `$${(n / 1e3).toFixed(0)}K`);

export function classifyNonWatchlist(p: any, r: ReturnType<typeof routeChain>) {
  const c = p.category || 'DeFi', eth = r.tier === 3, ch = r.chain;
  const tvlStr = fmtUsd(Number(p.tvl_usd || 0)), t70 = fmtUsd(Number(p.tvl_usd || 0) * 0.7);
  const alt = (Array.isArray(p.chains) ? p.chains : []).filter((x: string) => x !== ch).slice(0, 3);
  const alts = alt.length ? ` (alts: ${alt.join(', ')})` : '';
  const chg = Number.isFinite(p.change_7d) ? `${p.change_7d >= 0 ? '+' : ''}${Number(p.change_7d).toFixed(1)}% 7d` : 'N/A 7d';
  const flowWarn = Number(p.change_7d) <= -10 ? `; wait for ${chg} outflow to stabilize` : '';
  const mk = (steps: [string, string, string, number, string][]) =>
    steps.map(([label, action, asset, time_min, verify]) => ({ label, action, asset, time_min, verify }));

  if (c === 'Prediction Market') {
    return {
      mechanism: `${p.name} CLOB binary YES/NO markets on ${ch}${alts} (${tvlStr} TVL, ${chg}; snapshot category playbook).`,
      assets: 'USDC.e / USDC', min_viable_usd: 150, lockup_days: 30, tx_count: 5,
      bridge_exit_usd: r.defBridge, slippage_bps: 30, yield_bearing_collateral: false,
      non_farm_flag: 'GEO-BLOCK / NO AMM LP', kyc_or_geo: 'Check geo-fenced jurisdictions in live UI',
      exit_mechanics: `Cancel unfilled limit orders and redeem settled $1.00 outcome shares on ${ch}.`,
      key_risks: 'UMA/oracle dispute risk, binary resolution tail loss, and restricted jurisdiction terms.',
      unknowns: 'Unconfirmed airdrop eligibility, volume vs open-interest point weights, and live fee rebate schedule.',
      steps: mk([
        ['CHECK', `Verify jurisdiction access, resolver rules, and open interest on ${p.name} (${ch})`, 'Read-only check', 15, 'Eligible & clear'],
        ['FUND', `Bridge USDC.e + native gas to ${ch}${alts}`, 'USDC.e / Gas', 15, 'Balance confirmed'],
        ['TRADE', `Post passive maker YES/NO CLOB orders in active ${p.name} markets (avoid taker churn${flowWarn})`, 'USDC.e shares', 45, 'Orders resting'],
        ['EXIT', `Close unmatched quotes and redeem settled outcome shares to USDC on ${ch}`, 'USDC.e -> USDC', 15, 'USDC settled'],
      ]),
    };
  }
  if (c === 'Uncollateralized Lending') {
    return {
      mechanism: `${p.name} single-sided credit pool on ${ch}${alts} (${tvlStr} TVL, ${chg}; snapshot category playbook).`,
      assets: 'USDC credit LP', min_viable_usd: eth ? 1000 : 250, lockup_days: 45, tx_count: 4,
      bridge_exit_usd: r.defBridge, slippage_bps: 5, yield_bearing_collateral: false,
      non_farm_flag: 'CREDIT DEFAULT RISK', kyc_or_geo: 'Borrower/lender KYC may apply',
      exit_mechanics: `Request redemption from idle pool liquidity or queue until borrower repayments settle on ${ch}.`,
      key_risks: 'Uncollateralized borrower default, withdrawal queue lockups, and first-loss pool impairment.',
      unknowns: 'Borrower delinquency aging, utilization buffer, and unconfirmed native token incentives.',
      steps: mk([
        ['AUDIT', `Inspect borrower default history, utilization rate, and exit queue on ${p.name} (${ch})`, 'Read-only check', 20, 'Clean delinquency'],
        ['FUND', `Stage USDC + gas buffer on ${ch}${alts}`, 'USDC / Gas', 10, 'Gas ready'],
        ['SUPPLY', `Deposit USDC into junior/senior credit tranche on ${p.name}${flowWarn}`, 'USDC -> Pool LP', 15, 'LP token minted'],
        ['EXIT', `Submit redemption request and withdraw USDC once pool liquidity clears on ${ch}`, 'Pool LP -> USDC', 15, 'USDC settled'],
      ]),
    };
  }
  const isC = /Curators|Allocator|Liquidity Manager|Yield|Farm/i.test(c), isB = /Basis/i.test(c);
  const isR = /RWA|CeDeFi/i.test(c), isD = /Deriv|Options/i.test(c), isX = /Dexs/i.test(c);
  const isL = /Lending|CDP/i.test(c), isBr = /Bridge/i.test(c), isWr = /Wrapper|Anchor BTC|Decentralized BTC|Stablecoin/i.test(c), isCh = /^Chain$/i.test(c);
  const minV = eth ? 1000 : isR || isD || isWr ? 250 : 100;
  const asset = isWr ? 'Wrapped BTC / Stable' : isX ? 'USDC / Major LP' : isD ? 'USDC margin / Vault LP' : isL ? 'USDC / Blue-chip collat' : isR ? 'USDC / T-Bill RWA' : 'USDC / ETH';
  const nf = isBr ? 'CROSS-CHAIN BRIDGE' : isWr ? 'WRAPPER / RESERVE' : isCh ? 'CHAIN INFRA CATEGORY' : /CeDeFi/i.test(c) ? 'CEDEFI CUSTODY RISK' : isR ? 'CHECK RWA KYC' : /Payments|Indexes|Staking Pool|Restaking|Dual-Token|Card|OTC/i.test(c) ? 'VERIFY TOKEN PLANS' : null;
  const mech = isC ? `${p.name} curated yield/vault allocator (${c}) on ${ch}${alts} (${tvlStr} TVL, ${chg}; snapshot category playbook).`
    : isB ? `${p.name} delta-neutral basis vault pairing spot carry with perp short hedge on ${ch}${alts} (${tvlStr} TVL, ${chg}).`
    : isR ? `${p.name} tokenized RWA/CeDeFi yield vault on ${ch}${alts} (${tvlStr} TVL, ${chg}).`
    : isD ? `${p.name} perp/options margin & liquidity vault (${c}) on ${ch}${alts} (${tvlStr} TVL, ${chg}).`
    : isL ? `${p.name} overcollateralized lending/CDP market (${c}) on ${ch}${alts} (${tvlStr} TVL, ${chg}).`
    : isX ? `${p.name} AMM/CLOB liquidity pool & spot routing on ${ch}${alts} (${tvlStr} TVL, ${chg}).`
    : `${p.name} ${c} protocol on ${ch}${alts} (${tvlStr} TVL, ${chg}; snapshot category playbook).`;
  const prepAct = isD ? `Audit ${p.name} vault PnL share, open interest cap, and funding skew on ${ch}`
    : isL ? `Inspect ${p.name} collateral factors, oracle feeds, and bad-debt buffer on ${ch}`
    : isX ? `Compare ${p.name} active tick range, pool fee tier, and impermanent loss depth on ${ch}`
    : isB || isR ? `Verify ${p.name} custodian/hedge counterparty, redemption T+days, and KYC gate on ${ch}`
    : `Verify ${p.name} smart-contract audits, withdrawal queue, and cap limits on ${ch} (${tvlStr} TVL)`;
  const depAct = isD ? `Allocate >=$${minV} USDC margin/LP into ${p.name} on ${ch}${flowWarn}`
    : isL ? `Supply >=$${minV} single-sided ${asset} into active ${p.name} market on ${ch} (no recursive loop)`
    : isX ? `Seed >=$${minV} wide-range or correlated-pair LP into ${p.name} on ${ch}${flowWarn}`
    : `Deposit >=$${minV} ${asset} into ${p.name} core vault on ${ch}${flowWarn}`;
  return {
    mechanism: mech,
    assets: asset, min_viable_usd: minV, lockup_days: isB || isR ? 45 : 30, tx_count: isD ? 6 : 4,
    bridge_exit_usd: r.defBridge, slippage_bps: isD || isX ? 20 : 10,
    yield_bearing_collateral: isB || isR || /Yield|Curators|Allocator|Lending/i.test(c),
    non_farm_flag: nf,
    kyc_or_geo: isR ? 'Primary RWA mint may require KYC/accreditation; check secondary DEX exit' : 'Check UI geo/sanctions screening before deposit',
    exit_mechanics: isR ? `Redeem via T+1..T+7 RWA settlement or secondary pool swap on ${ch}; trigger <${t70}.` : `Withdraw LP/vault receipt to base asset on ${ch}; trigger <${t70}.`,
    key_risks: isD ? 'Vault counterparty to winning traders, negative funding bleed, and OI skew.' : isL ? 'Utilization lockup at 100% borrow cap, oracle lag, or collateral depeg.' : isBr || isWr ? 'Cross-chain bridge/custodian wrapper depeg or pause risk.' : isR ? 'Off-chain issuer custody, T+N settlement lag, and KYC gating.' : `Smart-contract bug, queue delay, and ${chg} TVL variability.`,
    unknowns: 'Points formula, Sybil filters, vesting cliffs, and whether a native token launch occurs.',
    steps: mk([
      ['PREP', prepAct, 'Read-only check', 15, 'Contract & queue clear'],
      ['FUND', `Bridge >=$${minV} ${asset} + gas onto ${ch}${alts}`, asset, 10, 'Drag <5% of capital'],
      ['DEPLOY', depAct, asset, 15, 'Receipt / position active'],
      ['EXIT', `Unwind ${p.name} receipt back to base asset on ${ch} if triggered or after lockup`, asset, 15, 'Base asset settled'],
    ]),
  };
}

export function buildAllSpecs(snapshot: any, watchlistSpecs: Record<string, any>) {
  const out: Record<string, any> = {};
  for (const p of snapshot.protocols || []) {
    const wl = watchlistSpecs[p.slug];
    const rt = routeChain(p.chains, wl?.preferred_chain);
    const sp = wl || classifyNonWatchlist(p, rt);
    const plan_source = wl
      ? (/Single-sided deposit into curated lending\/vault tranches managed by/.test(wl.mechanism) ? 'WL Curator Playbook' : 'WL Verified Research')
      : 'Category Playbook';
    const br = +(sp.bridge_exit_usd ?? rt.defBridge), gas = fx(sp.tx_count * rt.txGas), tot = fx(gas + br);
    const minV = Math.ceil(Math.max(sp.min_viable_usd || 100, Math.ceil(tot / Math.max(0.005, 0.05 - sp.slippage_bps * 2e-4))) / 25) * 25;
    const t30 = p.tvl_usd * 0.7, tLab = t30 >= 1e9 ? `$${(t30 / 1e9).toFixed(2)}B` : `$${(t30 / 1e6).toFixed(1)}M`;
    const wks = Math.max(4, Math.round((sp.lockup_days || 30) / 7));
    const XR = /EXIT|UNBOND|REDEEM|CLOSE|UNSTAKE/i, OR = /FUND|BRIDGE|DEPOSIT|DEPLOY|STAKE|TRADE|SUPPLY|UNDERWRITE|SWAP|WRAP|ALLOCATE|MINT|SUBSCRIBE|ACQUIRE|OPEN/i;
    const core = sp.steps.filter((s: any) => !XR.test(s.label) && !/MONITOR/i.test(s.label));
    const ex = sp.steps.find((s: any) => XR.test(s.label)) || { label: 'EXIT', action: `Unwind to base on ${rt.chain}`, asset: sp.assets, time_min: 15, verify: 'Settled' };
    const full = [...core.map((s: any) => ({ ...s, time_min: Math.max(10, s.time_min) })), { label: 'CADENCE', action: `${wks} weekly APY & rules checks (${wks}x10m)`, asset: 'Check', time_min: wks * 10, verify: 'No lock change' }, { label: 'WATCH', action: `Exit if TVL <${tLab} (-30%) or queue freezes`, asset: 'Trigger', time_min: 15, verify: `TVL>=${tLab}` }, { ...ex, time_min: Math.max(15, ex.time_min) }, { label: 'RECORD', action: 'Export tx hashes, gas & USD log', asset: 'Log', time_min: 15, verify: 'Saved' }];
    let rem = gas;
    const steps = full.map((st, i) => { const g = (XR.test(st.label) || OR.test(st.label)) ? fx(rem / Math.max(1, full.length - i)) : 0; rem = fx(rem - g); return { label: st.label, action: st.action, asset: st.asset, chain: rt.chain, cost_usd: fx(g + (i === full.length - 2 ? br : 0)), time_min: st.time_min, verify: st.verify }; });
    const fI = Math.max(0, steps.findIndex((s) => s.label === ex.label));
    steps[fI]!.cost_usd = fx(steps[fI]!.cost_usd + fx(tot - steps.reduce((s, st) => s + st.cost_usd, 0)));
    const hrs = fx(Math.max(1.5, steps.reduce((s, st) => s + st.time_min, 0) / 60));
    out[p.slug] = {
      ...sp,
      preferred_chain: rt.chain,
      precomputed_farm: {
        plan_source,
        routed_chain: rt.chain, gas_tier: rt.tier, min_viable_usd: minV, gas_4w_usd: gas, bridge_exit_usd: br,
        slippage_bps: sp.slippage_bps, lockup_days: sp.lockup_days, hours: hrs, yield_bearing: !!sp.yield_bearing_collateral,
        assets: sp.assets, mechanism: sp.mechanism, tvl_trigger_usd: Math.round(t30), tvl_trigger_label: tLab,
        non_farm_flag: sp.non_farm_flag || null, kyc_or_geo: sp.kyc_or_geo, exit_mechanics: `${sp.exit_mechanics} Trigger: <${tLab} (-30%).`,
        key_risks: sp.key_risks, unknowns: sp.unknowns, steps,
        farmSteps: steps.map((st) => `[${st.label}] ${st.action} (${st.asset} on ${st.chain}; $${st.cost_usd.toFixed(2)}, ${st.time_min}m) - ${st.verify}`.slice(0, 590)),
      },
    };
  }
  return out;
}

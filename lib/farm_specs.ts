// Offline Farm Spec & Category-Assumption Builder for all 198 pre-token protocols (Node 22)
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
      mechanism: `${p.name} — snapshot facts: ${c} on ${ch}${alts} (${tvlStr} TVL, ${chg}). Mechanics assumed from category model (verify live UI).`,
      assets: 'Assumed USDC.e / USDC', min_viable_usd: 150, lockup_days: 30, tx_count: 5,
      bridge_exit_usd: r.defBridge, slippage_bps: 30, yield_bearing_collateral: false,
      non_farm_flag: 'GEO-BLOCK / NO AMM LP', kyc_or_geo: 'Check geo-fenced jurisdictions in live UI',
      exit_mechanics: `Hypothetical unwind: cancel unfilled quotes and redeem settled $1 outcome shares on ${ch}.`,
      key_risks: 'Oracle/resolver dispute risk, binary resolution tail loss, and geo restrictions (unverified in snapshot).',
      unknowns: 'Snapshot omits live deposit assets, fee schedule, airdrop eligibility, and points weights.',
      steps: mk([
        ['CHECK', `Verify live ${p.name} docs on ${ch}: jurisdiction rules, resolver & ${c} markets (${tvlStr} TVL)`, 'Verify before funding', 15, 'Live UI verified'],
        ['FUND', `Stage >=$150 assumed USDC.e + gas on ${ch}${alts} (Hypothetical; verify live asset)`, 'Assumed USDC.e', 15, 'Asset & gas verified'],
        ['TRADE', `Hypothetical passive YES/NO quotes on ${p.name} (${ch}) if live rules check out${flowWarn}`, 'Assumed USDC.e', 45, 'Orders resting'],
        ['EXIT', `Hypothetical unwind: cancel quotes and redeem settled shares on ${ch} before stop (<${t70})`, 'Assumed USDC', 15, 'Base settled'],
      ]),
    };
  }
  if (c === 'Uncollateralized Lending') {
    return {
      mechanism: `${p.name} — snapshot facts: ${c} on ${ch}${alts} (${tvlStr} TVL, ${chg}). Mechanics assumed from category model (verify live UI).`,
      assets: 'Assumed USDC credit LP', min_viable_usd: eth ? 1000 : 250, lockup_days: 45, tx_count: 4,
      bridge_exit_usd: r.defBridge, slippage_bps: 5, yield_bearing_collateral: false,
      non_farm_flag: 'CREDIT DEFAULT RISK', kyc_or_geo: 'Borrower/lender KYC may apply',
      exit_mechanics: `Hypothetical unwind: request redemption from idle pool liquidity on ${ch} (confirm lockup queue).`,
      key_risks: 'Uncollateralized borrower default, exit queue lockups, and KYC gating (unverified in snapshot).',
      unknowns: 'Snapshot omits live tranche assets, borrower aging, lockup terms, and token incentives.',
      steps: mk([
        ['AUDIT', `Verify live ${p.name} docs on ${ch}: borrower pool, utilization & exit queue (${tvlStr} TVL)`, 'Verify before funding', 20, 'Live UI verified'],
        ['FUND', `Stage assumed USDC + gas buffer on ${ch}${alts} (Hypothetical; verify live asset)`, 'Assumed USDC', 10, 'Asset & gas verified'],
        ['SUPPLY', `Hypothetical credit pool deposit on ${p.name} (${ch}) if KYC & terms check out${flowWarn}`, 'Assumed Credit LP', 15, 'Position verified'],
        ['EXIT', `Hypothetical unwind via pool queue to base asset on ${ch} (<${t70} stop); confirm delay first`, 'Assumed USDC', 15, 'Queue cleared'],
      ]),
    };
  }
  const isC = /Curators|Allocator|Liquidity Manager|Yield|Farm/i.test(c), isB = /Basis/i.test(c);
  const isR = /RWA|CeDeFi/i.test(c), isD = /Deriv|Options/i.test(c), isX = /Dexs/i.test(c);
  const isL = /Lending|CDP/i.test(c), isBr = /Bridge/i.test(c), isWr = /Wrapper|Anchor BTC|Decentralized BTC|Stablecoin/i.test(c), isCh = /^Chain$/i.test(c);
  const minV = eth ? 1000 : isR || isD || isWr ? 250 : 100;
  const rawAsset = isWr ? 'Wrapped BTC / Stable' : isX ? 'USDC / Major LP' : isD ? 'USDC margin / Vault LP' : isL ? 'USDC / Blue-chip collat' : isR ? 'USDC / T-Bill RWA' : 'USDC / ETH';
  const asset = `Assumed ${rawAsset}`;
  const nf = isBr ? 'CROSS-CHAIN BRIDGE' : isWr ? 'WRAPPER / RESERVE' : isCh ? 'CHAIN INFRA CATEGORY' : /CeDeFi/i.test(c) ? 'CEDEFI CUSTODY RISK' : isR ? 'CHECK RWA KYC' : /Payments|Indexes|Staking Pool|Restaking|Dual-Token|Card|OTC/i.test(c) ? 'VERIFY TOKEN PLANS' : null;
  const tplDesc = isC ? 'curated vault/allocator' : isB ? 'delta-neutral basis vault' : isR ? 'tokenized RWA/CeDeFi vault' : isD ? 'perp/options vault' : isL ? 'lending/CDP market' : isX ? 'AMM/CLOB pool' : 'protocol vault';
  const mech = `${p.name} — snapshot facts: ${c} on ${ch}${alts} (${tvlStr} TVL, ${chg}). Assumed ${tplDesc} template (deposit asset, contract route & lockup unverified in snapshot).`;
  const prepAct = `Verify live ${p.name} docs on ${ch}: confirm actual contract, deposit asset, queue & ${c} rules (${tvlStr} TVL)`;
  const depAct = `Hypothetical >=$${minV} ${tplDesc} allocation on ${p.name} (${ch}) if live UI terms check out${flowWarn}`;
  return {
    mechanism: mech,
    assets: asset, min_viable_usd: minV, lockup_days: isB || isR ? 45 : 30, tx_count: isD ? 6 : 4,
    bridge_exit_usd: r.defBridge, slippage_bps: isD || isX ? 20 : 10,
    yield_bearing_collateral: isB || isR || /Yield|Curators|Allocator|Lending/i.test(c),
    non_farm_flag: nf,
    kyc_or_geo: isR ? 'Primary RWA mint may require KYC/accreditation; verify UI gate first' : 'Verify live UI geo/sanctions and contract terms before deposit',
    exit_mechanics: isR ? `Hypothetical unwind: T+1..T+7 RWA redemption or secondary swap on ${ch} (confirm UI queue)` : `Hypothetical unwind: withdraw LP/vault receipt to base asset on ${ch} (confirm UI queue)`,
    key_risks: isD ? 'Assumed Perp/Options risks: counterparty PnL, negative funding bleed, OI skew.' : isL ? 'Assumed Lending risks: borrow utilization lockup, oracle lag, collateral depeg.' : isBr || isWr ? 'Assumed Bridge/Wrapper risks: depeg, multisig or custodian pause risk.' : isR ? 'Assumed RWA risks: issuer custody, T+N settlement lag, KYC gating.' : `Assumed ${c} risks: contract bug, exit delay, ${chg} TVL variability (unverified in snapshot).`,
    unknowns: 'Snapshot omits live deposit assets, contract addresses, lockup, fee/slippage, points rules, and token issuance.',
    steps: mk([
      ['PREP', prepAct, 'Verify before funding', 15, 'Live UI & queue verified'],
      ['FUND', `Stage >=$${minV} ${rawAsset} + gas on ${ch}${alts} (Hypothetical; verify live asset)`, asset, 10, 'Asset & <5% drag verified'],
      ['DEPLOY', depAct, asset, 15, 'Receipt / terms verified'],
      ['EXIT', `Hypothetical unwind to base asset on ${ch} at <${t70} stop or horizon end; confirm queue first`, asset, 15, 'Base asset settled'],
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
      : 'Category Est. (Hypothetical)';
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
        non_farm_flag: sp.non_farm_flag || null, kyc_or_geo: sp.kyc_or_geo, exit_mechanics: `${sp.exit_mechanics} (Stop: <${tLab}, -30%).`,
        key_risks: sp.key_risks, unknowns: sp.unknowns, steps,
        farmSteps: steps.map((st) => `[${st.label}] ${st.action} (${st.asset} on ${st.chain}; $${st.cost_usd.toFixed(2)}, ${st.time_min}m) - ${st.verify}`.slice(0, 590)),
      },
    };
  }
  return out;
}

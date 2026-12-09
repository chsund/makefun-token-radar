import type { Protocol } from './model.ts';

type Playbook = {
  activity: string;
  time: string;
  cost: string;
  actions: [string, string, string, string];
};

const lending: Playbook = {
  activity: 'Supply & withdraw',
  time: '15–25 min setup · weekly rate check',
  cost: 'Test principal + approval, supply and exit fees',
  actions: [
    'Open the documented lending market. Compare supply APR, utilization and remaining withdrawal liquidity for assets you already hold.',
    'Supply the smallest practical amount of a supported asset. Verify the receipt balance and quote a same-asset withdrawal before adding funds.',
    'If published rules count borrowing, quote one small borrow and its repayment cost. Allow for liquidation and rate changes before adding debt.',
    'Repay any debt before withdrawing collateral, and save the supply and exit receipts together with the market identifier.',
  ],
};
const allocator: Playbook = {
  activity: 'Vault deposit & redemption',
  time: '15–25 min setup · allow for withdrawal queue',
  cost: 'Test deposit + gas, strategy fees and any exit charge',
  actions: [
    'Find a vault that accepts an asset you hold. Compare the management and performance fees with the underlying strategy and its liquidity.',
    'Read the deposit cap, share pricing and withdrawal window. If terms permit, deposit the smallest practical amount into one vault.',
    'Record shares received and check the preview for a redemption. Review strategy changes and pending exits before committing more capital.',
    'Redeem a small share balance when permitted and reconcile assets received against the quote. Save the vault address and receipt.',
  ],
};
const curator: Playbook = {
  activity: 'Curated lending vault',
  time: '15–25 min setup · weekly allocation check',
  cost: 'Test deposit + approval, vault fees and exit gas',
  actions: [
    'Locate a live vault that lists this curator. Verify the vault and deposit asset in the host lending app and inspect the borrower collateral mix.',
    'Compare the vault cap, largest market exposure and immediately withdrawable assets. Start with one small deposit if the terms fit your exit window.',
    'Check whether published incentives belong to the curator, the host market or neither. Track the vault share balance and any changes in allocations.',
    'Preview and test a partial redemption while liquidity is available. Save the market address and deposit and withdrawal receipts for your records.',
  ],
};
const dex: Playbook = {
  activity: 'Swap & provide liquidity',
  time: '20–30 min setup · check range weekly',
  cost: 'Trade size + gas, swap fee and LP exposure',
  actions: [
    'Find a liquid pool for a pair you already hold and check the token addresses. Compare a small swap quote with the minimum received.',
    'If terms support swaps, make one genuine swap and save the receipt. For LP activity, preview a modest position and its exposure if prices diverge.',
    'Choose a broad range if the pool uses concentrated liquidity. Only stake the LP receipt in a gauge if the official app lists one and switch costs fit your budget.',
    'Check in-range status and accrued fees before rebalancing. Test a partial withdrawal and compare the net result with holding the two assets.',
  ],
};
const cdp: Playbook = {
  activity: 'Collateral & stablecoin mint',
  time: '20–30 min setup · monitor collateral while open',
  cost: 'Collateral + mint, interest and close fees',
  actions: [
    'Compare accepted collateral, oracle pricing, debt minimums and the liquidation ratio in the official mint market.',
    'Preview a small mint and keep a substantial buffer above the liquidation ratio. Skip the mint if the debt minimum exceeds your test budget.',
    'Set a collateral alert and reserve enough of the repayment asset plus fees to close the full debt under stressed prices.',
    'Test repayment and collateral withdrawal. Save the mint and repay receipts and reconcile the amount paid with the opening quote.',
  ],
};
const basis: Playbook = {
  activity: 'Hedged vault',
  time: '15–25 min setup · review funding weekly',
  cost: 'Test deposit + gas, trading fees and redemption spread',
  actions: [
    'Read how the strategy hedges spot exposure, where it holds margin and what happens if funding flips or the hedge venue halts withdrawals.',
    'Check whether deposits mint shares or a redeemable asset. If open to you, start at the smallest practical deposit and record the exchange rate.',
    'Track changes to funding, share value and exit liquidity. Check the deposit program terms for eligible chains and assets before holding for rewards.',
    'Preview and test a small redemption at the first available window. Record both the wait and the realized spread.',
  ],
};
const staking: Playbook = {
  activity: 'Delegate & test withdrawal',
  time: '15–25 min setup · review unbonding period',
  cost: 'Minimum stake + network fees and possible slashing',
  actions: [
    'Check validator eligibility, minimum stake, commission and unbonding time in the official interface before connecting funds.',
    'Stake the smallest practical amount or delegate to one eligible validator. Verify the active stake or receipt balance after finality.',
    'Record when rewards begin and whether receipt transfers or unstaking affect any published incentives.',
    'Submit a small unstake if the minimum allows it and record when the position can actually be withdrawn.',
  ],
};

const playbooks: Record<string, Playbook> = {
  Lending: lending,
  'Uncollateralized Lending': {
    activity: 'Credit market deposit',
    time: '20–30 min review · verify loan term',
    cost: 'Test principal + gas, credit loss and possible lockup',
    actions: [
      'Find the official market and check if it serves lenders, approved borrowers or both. Review any identity and jurisdiction conditions first.',
      'For funding, inspect borrower concentration, arrears, default handling and the term of the smallest open pool.',
      'If eligible, preview the minimum lender deposit and settlement timeline. Commit only if you can bear loss of the entire test principal.',
      'Track repayments and the earliest exit date. Save the funding receipt and test a withdrawal when the terms permit it.',
    ],
  },
  'Risk Curators': curator,
  'Onchain Capital Allocator': allocator,
  Yield: allocator,
  'Yield Aggregator': allocator,
  'Basis Trading': basis,
  CeDeFi: basis,
  Dexs: dex,
  CDP: cdp,
  'CDP Manager': cdp,
  'Dual-Token Stablecoin': cdp,
  'Stablecoin Wrapper': allocator,
  'Staking Pool': staking,
  Restaking: {
    ...staking,
    activity: 'Restake & review operators',
    actions: [
      'Inspect eligible restaking collateral and the operator and service assignments. Read slashing and withdrawal rules for both staking layers.',
      'Check deposit caps and how the receipt redeems. Start with the minimum supported amount only if the exit period fits your plan.',
      'Track the receipt balance and operator changes. Record points only where the official dashboard documents attribution for your position.',
      'Preview a small unwind and note both the restaking queue and any underlying unbonding delay before increasing exposure.',
    ],
  },
  RWA: {
    activity: 'Eligibility & subscription',
    time: '20–30 min review · allow for verification and settlement',
    cost: 'Product minimum + quoted subscription and redemption fees',
    actions: [
      'Review the product documents for investor eligibility, issuer, custody and redemption dates. Stop if the offering is restricted to other investors.',
      'Check the subscription minimum, accepted asset and any identity verification through the issuer interface. Compare the quoted NAV with fees.',
      'If eligible, test the smallest subscription you can hold through its redemption window. Record the share receipt and issuer confirmation.',
      'Preview redemption terms and track settlement. Check separately whether the issuer documents any reward program for that share class.',
    ],
  },
  'Liquidity Manager': {
    activity: 'Managed LP vault',
    time: '20–30 min setup · review rebalances weekly',
    cost: 'Pool assets + gas, strategy fees and LP exposure',
    actions: [
      'Identify a managed vault and its underlying DEX pair. Compare the rebalancing rule and performance fee with the pool’s realized fees.',
      'Preview a small deposit using accepted pool assets and check price impact and minimum shares. Note whether the position needs a separate gauge.',
      'Track share value through a rebalance and compare with a passive holding of the same two assets.',
      'Test withdrawing a small position, checking the returned asset mix, fees and whether separate gauge unstaking is required.',
    ],
  },
  Derivatives: {
    activity: 'Market activity review',
    time: '15–25 min review · monitor any open position',
    cost: 'Margin + trading, funding and withdrawal fees',
    actions: [
      'Check market availability and regional eligibility, then compare maker and taker fees, spread, funding and liquidation terms.',
      'Preview the minimum order size and its close cost. If an official program counts trading and you already need the exposure, use the smallest position that fits.',
      'Use isolated margin if supported and know the close workflow before opening exposure. Record fills and any program attribution displayed.',
      'Close the test position and withdraw unused margin. Compare net trading costs with the original estimate.',
    ],
  },
  'Leveraged Farming': {
    activity: 'Position & unwind review',
    time: '20–30 min review · monitor any open leverage',
    cost: 'Collateral + borrow interest, slippage and exit gas',
    actions: [
      'Check the strategy’s lending leg, accepted collateral, minimum size and unwind route. Quote both the entry and close.',
      'Use a supply-only position if available. If testing leverage, check debt in asset units and the liquidation price before committing the minimum.',
      'Track net yield after borrow interest and fees. Recheck borrowing costs and exit liquidity before extending the position.',
      'Close debt before withdrawing collateral and save receipts for both sides of the unwind.',
    ],
  },
  'Collateral Markets': {
    activity: 'Collateral & operator review',
    time: '20–30 min review · verify exit delay',
    cost: 'Test collateral + gas, possible slashing',
    actions: [
      'Identify a vault and its accepted collateral. Read the operator and network exposure, veto rules and who can slash deposits.',
      'Check vault caps and withdrawal epochs. If acceptable, deposit a small amount into a single vault and verify the receipt.',
      'Review the operator assignments and incentive terms for that vault. Keep the deposit transaction and check exposure again before adding funds.',
      'Test requesting a partial exit and check when it becomes claimable. Compare the received amount with the share preview.',
    ],
  },
  Chain: {
    activity: 'Network activity',
    time: '15–25 min setup · allow for transfer finality',
    cost: 'Native gas + any funding and transfer fees',
    actions: [
      'Determine whether the recorded chain hosts the protocol or represents its deposit route. Verify the chain ID and official wallet instructions.',
      'Check official apps and published program rules for supported activities. Fund only the smallest needed amount after checking the reverse route.',
      'Try one genuine supported action, such as a transfer or a deposit with a documented exit, and record its transaction and finality.',
      'Check the program dashboard for attribution if it exists. Keep gas for a return transfer and verify the withdrawal path with a small balance.',
    ],
  },
  Farm: {
    activity: 'Incentive pool',
    time: '15–25 min setup · check end and unlock dates',
    cost: 'Deposit asset + gas and potential lockup',
    actions: [
      'Check whether the official campaign is open and whether it requires a receipt token, a particular pool, or registration.',
      'Verify the reward asset, campaign end and withdrawal rules. Deposit the smallest supported amount only if the activity meets the published terms.',
      'Save the stake receipt and check the campaign’s own balance or accrual display. Review eligibility before rolling assets into another pool.',
      'Unstake a small position once permitted, then compare any earned rewards with the round-trip fees.',
    ],
  },
  'Prediction Market': {
    activity: 'Market rules & settlement',
    time: '15–25 min review · settlement varies by market',
    cost: 'Optional stake + spread and fees, full stake at risk',
    actions: [
      'Check regional access and use the official market page to read the resolution source, close time and dispute procedure.',
      'Review withdrawal routes for settlement collateral. Compare order-book depth and the implied odds of a market you can evaluate independently.',
      'If you already intend to trade and the local rules allow it, preview the minimum order and avoid activity solely to inflate volume.',
      'Save the fill and track settlement or exit. Compare the received proceeds with fees and the initial quote.',
    ],
  },
  'Interest Rate Derivatives': {
    activity: 'Rate market & margin review',
    time: '20–30 min review · monitor margin through maturity',
    cost: 'Margin + execution fees and adverse rate exposure',
    actions: [
      'Identify the underlying funding or yield index, contract maturity, and which leg pays fixed versus floating.',
      'Quote the smallest position and estimate losses if the floating rate moves sharply. Read settlement and margin requirements before committing capital.',
      'If the market fits an existing hedge, execute only the smallest practical position and record the entry rate and available margin.',
      'Price an early close, then reconcile settlement against the realized underlying rate and fees.',
    ],
  },
  'OTC Marketplace': {
    activity: 'Quote & settlement review',
    time: '15–25 min review · settlement varies by quote',
    cost: 'Optional ticket size + spread and settlement fees',
    actions: [
      'Verify the matching venue, supported assets and identity conditions before requesting an RFQ or linking a wallet.',
      'Compare the minimum ticket, quote expiry and settlement counterparty with an available onchain route.',
      'Only accept a small quote if it serves a genuine trade and if the settlement asset and destination match your request.',
      'Record the fill and settlement receipt, then reconcile the actual spread and any withdrawal fees against the quote.',
    ],
  },
  'Crypto Card Issuer': {
    activity: 'Account & fee review',
    time: '15–25 min review · allow for verification',
    cost: 'Optional purchase + account, FX or top-up fees',
    actions: [
      'Check country availability, account verification and custody terms in the issuer’s official interface.',
      'Review minimum top-up, card fees, FX markup and the process for withdrawing an unused balance.',
      'If eligible and you already need a card payment, test the smallest top-up and a genuine purchase, saving the payment receipt.',
      'Reconcile fees on the statement and check whether published rewards explicitly cover the purchase category.',
    ],
  },
  Indexes: {
    activity: 'Index mint & redemption',
    time: '15–25 min setup · review composition changes',
    cost: 'Test mint or trade + gas, spread and management fees',
    actions: [
      'Inspect index constituents, concentration and rebalancing rules. Check whether the issuer supports minting or only secondary trading.',
      'Compare the secondary-market premium against underlying NAV and any mint minimum before choosing a route.',
      'Take the smallest practical position if fees fit. Keep the receipt and record the share price against underlying NAV.',
      'Preview a redemption or secondary exit and reconcile the spread and fees before increasing exposure.',
    ],
  },
  Insurance: {
    activity: 'Coverage & liquidity review',
    time: '20–30 min review · verify withdrawal delay',
    cost: 'Optional premium or test deposit + gas',
    actions: [
      'Determine whether the product sells cover, accepts risk-bearing liquidity, or both. Read the covered events and exclusions.',
      'For supplying capital, inspect claim settlement, reserve coverage and any lockup. For buying cover, compare the minimum premium against the actual protection needed.',
      'If the product is open and suits your needs, take the smallest eligible position and record the certificate or share balance.',
      'Review the withdrawal or claims workflow and retain the terms and receipt before the position is renewed or increased.',
    ],
  },
};

const overrides: Record<string, Playbook> = {
  'steakhouse-financial': {
    ...curator,
    activity: 'Steakhouse vault shares',
    actions: [
      'Start with Steakhouse’s Base or Ethereum catalog. In the host app, match the curator and share contract, then compare the stablecoin vault’s available liquidity and collateral exposure.',
      'Preview a small deposit from the asset you already hold. Check estimated share output, the approval amount, and whether exiting requires waiting for borrowers to repay.',
      'After depositing, verify shares and record the vault address. Check whether any published points are assigned to the vault, the underlying market or a separate adapter.',
      'Withdraw a fraction of the position while immediate liquidity is available. Reconcile the assets returned and the gas spent before deciding whether to leave the rest deployed.',
    ],
  },
  gauntlet: {
    ...curator,
    activity: 'Gauntlet-curated vault exposure',
    actions: [
      'Compare Gauntlet-curated markets on Base and Ethereum using the same deposit asset. Check whether each strategy concentrates exposure in a single collateral or vault.',
      'Select one vault with enough immediate liquidity to unwind your test. Preview deposit and withdraw quotes before approving a small spend.',
      'Track allocation changes and check if incentives are paid by the host market. Verify that incentives accrue to vault depositors under the current terms.',
      'Run a small redemption and save the resulting receipt. Recheck cap and liquidity before adding capital or moving between chains.',
    ],
  },
  'bittensor-dtao': {
    activity: 'Subnet staking',
    time: '20–30 min setup · review subnet exposure weekly',
    cost: 'Test TAO + transaction fees and alpha price exposure',
    actions: [
      'Review subnet liquidity and validator take in the official staking tools. Compare the TAO-to-alpha quote and expected slippage.',
      'Choose a subnet and validator only after pricing the reverse trade. Keep some TAO available for transaction fees.',
      'Stake a small test amount and confirm the alpha balance for that subnet. Track changes in both alpha units and their TAO value.',
      'Quote and test a small unstake. Treat subnet staking returns and any wider program as separate items in your records.',
    ],
  },
  'lightning-network': {
    activity: 'Payment route test',
    time: '10–25 min setup · channel opening may take longer',
    cost: 'Small payment + routing or channel fees',
    actions: [
      'Choose a Lightning wallet and compare custody, receive limits and channel-opening fees. Check inbound capacity before funding a self-custodial wallet.',
      'Pay a small invoice for a real purchase or transfer, checking the amount and maximum routing fee first.',
      'Save the payment proof and check receiving liquidity with a small invoice if needed.',
      'If operating a channel, track peer uptime and the cost of an onchain close. Use the payment rail only when those costs serve your use case.',
    ],
  },
  'mezo-earn': playbooks.Farm,
  usdd: {
    ...cdp,
    activity: 'Stablecoin route review',
    actions: [
      'Identify the documented USDD mint, savings or liquidity routes for the deployment. Verify the stablecoin contract and check peg and exit liquidity.',
      'If using a collateralized mint, quote the debt minimum and liquidation buffer first. For a savings route, read withdrawal terms and preview a small deposit.',
      'Record the exact route and the receipt. Check whether any published incentives require holding a share token or depositing it separately.',
      'Test repayment or redemption and reconcile the amount received, including any change in the stablecoin’s market price.',
    ],
  },
};

export function farmPlan(p: Protocol) {
  const book = overrides[p.slug] ?? playbooks[p.category ?? ''] ?? allocator;
  const chains = [...new Set(p.chains)];
  const location = chains.length
    ? `${chains.slice(0, 3).join(' / ')}${chains.length > 3 ? ` (+${chains.length - 3} in the snapshot)` : ''}`
    : 'a network listed in the official docs';
  const change = p.change_7d;
  const marketCheck = change !== null && change <= -10
    ? ' TVL fell at least 10% over the snapshot week. Recheck current exit liquidity before testing.'
    : change !== null && change >= 10
      ? ' TVL rose at least 10% over the snapshot week. Check whether deposits are still open and if temporary rewards drove the move.'
      : '';
  return {
    activity: book.activity,
    cost: book.cost,
    time: book.time,
    steps: [
      `Find ${p.name} through its official docs. Verify the deployment for ${location} and look up eligibility, campaign dates and permitted actions before funding.${marketCheck}`,
      ...book.actions,
    ],
  };
}

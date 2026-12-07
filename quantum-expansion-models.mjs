// Derived from the pinned twelve-family V2 launch registry.
export const expansionModels=Object.freeze([
  {
    "id": "qtrader-cooldown-pq-governance",
    "template": "cooldown-pq",
    "name": "Trader Cooldown",
    "summary": "Set a per-wallet delay between pool swaps, with delayed dual-key policy changes.",
    "category": "Pool policy",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Dual-key future policy changes inside the immutable launch envelope",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Swaps use this pool’s authenticated router. Cashback, referrals and one-click sponsorship do not apply. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=cooldown-pq",
      "label": "Configure and launch"
    }
  },
  {
    "id": "qeligibility-root-pq-governance",
    "template": "eligibility-pq",
    "name": "Membership Eligibility",
    "summary": "Limit swaps to wallets proven against the configured membership root.",
    "category": "Pool policy",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Dual-key future policy changes inside the immutable launch envelope",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Swaps use this pool’s authenticated router. Cashback, referrals and one-click sponsorship do not apply. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=eligibility-pq",
      "label": "Configure and launch"
    }
  },
  {
    "id": "qliquidity-floor-pq-release",
    "template": "liquidity-floor-pq",
    "name": "Expiring Liquidity Floor",
    "summary": "Require an active liquidity floor until a fixed, visible terminal exit time.",
    "category": "Pool policy",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Dual-key future policy changes inside the immutable launch envelope",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=liquidity-floor-pq",
      "label": "Configure and launch"
    }
  },
  {
    "id": "qoracle-deviation-pq-governance",
    "template": "oracle-guard-pq",
    "name": "Oracle Deviation Guard",
    "summary": "Keep pool swaps within a configured deviation from a verified observation source.",
    "category": "Pool policy",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Dual-key future policy changes inside the immutable launch envelope",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=oracle-guard-pq",
      "label": "Configure and launch"
    }
  },
  {
    "id": "qtrade-size-pq-limits",
    "template": "trade-size-pq",
    "name": "Trade Size Bounds",
    "summary": "Bound each trading direction by raw-token swap limits.",
    "category": "Pool policy",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Dual-key future policy changes inside the immutable launch envelope",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=trade-size-pq",
      "label": "Configure and launch"
    }
  },
  {
    "id": "qtrading-calendar-pq-governance",
    "template": "trading-calendar-pq",
    "name": "Trading Calendar",
    "summary": "Open pool swaps only inside the configured trading window.",
    "category": "Pool policy",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Dual-key future policy changes inside the immutable launch envelope",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=trading-calendar-pq",
      "label": "Configure and launch"
    }
  },
  {
    "id": "pq-matched-donations",
    "template": "pq-matched-donations",
    "name": "Quantum matched donations",
    "summary": "Fund time-bounded matching epochs with exact token budgets and fixed unused-fund returns.",
    "category": "Funding and rewards",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=pq-matched-donations",
      "label": "Configure and launch"
    }
  },
  {
    "id": "pq-lp-reward-epochs",
    "template": "pq-lp-reward-epochs",
    "name": "Quantum LP reward epochs",
    "summary": "Fund and distribute pool-liquidity rewards, preserving earned claims and unused-fund returns.",
    "category": "Funding and rewards",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=pq-lp-reward-epochs",
      "label": "Configure and launch"
    }
  },
  {
    "id": "pq-swap-rebate-epochs",
    "template": "pq-swap-rebate-epochs",
    "name": "Quantum swap rebate epochs",
    "summary": "Fund executed-swap rebates through the pool’s authenticated router.",
    "category": "Funding and rewards",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Swaps use this pool’s authenticated router. Cashback, referrals and one-click sponsorship do not apply. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=pq-swap-rebate-epochs",
      "label": "Configure and launch"
    }
  },
  {
    "id": "pq-milestone-vesting",
    "template": "pq-milestone-vesting",
    "name": "Quantum milestone vesting",
    "summary": "Gift a grant that releases only to its fixed beneficiary after its pool milestone vests.",
    "category": "Funding and rewards",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Releasing a funded grant only after immutable pool-liquidity/time conditions have vested it, always to the fixed beneficiary",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Grant or inventory funding is a gift to the contract’s fixed payout rules. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=pq-milestone-vesting",
      "label": "Configure and launch"
    }
  },
  {
    "id": "pq-batch-auction",
    "template": "pq-batch-auction",
    "name": "Quantum batch auction controls",
    "summary": "Run a fixed-price-grid sealed-bid auction with encrypted local bid receipts and permissionless settlement.",
    "category": "Funding and rewards",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Rescheduling or cancelling an auction before commitments open; immutable prices/destinations and permissionless bid settlement/refunds",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Grant or inventory funding is a gift to the contract’s fixed payout rules. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=pq-batch-auction",
      "label": "Configure and launch"
    }
  },
  {
    "id": "pq-revenue-roster",
    "template": "pq-revenue-roster",
    "name": "Quantum revenue roster",
    "summary": "Share executed-swap revenue with a weighted roster while preserving each recipient’s earned claims.",
    "category": "Funding and rewards",
    "profile": "SLH-DSA-SHA2-128s",
    "availability": "Launch builder",
    "protectedAction": "Scheduling/cancelling a future revenue recipient/weight roster; previously accrued recipient claims cannot be changed",
    "scope": "Wallet and SLH authorization protect the named policy or funding action. Rotation and one-key recovery use a90-day delay. Ordinary token transfers and public swaps retain their existing authorization. Review the immutable limits, payout addresses and network fees before deploying.",
    "steps": [
      "Choose the chain, ordered currencies and the complete policy settings.",
      "Create or restore a separate quantum key and verify its encrypted backup.",
      "Review each deployment transaction, verify the deployed contracts, then open management and any funding or claims actions."
    ],
    "builder": {
      "href": "/quantum-launch?template=pq-revenue-roster",
      "label": "Configure and launch"
    }
  }
].map(x=>Object.freeze(x)));

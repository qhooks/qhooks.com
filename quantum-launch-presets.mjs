export const PRESETS={
  "creator": {
    "name": "Creator Revenue",
    "summary": "Collect creator fees in a claim vault. Withdraw with your wallet and SLH key.",
    "action": "Withdraw supported creator-fee claims with your wallet and SLH key.",
    "fields": [
      {
        "name": "projectName",
        "label": "Project name",
        "value": "Creator Revenue",
        "help": "A short name for this deployment",
        "integer": false,
        "address": false
      },
      {
        "name": "owner",
        "label": "Owner wallet",
        "value": "",
        "help": "Must match the owner approving deployment",
        "integer": false,
        "address": true
      },
      {
        "name": "currency0",
        "label": "Token 0 address (lower)",
        "value": "",
        "help": "Two ERC20 tokens are required for creator claims",
        "integer": false,
        "address": true
      },
      {
        "name": "currency1",
        "label": "Token 1 address (higher)",
        "value": "",
        "help": "Address must be greater than token0",
        "integer": false,
        "address": true
      },
      {
        "name": "feeBps",
        "label": "Creator fee (basis points)",
        "value": "100",
        "help": "100 = 1%; separate from the pool LP fee",
        "integer": true,
        "address": false
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee (pips)",
        "value": "3000",
        "help": "3000 = 0.30%; 1000000 = 100%",
        "integer": true,
        "address": false
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "value": "60",
        "help": "Positive integer, up to 32767",
        "integer": true,
        "address": false
      }
    ],
    "legacy": "/hook-integration?id=qcreator-fee-pq-vault"
  },
  "split": {
    "name": "Revenue Split",
    "summary": "Split creator fees between two independent claim vaults. Each beneficiary controls their own withdrawals.",
    "action": "Each beneficiary withdraws supported fee claims using their own wallet and SLH key.",
    "fields": [
      {
        "name": "projectName",
        "label": "Project name",
        "value": "Revenue Split",
        "help": "A short name for this deployment",
        "integer": false,
        "address": false
      },
      {
        "name": "owner",
        "label": "Owner wallet",
        "value": "",
        "help": "Must match the owner approving deployment",
        "integer": false,
        "address": true
      },
      {
        "name": "ownerB",
        "label": "Second beneficiary wallet",
        "value": "",
        "help": "Independent owner, not controlled by the first beneficiary",
        "integer": false,
        "address": true
      },
      {
        "name": "publicKeyB",
        "label": "Second beneficiary SLH public key",
        "value": "",
        "help": "32-byte public key; never enter a seed or backup here",
        "integer": false,
        "address": false
      },
      {
        "name": "currency0",
        "label": "Token 0 address (lower)",
        "value": "",
        "help": "Two ERC20 tokens are required for creator claims",
        "integer": false,
        "address": true
      },
      {
        "name": "currency1",
        "label": "Token 1 address (higher)",
        "value": "",
        "help": "Address must be greater than token0",
        "integer": false,
        "address": true
      },
      {
        "name": "feeBps",
        "label": "Creator fee (basis points)",
        "value": "100",
        "help": "100 = 1%; separate from the pool LP fee",
        "integer": true,
        "address": false
      },
      {
        "name": "shareBps",
        "label": "First beneficiary share (basis points)",
        "value": "3333",
        "help": "1\u20139999; remaining share belongs to beneficiary2",
        "integer": true,
        "address": false
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee (pips)",
        "value": "3000",
        "help": "3000 = 0.30%; 1000000 = 100%",
        "integer": true,
        "address": false
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "value": "60",
        "help": "Positive integer, up to 32767",
        "integer": true,
        "address": false
      }
    ],
    "legacy": "/hook-integration?id=qrevenue-split-pq-vaults"
  },
  "price-band": {
    "name": "Price Band",
    "summary": "Keep pool swaps within your price bounds. Authorize bound changes with your wallet and SLH key.",
    "action": "Changing the pool price bounds requires your wallet and SLH key.",
    "fields": [
      {
        "name": "projectName",
        "label": "Project name",
        "value": "Price Band",
        "help": "A short name for this deployment",
        "integer": false,
        "address": false
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee (pips)",
        "value": "3000",
        "help": "3000 = 0.30%; 1000000 = 100%",
        "integer": true,
        "address": false
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "value": "60",
        "help": "Positive integer, up to 32767",
        "integer": true,
        "address": false
      },
      {
        "name": "minSqrtPriceX96",
        "label": "Minimum square-root price (Q64.96)",
        "value": "",
        "help": "Raw token-unit bound, not a dollar price",
        "integer": true,
        "address": false
      },
      {
        "name": "maxSqrtPriceX96",
        "label": "Maximum square-root price (Q64.96)",
        "value": "",
        "help": "Raw token-unit bound, not a dollar price",
        "integer": true,
        "address": false
      }
    ],
    "legacy": "/hook-integration?id=qprice-band-pq-governance"
  },
  "volume-epoch": {
    "name": "Volume Epochs",
    "summary": "Set a trading budget for each direction and time window. Renew expired windows with both keys.",
    "action": "Opening the next expired trading window requires your wallet and SLH key.",
    "fields": [
      {
        "name": "projectName",
        "label": "Project name",
        "value": "Volume Epochs",
        "help": "A short name for this deployment",
        "integer": false,
        "address": false
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee (pips)",
        "value": "3000",
        "help": "3000 = 0.30%; 1000000 = 100%",
        "integer": true,
        "address": false
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "value": "60",
        "help": "Positive integer, up to 32767",
        "integer": true,
        "address": false
      },
      {
        "name": "epochSeconds",
        "label": "Epoch duration (seconds)",
        "value": "3600",
        "help": "60 seconds to 365 days",
        "integer": true,
        "address": false
      },
      {
        "name": "initialStartsAt",
        "label": "First epoch starts (Unix seconds)",
        "value": "",
        "help": "Use the intended chain time",
        "integer": true,
        "address": false
      },
      {
        "name": "initialEndsAt",
        "label": "First epoch ends (Unix seconds)",
        "value": "",
        "help": "Must be exactly one epoch duration after start",
        "integer": true,
        "address": false
      },
      {
        "name": "initialCap0For1",
        "label": "Token 0 input budget (raw units)",
        "value": "",
        "help": "Token decimals apply; includes executed input fees",
        "integer": true,
        "address": false
      },
      {
        "name": "initialCap1For0",
        "label": "Token 1 input budget (raw units)",
        "value": "",
        "help": "Separate budget for the reverse direction",
        "integer": true,
        "address": false
      }
    ],
    "legacy": "/hook-integration?id=qvolume-epochs-pq-renewal"
  },
  "circuit": {
    "name": "Circuit Recovery",
    "summary": "Pause later swaps after an oversized trade. Resume after cooldown with both keys.",
    "action": "Resuming paused swaps after the circuit cooldown requires your wallet and SLH key.",
    "fields": [
      {
        "name": "projectName",
        "label": "Project name",
        "value": "Circuit Recovery",
        "help": "A short name for this deployment",
        "integer": false,
        "address": false
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee (pips)",
        "value": "3000",
        "help": "3000 = 0.30%; 1000000 = 100%",
        "integer": true,
        "address": false
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "value": "60",
        "help": "Positive integer, up to 32767",
        "integer": true,
        "address": false
      },
      {
        "name": "cooldownSeconds",
        "label": "Recovery cooldown (seconds)",
        "value": "3600",
        "help": "Circuit cooldown; separate from the90-day key recovery",
        "integer": true,
        "address": false
      },
      {
        "name": "initialThreshold0For1",
        "label": "Token 0 trip threshold (raw units)",
        "value": "",
        "help": "Oversized swap completes, then pauses later swaps",
        "integer": true,
        "address": false
      },
      {
        "name": "initialThreshold1For0",
        "label": "Token 1 trip threshold (raw units)",
        "value": "",
        "help": "Separate threshold for the reverse direction",
        "integer": true,
        "address": false
      }
    ],
    "legacy": "/hook-integration?id=qcircuit-recovery-pq-resume"
  },
  "dynamic-fee": {
    "name": "Dynamic Fees",
    "summary": "Change the pool LP fee within a permanent ceiling using both keys.",
    "action": "Changing the LP fee within its fixed ceiling requires your wallet and SLH key.",
    "fields": [
      {
        "name": "projectName",
        "label": "Project name",
        "value": "Dynamic Fees",
        "help": "A short name for this deployment",
        "integer": false,
        "address": false
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "value": "60",
        "help": "Positive integer, up to 32767",
        "integer": true,
        "address": false
      },
      {
        "name": "initialLpFee",
        "label": "Initial LP fee (pips)",
        "value": "3000",
        "help": "3000 = 0.30%",
        "integer": true,
        "address": false
      },
      {
        "name": "maxLpFee",
        "label": "Permanent LP fee ceiling (pips)",
        "value": "100000",
        "help": "Cannot be raised later; 100000 = 10%",
        "integer": true,
        "address": false
      }
    ],
    "legacy": "/hook-integration?id=qdynamic-fee-pq-governance"
  },
  "directional-fee": {
    "name": "Directional Fees",
    "summary": "Schedule different LP fees for each trading direction using both keys.",
    "action": "Scheduling directional LP fees requires your wallet and SLH key.",
    "fields": [
      {
        "name": "projectName",
        "label": "Project name",
        "value": "Directional Fees",
        "help": "A short name for this deployment",
        "integer": false,
        "address": false
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "value": "60",
        "help": "Positive integer, up to 32767",
        "integer": true,
        "address": false
      },
      {
        "name": "initialFee0For1",
        "label": "Token 0 \u2192 1 LP fee (pips)",
        "value": "3000",
        "help": "3000 = 0.30%",
        "integer": true,
        "address": false
      },
      {
        "name": "initialFee1For0",
        "label": "Token 1 \u2192 0 LP fee (pips)",
        "value": "5000",
        "help": "5000 = 0.50%",
        "integer": true,
        "address": false
      },
      {
        "name": "maxLpFee",
        "label": "Permanent LP fee ceiling (pips)",
        "value": "100000",
        "help": "Cannot be raised later; 100000 = 10%",
        "integer": true,
        "address": false
      }
    ],
    "legacy": "/hook-integration?id=qdirectional-fees-pq-schedules"
  }
};

export const EXPANSION_UI={
  "cooldown-pq": {
    "title": "Trader Cooldown",
    "protectedScope": "launch-selected pool policy, not a platform limit",
    "fields": [
      {
        "name": "initialCooldown",
        "type": "integer",
        "label": "Initial delay between one wallet's swaps",
        "unit": "seconds",
        "required": true,
        "abiType": "uint32",
        "valueType": "string"
      },
      {
        "name": "maximumCooldown",
        "type": "integer",
        "label": "Permanent maximum cooldown",
        "unit": "seconds",
        "required": true,
        "abiType": "uint32",
        "valueType": "string"
      },
      {
        "name": "minimumNotice",
        "type": "integer",
        "label": "Minimum notice before a policy change",
        "unit": "seconds",
        "required": true,
        "minimum": "1",
        "abiType": "uint64",
        "valueType": "string",
        "min": "1"
      }
    ]
  },
  "eligibility-pq": {
    "title": "Membership Eligibility",
    "protectedScope": "launch-selected pool policy, not a platform limit",
    "fields": [
      {
        "name": "membershipRoot",
        "type": "hex",
        "label": "Initial membership Merkle root",
        "unit": "merkle-root",
        "required": true,
        "abiType": "bytes32",
        "valueType": "string"
      },
      {
        "name": "credentialSchema",
        "type": "hex",
        "label": "Credential schema",
        "unit": "schema-hash",
        "required": true,
        "abiType": "bytes32",
        "valueType": "string"
      },
      {
        "name": "credentialNamespace",
        "type": "hex",
        "label": "Immutable credential-list namespace",
        "unit": "namespace-hash",
        "required": true,
        "abiType": "bytes32",
        "valueType": "string"
      },
      {
        "name": "minimumNotice",
        "type": "integer",
        "label": "Minimum notice before a policy change",
        "unit": "seconds",
        "required": true,
        "minimum": "1",
        "abiType": "uint64",
        "valueType": "string",
        "min": "1"
      }
    ]
  },
  "liquidity-floor-pq": {
    "title": "Expiring Liquidity Floor",
    "protectedScope": "launch-selected pool policy, not a platform limit",
    "fields": [
      {
        "name": "initialFloor",
        "type": "integer",
        "label": "Minimum active liquidity",
        "unit": "raw-liquidity",
        "required": true,
        "abiType": "uint128",
        "valueType": "string"
      },
      {
        "name": "initialRelease",
        "type": "integer",
        "label": "Initial floor expiry",
        "unit": "unix-seconds",
        "required": true,
        "abiType": "uint64",
        "valueType": "string"
      },
      {
        "name": "maximumFloor",
        "type": "integer",
        "label": "Permanent liquidity-floor ceiling",
        "unit": "raw-liquidity",
        "required": true,
        "abiType": "uint128",
        "valueType": "string"
      },
      {
        "name": "terminalExitAt",
        "type": "integer",
        "label": "Immutable time after which every position may exit",
        "unit": "unix-seconds",
        "required": true,
        "abiType": "uint64",
        "valueType": "string"
      },
      {
        "name": "minimumNotice",
        "type": "integer",
        "label": "Minimum notice before a policy change",
        "unit": "seconds",
        "required": true,
        "minimum": "1",
        "abiType": "uint64",
        "valueType": "string",
        "min": "1"
      }
    ]
  },
  "oracle-guard-pq": {
    "title": "Oracle Deviation Guard",
    "protectedScope": "launch-selected pool policy, not a platform limit",
    "fields": [
      {
        "name": "oracleSource",
        "type": "address",
        "label": "Price observation contract",
        "unit": "address",
        "required": true,
        "abiType": "address",
        "valueType": "string",
        "default": ""
      },
      {
        "name": "oracleCodehash",
        "type": "hex",
        "label": "Reviewed observation contract runtime hash",
        "unit": "codehash",
        "required": true,
        "abiType": "bytes32",
        "valueType": "string"
      },
      {
        "name": "oracleMaxAge",
        "type": "integer",
        "label": "Maximum observation age",
        "unit": "seconds",
        "required": true,
        "abiType": "uint32",
        "valueType": "string"
      },
      {
        "name": "oracleDeviationBps",
        "type": "integer",
        "label": "Maximum price deviation",
        "unit": "basis-points",
        "required": true,
        "abiType": "uint16",
        "valueType": "string"
      },
      {
        "name": "oracleObservations",
        "type": "integer",
        "label": "Minimum observations reported by source",
        "unit": "count",
        "required": true,
        "abiType": "uint8",
        "valueType": "string"
      },
      {
        "name": "oracleAgeCeiling",
        "type": "integer",
        "label": "Permanent observation-age ceiling",
        "unit": "seconds",
        "required": true,
        "abiType": "uint32",
        "valueType": "string"
      },
      {
        "name": "oracleDeviationCeiling",
        "type": "integer",
        "label": "Permanent price-deviation ceiling",
        "unit": "basis-points",
        "required": true,
        "abiType": "uint16",
        "valueType": "string"
      },
      {
        "name": "minimumNotice",
        "type": "integer",
        "label": "Minimum notice before a policy change",
        "unit": "seconds",
        "required": true,
        "minimum": "1",
        "abiType": "uint64",
        "valueType": "string",
        "min": "1"
      }
    ]
  },
  "trade-size-pq": {
    "title": "Trade Size Bounds",
    "protectedScope": "launch-selected pool policy, not a platform limit",
    "fields": [
      {
        "name": "initialCap0",
        "type": "integer",
        "label": "Initial token 0 specified-amount cap",
        "unit": "token0-raw",
        "required": true,
        "abiType": "uint128",
        "valueType": "string"
      },
      {
        "name": "initialCap1",
        "type": "integer",
        "label": "Initial token 1 specified-amount cap",
        "unit": "token1-raw",
        "required": true,
        "abiType": "uint128",
        "valueType": "string"
      },
      {
        "name": "maximumCap0",
        "type": "integer",
        "label": "Permanent token 0 cap ceiling",
        "unit": "token0-raw",
        "required": true,
        "abiType": "uint128",
        "valueType": "string"
      },
      {
        "name": "maximumCap1",
        "type": "integer",
        "label": "Permanent token 1 cap ceiling",
        "unit": "token1-raw",
        "required": true,
        "abiType": "uint128",
        "valueType": "string"
      },
      {
        "name": "minimumNotice",
        "type": "integer",
        "label": "Minimum notice before a policy change",
        "unit": "seconds",
        "required": true,
        "minimum": "1",
        "abiType": "uint64",
        "valueType": "string",
        "min": "1"
      }
    ]
  },
  "trading-calendar-pq": {
    "title": "Trading Calendar",
    "protectedScope": "launch-selected pool policy, not a platform limit",
    "fields": [
      {
        "name": "absoluteStart",
        "type": "integer",
        "label": "First trading time",
        "unit": "unix-seconds",
        "required": true,
        "abiType": "uint64",
        "valueType": "string"
      },
      {
        "name": "absoluteEnd",
        "type": "integer",
        "label": "Last trading time",
        "unit": "unix-seconds",
        "required": true,
        "abiType": "uint64",
        "valueType": "string"
      },
      {
        "name": "weekdayMask",
        "type": "integer",
        "label": "Open UTC weekdays (Sunday bit 0)",
        "unit": "weekday-mask",
        "required": true,
        "abiType": "uint8",
        "valueType": "string"
      },
      {
        "name": "dailyStart",
        "type": "integer",
        "label": "Daily open time",
        "unit": "utc-day-seconds",
        "required": true,
        "abiType": "uint32",
        "valueType": "string"
      },
      {
        "name": "dailyEnd",
        "type": "integer",
        "label": "Daily close time",
        "unit": "utc-day-seconds",
        "required": true,
        "abiType": "uint32",
        "valueType": "string"
      },
      {
        "name": "earliestStart",
        "type": "integer",
        "label": "Permanent earliest allowed start",
        "unit": "unix-seconds",
        "required": true,
        "abiType": "uint64",
        "valueType": "string"
      },
      {
        "name": "latestEnd",
        "type": "integer",
        "label": "Permanent latest allowed end",
        "unit": "unix-seconds",
        "required": true,
        "abiType": "uint64",
        "valueType": "string"
      },
      {
        "name": "minimumOpenSeconds",
        "type": "integer",
        "label": "Minimum declared open window",
        "unit": "seconds",
        "required": true,
        "abiType": "uint32",
        "valueType": "string"
      },
      {
        "name": "minimumNotice",
        "type": "integer",
        "label": "Minimum notice before a policy change",
        "unit": "seconds",
        "required": true,
        "minimum": "1",
        "abiType": "uint64",
        "valueType": "string",
        "min": "1"
      }
    ]
  },
  "pq-batch-auction": {
    "title": "Quantum batch auction controls",
    "protectedScope": "Rescheduling or cancelling an auction before commitments open; immutable prices/destinations and permissionless bid settlement/refunds",
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "valueType": "string",
        "required": true
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "integer",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "valueType": "string",
        "required": true
      },
      {
        "name": "saleIsCurrency0",
        "label": "Sell token 0",
        "type": "boolean",
        "abiType": "bool",
        "valueType": "string",
        "required": true
      },
      {
        "name": "lotSize",
        "label": "Raw token units per lot",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw sale units",
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "supplyLots",
        "label": "Funded sale lots",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "lots",
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "price0",
        "label": "Price level 1",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "price1",
        "label": "Price level 2",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "price2",
        "label": "Price level 3",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "price3",
        "label": "Price level 4",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "price4",
        "label": "Price level 5",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "price5",
        "label": "Price level 6",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "price6",
        "label": "Price level 7",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "price7",
        "label": "Price level 8",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "priceCount",
        "label": "Price levels",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "8",
        "units": "bounded clearing levels",
        "default": "3",
        "valueType": "string",
        "required": true
      },
      {
        "name": "commitStart",
        "label": "Commit window starts",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "defaultNowPlus": 3600,
        "valueType": "string",
        "required": true,
        "mustBeFuture": true
      },
      {
        "name": "commitEnd",
        "label": "Commit window ends",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "defaultNowPlus": 7200,
        "valueType": "string",
        "required": true,
        "mustBeFuture": true
      },
      {
        "name": "revealEnd",
        "label": "Reveal window ends",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "defaultNowPlus": 10800,
        "valueType": "string",
        "required": true,
        "mustBeFuture": true
      },
      {
        "name": "maxDuration",
        "label": "Maximum unopened schedule span",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "86400",
        "valueType": "string",
        "required": true
      },
      {
        "name": "proceedsRecipient",
        "label": "Auction proceeds recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "unsoldRecipient",
        "label": "Unsold inventory recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      }
    ]
  },
  "pq-lp-reward-epochs": {
    "title": "Quantum LP reward epochs",
    "protectedScope": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "valueType": "string",
        "required": true
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "integer",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "valueType": "string",
        "required": true
      },
      {
        "name": "maxRate0",
        "label": "Maximum token 0 per second",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw token 0 units/second",
        "default": "1000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "maxRate1",
        "label": "Maximum token 1 per second",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw token 1 units/second",
        "default": "1000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "maxDuration",
        "label": "Maximum campaign window",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "86400",
        "valueType": "string",
        "required": true
      },
      {
        "name": "unusedRecipient",
        "label": "Unused-fund recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      }
    ]
  },
  "pq-matched-donations": {
    "title": "Quantum matched donations",
    "protectedScope": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "valueType": "string",
        "required": true
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "integer",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "valueType": "string",
        "required": true
      },
      {
        "name": "maxRate0",
        "label": "Maximum token 0 matching/rebate rate",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "ppm",
        "default": "100000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "maxRate1",
        "label": "Maximum token 1 matching/rebate rate",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "ppm",
        "default": "100000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "maxDuration",
        "label": "Maximum campaign window",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "86400",
        "valueType": "string",
        "required": true
      },
      {
        "name": "unusedRecipient",
        "label": "Unused-fund recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      }
    ]
  },
  "pq-milestone-vesting": {
    "title": "Quantum milestone vesting",
    "protectedScope": "Releasing a funded grant only after immutable pool-liquidity/time conditions have vested it, always to the fixed beneficiary",
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "valueType": "string",
        "required": true
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "integer",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "valueType": "string",
        "required": true
      },
      {
        "name": "grantToken",
        "label": "Grant token",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "beneficiary",
        "label": "Vested grant beneficiary",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "residualRecipient",
        "label": "Unvested inventory recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "grantAmount",
        "label": "Grant amount",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw grant units",
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "minActiveLiquidity",
        "label": "Minimum active pool liquidity",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "340282366920938463463374607431768211455",
        "units": "Uniswap raw liquidity; not USD",
        "default": "1000000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "requiredSeconds",
        "label": "Required qualifying time",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "3600",
        "valueType": "string",
        "required": true
      },
      {
        "name": "startsAt",
        "label": "Campaign starts",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "defaultNowPlus": 3600,
        "valueType": "string",
        "required": true,
        "mustBeFuture": true
      },
      {
        "name": "endsAt",
        "label": "Campaign ends",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "defaultNowPlus": 90000,
        "valueType": "string",
        "required": true,
        "mustBeFuture": true
      }
    ]
  },
  "pq-revenue-roster": {
    "title": "Quantum revenue roster",
    "protectedScope": "Scheduling/cancelling a future revenue recipient/weight roster; previously accrued recipient claims cannot be changed",
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "valueType": "string",
        "required": true
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "integer",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "valueType": "string",
        "required": true
      },
      {
        "name": "recipientCount",
        "label": "Revenue recipients",
        "type": "integer",
        "abiType": "integer",
        "min": "2",
        "max": "8",
        "units": "recipients",
        "default": "2",
        "valueType": "string",
        "required": true
      },
      {
        "name": "recipient0",
        "label": "Recipient 1",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "recipient1",
        "label": "Recipient 2",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "recipient2",
        "label": "Recipient 3",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "recipient3",
        "label": "Recipient 4",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "recipient4",
        "label": "Recipient 5",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "recipient5",
        "label": "Recipient 6",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "recipient6",
        "label": "Recipient 7",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "recipient7",
        "label": "Recipient 8",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "weight0",
        "label": "Recipient 1 weight",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "3333",
        "valueType": "string",
        "required": true
      },
      {
        "name": "weight1",
        "label": "Recipient 2 weight",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "6667",
        "valueType": "string",
        "required": true
      },
      {
        "name": "weight2",
        "label": "Recipient 3 weight",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "weight3",
        "label": "Recipient 4 weight",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "weight4",
        "label": "Recipient 5 weight",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "weight5",
        "label": "Recipient 6 weight",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "weight6",
        "label": "Recipient 7 weight",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "weight7",
        "label": "Recipient 8 weight",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "valueType": "string",
        "required": true
      },
      {
        "name": "creatorFeeBps",
        "label": "Immutable executed-swap fee",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "1000",
        "units": "bps; separate from pool LP fee",
        "default": "100",
        "valueType": "string",
        "required": true
      },
      {
        "name": "minNotice",
        "label": "Future-roster notice",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "3600",
        "valueType": "string",
        "required": true
      }
    ]
  },
  "pq-swap-rebate-epochs": {
    "title": "Quantum swap rebate epochs",
    "protectedScope": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "valueType": "string",
        "required": true
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "integer",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "valueType": "string",
        "required": true
      },
      {
        "name": "maxRate0",
        "label": "Maximum token 0 matching/rebate rate",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "ppm",
        "default": "100000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "maxRate1",
        "label": "Maximum token 1 matching/rebate rate",
        "type": "integer",
        "abiType": "integer",
        "min": "0",
        "max": "1000000",
        "units": "ppm",
        "default": "100000",
        "valueType": "string",
        "required": true
      },
      {
        "name": "maxDuration",
        "label": "Maximum campaign window",
        "type": "integer",
        "abiType": "integer",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "86400",
        "valueType": "string",
        "required": true
      },
      {
        "name": "unusedRecipient",
        "label": "Unused-fund recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "valueType": "string",
        "required": true
      }
    ]
  }
};

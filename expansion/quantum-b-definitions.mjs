// Static reviewed definition data. Examples are offline fixtures, never payout defaults.
export const B_DEFINITIONS={
  "pq-matched-donations": {
    "schemaVersion": 1,
    "kind": "qhooks-quantum-hook-definition",
    "id": "pq-matched-donations",
    "template": "pq-matched-donations",
    "title": "Quantum matched donations",
    "name": "Quantum matched donations",
    "controllerContract": "MatchedDonationSlhController",
    "hookContract": "GovernedMatchedDonationHook",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 41,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    },
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "uint24",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "example": "3000"
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "int24",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "example": "60"
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "uint160",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "example": "79228162514264337593543950336"
      },
      {
        "name": "maxRate0",
        "label": "Maximum token 0 matching/rebate rate",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "1000000",
        "units": "ppm",
        "default": "100000",
        "example": "100000"
      },
      {
        "name": "maxRate1",
        "label": "Maximum token 1 matching/rebate rate",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "1000000",
        "units": "ppm",
        "default": "100000",
        "example": "100000"
      },
      {
        "name": "maxDuration",
        "label": "Maximum campaign window",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "86400",
        "example": "86400"
      },
      {
        "name": "unusedRecipient",
        "label": "Unused-fund recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      }
    ],
    "constructor": {
      "types": [
        "address",
        "address",
        "bytes32",
        "address",
        "address",
        "address",
        "uint24",
        "int24",
        "uint256",
        "uint256",
        "uint256",
        "uint64",
        "address"
      ],
      "refs": [
        {
          "ref": "verifier"
        },
        {
          "input": "owner"
        },
        {
          "input": "publicKey"
        },
        {
          "chain": "poolManager"
        },
        {
          "config": "currency0"
        },
        {
          "config": "currency1"
        },
        {
          "config": "poolFee"
        },
        {
          "config": "tickSpacing"
        },
        {
          "chain": "chainId"
        },
        {
          "config": "maxRate0"
        },
        {
          "config": "maxRate1"
        },
        {
          "config": "maxDuration"
        },
        {
          "config": "unusedRecipient"
        }
      ]
    },
    "hookFlags": 8208,
    "protectedAction": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "actions": [
      {
        "kind": 41,
        "method": "openEpoch",
        "operationTag": "QHOOKS/MATCH/OPEN/1",
        "types": [
          "uint256",
          "uint64",
          "uint64",
          "uint256",
          "uint256",
          "uint256",
          "uint256"
        ],
        "names": [
          "expectedEpoch",
          "startsAt",
          "endsAt",
          "rate0",
          "rate1",
          "budget0",
          "budget1"
        ],
        "operationPrefix": [
          {
            "ref": "hook"
          },
          {
            "derived": "poolId"
          }
        ],
        "operationSuffix": [
          {
            "input": "owner"
          }
        ]
      }
    ],
    "launch": {
      "factory": "controller.deployHook(bytes32)",
      "init": "PoolManager.initialize(PoolKey,uint160)",
      "initializationSender": "currentOwner",
      "initializationPrice": {
        "config": "sqrtPriceX96"
      },
      "funding": "Explicit user-funded call after deployment; no transfer-only funding",
      "beforeInitializeOwnerOnly": true
    },
    "scope": {
      "publicSwapsPerformPQVerification": false,
      "ordinaryTokenTransfersUnchanged": true,
      "lpExitsAvailable": true
    },
    "getterChecks": [
      {
        "on": "controller",
        "signature": "currentOwner()",
        "expected": {
          "input": "owner"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currentPublicKey()",
        "expected": {
          "input": "publicKey"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "manager()",
        "expected": {
          "chain": "poolManager"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency0()",
        "expected": {
          "config": "currency0"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency1()",
        "expected": {
          "config": "currency1"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "poolFee()",
        "expected": {
          "config": "poolFee"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "tickSpacing()",
        "expected": {
          "config": "tickSpacing"
        },
        "phase": "after-deploy"
      },
      {
        "on": "hook",
        "signature": "controller()",
        "expected": {
          "ref": "controller"
        },
        "phase": "after-deploy"
      }
    ],
    "rules": [
      {
        "op": "not-both-zero",
        "fields": [
          "maxRate0",
          "maxRate1"
        ]
      }
    ],
    "signerMethod": "signBHookAction",
    "participantActions": [
      {
        "method": "refundUnused",
        "signature": "refundUnused(uint256)",
        "fields": [
          {
            "name": "epoch",
            "type": "uint256"
          }
        ],
        "phase": "at or after that epoch end",
        "payout": "Only immutable unusedRecipient; never earned LP fees or previously paid rebates"
      }
    ]
  },
  "pq-lp-reward-epochs": {
    "schemaVersion": 1,
    "kind": "qhooks-quantum-hook-definition",
    "id": "pq-lp-reward-epochs",
    "template": "pq-lp-reward-epochs",
    "title": "Quantum LP reward epochs",
    "name": "Quantum LP reward epochs",
    "controllerContract": "LPRewardEpochSlhController",
    "hookContract": "GovernedLPRewardEpochHook",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 42,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    },
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "uint24",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "example": "3000"
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "int24",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "example": "60"
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "uint160",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "example": "79228162514264337593543950336"
      },
      {
        "name": "maxRate0",
        "label": "Maximum token 0 per second",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw token 0 units/second",
        "default": "1000",
        "example": "1000"
      },
      {
        "name": "maxRate1",
        "label": "Maximum token 1 per second",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw token 1 units/second",
        "default": "1000",
        "example": "1000"
      },
      {
        "name": "maxDuration",
        "label": "Maximum campaign window",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "86400",
        "example": "86400"
      },
      {
        "name": "unusedRecipient",
        "label": "Unused-fund recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      }
    ],
    "constructor": {
      "types": [
        "address",
        "address",
        "bytes32",
        "address",
        "address",
        "address",
        "uint24",
        "int24",
        "uint256",
        "uint256",
        "uint256",
        "uint64",
        "address"
      ],
      "refs": [
        {
          "ref": "verifier"
        },
        {
          "input": "owner"
        },
        {
          "input": "publicKey"
        },
        {
          "chain": "poolManager"
        },
        {
          "config": "currency0"
        },
        {
          "config": "currency1"
        },
        {
          "config": "poolFee"
        },
        {
          "config": "tickSpacing"
        },
        {
          "chain": "chainId"
        },
        {
          "config": "maxRate0"
        },
        {
          "config": "maxRate1"
        },
        {
          "config": "maxDuration"
        },
        {
          "config": "unusedRecipient"
        }
      ]
    },
    "hookFlags": 10880,
    "protectedAction": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "actions": [
      {
        "kind": 42,
        "method": "openEpoch",
        "operationTag": "QHOOKS/LPREWARD/OPEN/1",
        "types": [
          "uint256",
          "uint64",
          "uint64",
          "uint256",
          "uint256",
          "uint256",
          "uint256"
        ],
        "names": [
          "expectedEpoch",
          "startsAt",
          "endsAt",
          "rate0",
          "rate1",
          "budget0",
          "budget1"
        ],
        "operationPrefix": [
          {
            "ref": "hook"
          },
          {
            "derived": "poolId"
          }
        ],
        "operationSuffix": [
          {
            "input": "owner"
          }
        ]
      }
    ],
    "launch": {
      "factory": "controller.deployHook(bytes32)",
      "init": "PoolManager.initialize(PoolKey,uint160)",
      "initializationSender": "currentOwner",
      "initializationPrice": {
        "config": "sqrtPriceX96"
      },
      "funding": "Explicit user-funded call after deployment; no transfer-only funding",
      "beforeInitializeOwnerOnly": true
    },
    "scope": {
      "publicSwapsPerformPQVerification": false,
      "ordinaryTokenTransfersUnchanged": true,
      "lpExitsAvailable": true
    },
    "getterChecks": [
      {
        "on": "controller",
        "signature": "currentOwner()",
        "expected": {
          "input": "owner"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currentPublicKey()",
        "expected": {
          "input": "publicKey"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "manager()",
        "expected": {
          "chain": "poolManager"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency0()",
        "expected": {
          "config": "currency0"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency1()",
        "expected": {
          "config": "currency1"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "poolFee()",
        "expected": {
          "config": "poolFee"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "tickSpacing()",
        "expected": {
          "config": "tickSpacing"
        },
        "phase": "after-deploy"
      },
      {
        "on": "hook",
        "signature": "controller()",
        "expected": {
          "ref": "controller"
        },
        "phase": "after-deploy"
      }
    ],
    "rules": [
      {
        "op": "not-both-zero",
        "fields": [
          "maxRate0",
          "maxRate1"
        ]
      },
      {
        "op": "product-lte",
        "a": "maxRate0",
        "b": "maxDuration",
        "maximum": "170141183460469231731687303715884105727"
      },
      {
        "op": "product-lte",
        "a": "maxRate1",
        "b": "maxDuration",
        "maximum": "170141183460469231731687303715884105727"
      }
    ],
    "signerMethod": "signBHookAction",
    "participantActions": [
      {
        "method": "refundUnused",
        "signature": "refundUnused(uint256)",
        "fields": [
          {
            "name": "epoch",
            "type": "uint256"
          }
        ],
        "phase": "at or after that epoch end",
        "payout": "Only immutable unusedRecipient; never earned LP fees or previously paid rebates"
      },
      {
        "method": "distribute",
        "signature": "distribute()",
        "fields": [],
        "phase": "funded reward epoch",
        "payout": "Actual PoolManager donation to existing LP positions"
      }
    ]
  },
  "pq-swap-rebate-epochs": {
    "schemaVersion": 1,
    "kind": "qhooks-quantum-hook-definition",
    "id": "pq-swap-rebate-epochs",
    "template": "pq-swap-rebate-epochs",
    "title": "Quantum swap rebate epochs",
    "name": "Quantum swap rebate epochs",
    "controllerContract": "SwapRebateEpochSlhController",
    "hookContract": "GovernedSwapRebateEpochHook",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 43,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    },
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "uint24",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "example": "3000"
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "int24",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "example": "60"
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "uint160",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "example": "79228162514264337593543950336"
      },
      {
        "name": "maxRate0",
        "label": "Maximum token 0 matching/rebate rate",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "1000000",
        "units": "ppm",
        "default": "100000",
        "example": "100000"
      },
      {
        "name": "maxRate1",
        "label": "Maximum token 1 matching/rebate rate",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "1000000",
        "units": "ppm",
        "default": "100000",
        "example": "100000"
      },
      {
        "name": "maxDuration",
        "label": "Maximum campaign window",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "86400",
        "example": "86400"
      },
      {
        "name": "unusedRecipient",
        "label": "Unused-fund recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      }
    ],
    "constructor": {
      "types": [
        "address",
        "address",
        "bytes32",
        "address",
        "address",
        "address",
        "uint24",
        "int24",
        "uint256",
        "uint256",
        "uint256",
        "uint64",
        "address",
        "address"
      ],
      "refs": [
        {
          "ref": "verifier"
        },
        {
          "input": "owner"
        },
        {
          "input": "publicKey"
        },
        {
          "chain": "poolManager"
        },
        {
          "config": "currency0"
        },
        {
          "config": "currency1"
        },
        {
          "config": "poolFee"
        },
        {
          "config": "tickSpacing"
        },
        {
          "chain": "chainId"
        },
        {
          "config": "maxRate0"
        },
        {
          "config": "maxRate1"
        },
        {
          "config": "maxDuration"
        },
        {
          "config": "unusedRecipient"
        },
        {
          "ref": "authenticatedRouter"
        }
      ]
    },
    "hookFlags": 8256,
    "protectedAction": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "actions": [
      {
        "kind": 43,
        "method": "openEpoch",
        "operationTag": "QHOOKS/REBATE/OPEN/1",
        "types": [
          "uint256",
          "uint64",
          "uint64",
          "uint256",
          "uint256",
          "uint256",
          "uint256"
        ],
        "names": [
          "expectedEpoch",
          "startsAt",
          "endsAt",
          "rate0",
          "rate1",
          "budget0",
          "budget1"
        ],
        "operationPrefix": [
          {
            "ref": "hook"
          },
          {
            "derived": "poolId"
          }
        ],
        "operationSuffix": [
          {
            "input": "owner"
          }
        ]
      }
    ],
    "launch": {
      "factory": "controller.deployHook(bytes32)",
      "init": "PoolManager.initialize(PoolKey,uint160)",
      "initializationSender": "currentOwner",
      "initializationPrice": {
        "config": "sqrtPriceX96"
      },
      "funding": "Explicit user-funded call after deployment; no transfer-only funding",
      "beforeInitializeOwnerOnly": true
    },
    "scope": {
      "publicSwapsPerformPQVerification": false,
      "ordinaryTokenTransfersUnchanged": true,
      "lpExitsAvailable": true,
      "rebateIdentity": "Exact compiled authenticated router; callback pool/action/deadline; actual executed input; other routes have no rebate"
    },
    "getterChecks": [
      {
        "on": "controller",
        "signature": "currentOwner()",
        "expected": {
          "input": "owner"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currentPublicKey()",
        "expected": {
          "input": "publicKey"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "manager()",
        "expected": {
          "chain": "poolManager"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency0()",
        "expected": {
          "config": "currency0"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency1()",
        "expected": {
          "config": "currency1"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "poolFee()",
        "expected": {
          "config": "poolFee"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "tickSpacing()",
        "expected": {
          "config": "tickSpacing"
        },
        "phase": "after-deploy"
      },
      {
        "on": "hook",
        "signature": "controller()",
        "expected": {
          "ref": "controller"
        },
        "phase": "after-deploy"
      },
      {
        "on": "hook",
        "signature": "authenticatedRouter()",
        "expected": {
          "ref": "authenticatedRouter"
        },
        "phase": "after-deploy"
      }
    ],
    "rules": [
      {
        "op": "not-both-zero",
        "fields": [
          "maxRate0",
          "maxRate1"
        ]
      }
    ],
    "helpers": [
      {
        "id": "authenticatedRouter",
        "contract": "AuthenticatedPoolRouter",
        "types": [
          "address"
        ],
        "refs": [
          {
            "chain": "poolManager"
          }
        ]
      }
    ],
    "signerMethod": "signBHookAction",
    "participantActions": [
      {
        "method": "refundUnused",
        "signature": "refundUnused(uint256)",
        "fields": [
          {
            "name": "epoch",
            "type": "uint256"
          }
        ],
        "phase": "at or after that epoch end",
        "payout": "Only immutable unusedRecipient; never earned LP fees or previously paid rebates"
      }
    ]
  },
  "pq-milestone-vesting": {
    "schemaVersion": 1,
    "kind": "qhooks-quantum-hook-definition",
    "id": "pq-milestone-vesting",
    "template": "pq-milestone-vesting",
    "title": "Quantum milestone vesting",
    "name": "Quantum milestone vesting",
    "controllerContract": "MilestoneVestingSlhController",
    "hookContract": "GovernedMilestoneVestingHook",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 44,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    },
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "uint24",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "example": "3000"
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "int24",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "example": "60"
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "uint160",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "example": "79228162514264337593543950336"
      },
      {
        "name": "grantToken",
        "label": "Grant token",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "beneficiary",
        "label": "Vested grant beneficiary",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "residualRecipient",
        "label": "Unvested inventory recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "grantAmount",
        "label": "Grant amount",
        "type": "integer",
        "abiType": "uint256",
        "min": "1",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw grant units",
        "default": "",
        "example": "1000000000000000000"
      },
      {
        "name": "minActiveLiquidity",
        "label": "Minimum active pool liquidity",
        "type": "integer",
        "abiType": "uint128",
        "min": "1",
        "max": "340282366920938463463374607431768211455",
        "units": "Uniswap raw liquidity; not USD",
        "default": "1000000",
        "example": "1000000"
      },
      {
        "name": "requiredSeconds",
        "label": "Required qualifying time",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "3600",
        "example": "3600"
      },
      {
        "name": "startsAt",
        "label": "Campaign starts",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "example": "1900000000",
        "defaultNowPlus": 3600
      },
      {
        "name": "endsAt",
        "label": "Campaign ends",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "example": "1900086400",
        "defaultNowPlus": 90000
      }
    ],
    "constructor": {
      "types": [
        "address",
        "address",
        "bytes32",
        "address",
        "address",
        "address",
        "uint24",
        "int24",
        "uint256",
        "address",
        "address",
        "address",
        "uint256",
        "uint128",
        "uint64",
        "uint64",
        "uint64"
      ],
      "refs": [
        {
          "ref": "verifier"
        },
        {
          "input": "owner"
        },
        {
          "input": "publicKey"
        },
        {
          "chain": "poolManager"
        },
        {
          "config": "currency0"
        },
        {
          "config": "currency1"
        },
        {
          "config": "poolFee"
        },
        {
          "config": "tickSpacing"
        },
        {
          "chain": "chainId"
        },
        {
          "config": "grantToken"
        },
        {
          "config": "beneficiary"
        },
        {
          "config": "residualRecipient"
        },
        {
          "config": "grantAmount"
        },
        {
          "config": "minActiveLiquidity"
        },
        {
          "config": "requiredSeconds"
        },
        {
          "config": "startsAt"
        },
        {
          "config": "endsAt"
        }
      ]
    },
    "hookFlags": 12224,
    "protectedAction": "Releasing a funded grant only after immutable pool-liquidity/time conditions have vested it, always to the fixed beneficiary",
    "actions": [
      {
        "kind": 44,
        "method": "releaseGrant",
        "operationTag": "QHOOKS/MILESTONE/RELEASE/1",
        "types": [
          "uint256",
          "uint256"
        ],
        "names": [
          "expectedReleased",
          "amount"
        ]
      }
    ],
    "launch": {
      "factory": "controller.deployHook(bytes32)",
      "init": "PoolManager.initialize(PoolKey,uint160)",
      "initializationSender": "currentOwner",
      "initializationPrice": {
        "config": "sqrtPriceX96"
      },
      "funding": "Explicit user-funded call after deployment; no transfer-only funding",
      "beforeInitializeOwnerOnly": true
    },
    "scope": {
      "publicSwapsPerformPQVerification": false,
      "ordinaryTokenTransfersUnchanged": true,
      "lpExitsAvailable": true
    },
    "getterChecks": [
      {
        "on": "controller",
        "signature": "currentOwner()",
        "expected": {
          "input": "owner"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currentPublicKey()",
        "expected": {
          "input": "publicKey"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "manager()",
        "expected": {
          "chain": "poolManager"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency0()",
        "expected": {
          "config": "currency0"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency1()",
        "expected": {
          "config": "currency1"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "poolFee()",
        "expected": {
          "config": "poolFee"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "tickSpacing()",
        "expected": {
          "config": "tickSpacing"
        },
        "phase": "after-deploy"
      },
      {
        "on": "hook",
        "signature": "controller()",
        "expected": {
          "ref": "controller"
        },
        "phase": "after-deploy"
      }
    ],
    "rules": [
      {
        "op": "member",
        "field": "grantToken",
        "fields": [
          "currency0",
          "currency1"
        ]
      },
      {
        "op": "lt",
        "left": {
          "field": "startsAt"
        },
        "right": {
          "field": "endsAt"
        }
      }
    ],
    "signerMethod": "signBHookAction",
    "participantActions": [
      {
        "method": "fund",
        "signature": "fund()",
        "fields": [],
        "phase": "not funded and before startsAt",
        "approval": {
          "kind": "ERC20",
          "tokenGetter": "grantCurrency()",
          "spender": "hook",
          "amountGetter": "grantAmount()"
        },
        "payout": "Exact grant gift; vested payout remains fixed beneficiary"
      },
      {
        "method": "refundUnvested",
        "signature": "refundUnvested()",
        "fields": [],
        "phase": "at or after endsAt, only if milestone remains unvested",
        "payout": "Only immutable residualRecipient"
      }
    ]
  },
  "pq-batch-auction": {
    "schemaVersion": 1,
    "kind": "qhooks-quantum-hook-definition",
    "id": "pq-batch-auction",
    "template": "pq-batch-auction",
    "title": "Quantum batch auction controls",
    "name": "Quantum batch auction controls",
    "controllerContract": "BatchAuctionSlhController",
    "hookContract": "GovernedBatchAuctionHook",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 45,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    },
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "uint24",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "example": "3000"
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "int24",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "example": "60"
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "uint160",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "example": "79228162514264337593543950336"
      },
      {
        "name": "saleIsCurrency0",
        "label": "Sell token 0",
        "type": "boolean",
        "abiType": "bool",
        "example": true
      },
      {
        "name": "lotSize",
        "label": "Raw token units per lot",
        "type": "integer",
        "abiType": "uint256",
        "min": "1",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw sale units",
        "default": "",
        "example": "1000000"
      },
      {
        "name": "supplyLots",
        "label": "Funded sale lots",
        "type": "integer",
        "abiType": "uint256",
        "min": "1",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "lots",
        "default": "",
        "example": "100"
      },
      {
        "name": "price0",
        "label": "Price level 1",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "",
        "example": "1000000"
      },
      {
        "name": "price1",
        "label": "Price level 2",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "",
        "example": "2000000"
      },
      {
        "name": "price2",
        "label": "Price level 3",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "",
        "example": "3000000"
      },
      {
        "name": "price3",
        "label": "Price level 4",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "example": "0"
      },
      {
        "name": "price4",
        "label": "Price level 5",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "example": "0"
      },
      {
        "name": "price5",
        "label": "Price level 6",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "example": "0"
      },
      {
        "name": "price6",
        "label": "Price level 7",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "example": "0"
      },
      {
        "name": "price7",
        "label": "Price level 8",
        "type": "integer",
        "abiType": "uint256",
        "min": "0",
        "max": "115792089237316195423570985008687907853269984665640564039457584007913129639935",
        "units": "raw quote units/lot; unused levels zero",
        "default": "0",
        "example": "0"
      },
      {
        "name": "priceCount",
        "label": "Price levels",
        "type": "integer",
        "abiType": "uint8",
        "min": "1",
        "max": "8",
        "units": "bounded clearing levels",
        "default": "3",
        "example": "3"
      },
      {
        "name": "commitStart",
        "label": "Commit window starts",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "example": "1900000000",
        "defaultNowPlus": 3600
      },
      {
        "name": "commitEnd",
        "label": "Commit window ends",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "example": "1900003600",
        "defaultNowPlus": 7200
      },
      {
        "name": "revealEnd",
        "label": "Reveal window ends",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "Unix seconds",
        "default": "",
        "example": "1900007200",
        "defaultNowPlus": 10800
      },
      {
        "name": "maxDuration",
        "label": "Maximum unopened schedule span",
        "type": "integer",
        "abiType": "uint64",
        "min": "1",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "86400",
        "example": "86400"
      },
      {
        "name": "proceedsRecipient",
        "label": "Auction proceeds recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "unsoldRecipient",
        "label": "Unsold inventory recipient",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      }
    ],
    "constructor": {
      "types": [
        "address",
        "address",
        "bytes32",
        "address",
        "address",
        "address",
        "uint24",
        "int24",
        "uint256",
        "bool",
        "uint256",
        "uint256",
        "uint256",
        "uint256",
        "uint256",
        "uint256",
        "uint256",
        "uint256",
        "uint256",
        "uint256",
        "uint8",
        "uint64",
        "uint64",
        "uint64",
        "uint64",
        "address",
        "address"
      ],
      "refs": [
        {
          "ref": "verifier"
        },
        {
          "input": "owner"
        },
        {
          "input": "publicKey"
        },
        {
          "chain": "poolManager"
        },
        {
          "config": "currency0"
        },
        {
          "config": "currency1"
        },
        {
          "config": "poolFee"
        },
        {
          "config": "tickSpacing"
        },
        {
          "chain": "chainId"
        },
        {
          "config": "saleIsCurrency0"
        },
        {
          "config": "lotSize"
        },
        {
          "config": "supplyLots"
        },
        {
          "config": "price0"
        },
        {
          "config": "price1"
        },
        {
          "config": "price2"
        },
        {
          "config": "price3"
        },
        {
          "config": "price4"
        },
        {
          "config": "price5"
        },
        {
          "config": "price6"
        },
        {
          "config": "price7"
        },
        {
          "config": "priceCount"
        },
        {
          "config": "commitStart"
        },
        {
          "config": "commitEnd"
        },
        {
          "config": "revealEnd"
        },
        {
          "config": "maxDuration"
        },
        {
          "config": "proceedsRecipient"
        },
        {
          "config": "unsoldRecipient"
        }
      ]
    },
    "hookFlags": 8320,
    "protectedAction": "Rescheduling or cancelling an auction before commitments open; immutable prices/destinations and permissionless bid settlement/refunds",
    "actions": [
      {
        "kind": 45,
        "method": "reschedule",
        "operationTag": "QHOOKS/BATCH/SCHEDULE/1",
        "types": [
          "bytes32",
          "uint64",
          "uint64",
          "uint64"
        ],
        "names": [
          "expectedScheduleHash",
          "commitStart",
          "commitEnd",
          "revealEnd"
        ]
      }
    ],
    "launch": {
      "factory": "controller.deployHook(bytes32)",
      "init": "PoolManager.initialize(PoolKey,uint160)",
      "initializationSender": "currentOwner",
      "initializationPrice": {
        "config": "sqrtPriceX96"
      },
      "funding": "Explicit user-funded call after deployment; no transfer-only funding",
      "beforeInitializeOwnerOnly": true
    },
    "scope": {
      "publicSwapsPerformPQVerification": false,
      "ordinaryTokenTransfersUnchanged": true,
      "lpExitsAvailable": true,
      "opening": "Ordinary pool swaps start after revealEnd or pre-open cancellation; no automatic AMM seeding",
      "clearing": "Uniform clearing price from at most8 immutable levels; marginal bids prorata, rounded-down unsold dust returned only after all revealed bids settle"
    },
    "getterChecks": [
      {
        "on": "controller",
        "signature": "currentOwner()",
        "expected": {
          "input": "owner"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currentPublicKey()",
        "expected": {
          "input": "publicKey"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "manager()",
        "expected": {
          "chain": "poolManager"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency0()",
        "expected": {
          "config": "currency0"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency1()",
        "expected": {
          "config": "currency1"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "poolFee()",
        "expected": {
          "config": "poolFee"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "tickSpacing()",
        "expected": {
          "config": "tickSpacing"
        },
        "phase": "after-deploy"
      },
      {
        "on": "hook",
        "signature": "controller()",
        "expected": {
          "ref": "controller"
        },
        "phase": "after-deploy"
      }
    ],
    "additionalActions": [
      {
        "kind": 45,
        "method": "cancelAuction",
        "operationTag": "QHOOKS/BATCH/CANCEL/1",
        "types": [
          "bytes32"
        ],
        "names": [
          "expectedScheduleHash"
        ]
      }
    ],
    "signerMethod": "signBHookAction",
    "participantActions": [
      {
        "method": "fundInventory",
        "signature": "fundInventory()",
        "fields": [],
        "phase": "not funded and before commitStart",
        "approval": {
          "kind": "ERC20",
          "token": "saleCurrency()",
          "spender": "hook",
          "amountGetter": "saleInventory()"
        }
      },
      {
        "method": "commit",
        "signature": "commit(bytes32,uint256)",
        "fields": [
          {
            "name": "commitment",
            "type": "bytes32"
          },
          {
            "name": "deposit",
            "type": "uint256"
          }
        ],
        "phase": "commitStart <= now < commitEnd",
        "receipt": "Private local bid receipt includes quantity, priceLevel and random salt; keep it to reveal. Lost/unrevealed bids still recover the full quote deposit after revealEnd."
      },
      {
        "method": "reveal",
        "signature": "reveal(uint256,uint256,uint8,bytes32)",
        "fields": [
          {
            "name": "bidId",
            "type": "uint256"
          },
          {
            "name": "quantity",
            "type": "uint256"
          },
          {
            "name": "priceLevel",
            "type": "uint8"
          },
          {
            "name": "salt",
            "type": "bytes32"
          }
        ],
        "phase": "commitEnd <= now < revealEnd"
      },
      {
        "method": "finalize",
        "signature": "finalize()",
        "fields": [],
        "phase": "now >= revealEnd"
      },
      {
        "method": "settleBid",
        "signature": "settleBid(uint256)",
        "fields": [
          {
            "name": "bidId",
            "type": "uint256"
          }
        ],
        "phase": "now >= revealEnd",
        "payout": "Fixed committed bidder sale/refund and immutable seller proceeds; anyone may settle"
      },
      {
        "method": "returnUnsold",
        "signature": "returnUnsold()",
        "fields": [],
        "phase": "all revealed bids settled after revealEnd",
        "payout": "Only immutable unsoldRecipient"
      }
    ]
  },
  "pq-revenue-roster": {
    "schemaVersion": 1,
    "kind": "qhooks-quantum-hook-definition",
    "id": "pq-revenue-roster",
    "template": "pq-revenue-roster",
    "title": "Quantum revenue roster",
    "name": "Quantum revenue roster",
    "controllerContract": "RevenueRosterSlhController",
    "hookContract": "GovernedRevenueRosterHook",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 46,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    },
    "fields": [
      {
        "name": "currency0",
        "label": "Token 0",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "currency1",
        "label": "Token 1",
        "type": "address",
        "abiType": "address",
        "nonzero": true,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "poolFee",
        "label": "Pool LP fee",
        "type": "integer",
        "abiType": "uint24",
        "min": "0",
        "max": "1000000",
        "units": "pips; 10000 = 1%",
        "default": "3000",
        "example": "3000"
      },
      {
        "name": "tickSpacing",
        "label": "Tick spacing",
        "type": "integer",
        "abiType": "int24",
        "min": "1",
        "max": "32767",
        "units": "ticks",
        "default": "60",
        "example": "60"
      },
      {
        "name": "sqrtPriceX96",
        "label": "Starting raw-unit sqrt price",
        "type": "integer",
        "abiType": "uint160",
        "min": "4295128740",
        "max": "1461446703485210103287273052203988822378723970341",
        "units": "Q64.96",
        "default": "79228162514264337593543950336",
        "example": "79228162514264337593543950336"
      },
      {
        "name": "recipientCount",
        "label": "Revenue recipients",
        "type": "integer",
        "abiType": "uint8",
        "min": "2",
        "max": "8",
        "units": "recipients",
        "default": "2",
        "example": "2"
      },
      {
        "name": "recipient0",
        "label": "Recipient 1",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "example": "0x1111111111111111111111111111111111111111"
      },
      {
        "name": "recipient1",
        "label": "Recipient 2",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "",
        "example": "0x2222222222222222222222222222222222222222"
      },
      {
        "name": "recipient2",
        "label": "Recipient 3",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "0x0000000000000000000000000000000000000000",
        "example": "0x0000000000000000000000000000000000000000"
      },
      {
        "name": "recipient3",
        "label": "Recipient 4",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "0x0000000000000000000000000000000000000000",
        "example": "0x0000000000000000000000000000000000000000"
      },
      {
        "name": "recipient4",
        "label": "Recipient 5",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "0x0000000000000000000000000000000000000000",
        "example": "0x0000000000000000000000000000000000000000"
      },
      {
        "name": "recipient5",
        "label": "Recipient 6",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "0x0000000000000000000000000000000000000000",
        "example": "0x0000000000000000000000000000000000000000"
      },
      {
        "name": "recipient6",
        "label": "Recipient 7",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "0x0000000000000000000000000000000000000000",
        "example": "0x0000000000000000000000000000000000000000"
      },
      {
        "name": "recipient7",
        "label": "Recipient 8",
        "type": "address",
        "abiType": "address",
        "nonzero": false,
        "default": "0x0000000000000000000000000000000000000000",
        "example": "0x0000000000000000000000000000000000000000"
      },
      {
        "name": "weight0",
        "label": "Recipient 1 weight",
        "type": "integer",
        "abiType": "uint16",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "3333",
        "example": "3333"
      },
      {
        "name": "weight1",
        "label": "Recipient 2 weight",
        "type": "integer",
        "abiType": "uint16",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "6667",
        "example": "6667"
      },
      {
        "name": "weight2",
        "label": "Recipient 3 weight",
        "type": "integer",
        "abiType": "uint16",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "example": "0"
      },
      {
        "name": "weight3",
        "label": "Recipient 4 weight",
        "type": "integer",
        "abiType": "uint16",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "example": "0"
      },
      {
        "name": "weight4",
        "label": "Recipient 5 weight",
        "type": "integer",
        "abiType": "uint16",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "example": "0"
      },
      {
        "name": "weight5",
        "label": "Recipient 6 weight",
        "type": "integer",
        "abiType": "uint16",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "example": "0"
      },
      {
        "name": "weight6",
        "label": "Recipient 7 weight",
        "type": "integer",
        "abiType": "uint16",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "example": "0"
      },
      {
        "name": "weight7",
        "label": "Recipient 8 weight",
        "type": "integer",
        "abiType": "uint16",
        "min": "0",
        "max": "10000",
        "units": "bps; active weights sum10000",
        "default": "0",
        "example": "0"
      },
      {
        "name": "creatorFeeBps",
        "label": "Immutable executed-swap fee",
        "type": "integer",
        "abiType": "uint16",
        "min": "1",
        "max": "1000",
        "units": "bps; separate from pool LP fee",
        "default": "100",
        "example": "100"
      },
      {
        "name": "minNotice",
        "label": "Future-roster notice",
        "type": "integer",
        "abiType": "uint64",
        "min": "0",
        "max": "18446744073709551615",
        "units": "seconds",
        "default": "3600",
        "example": "3600"
      }
    ],
    "constructor": {
      "types": [
        "address",
        "address",
        "bytes32",
        "address",
        "address",
        "address",
        "uint24",
        "int24",
        "uint256",
        "uint8",
        "address",
        "address",
        "address",
        "address",
        "address",
        "address",
        "address",
        "address",
        "uint16",
        "uint16",
        "uint16",
        "uint16",
        "uint16",
        "uint16",
        "uint16",
        "uint16",
        "uint16",
        "uint64"
      ],
      "refs": [
        {
          "ref": "verifier"
        },
        {
          "input": "owner"
        },
        {
          "input": "publicKey"
        },
        {
          "chain": "poolManager"
        },
        {
          "config": "currency0"
        },
        {
          "config": "currency1"
        },
        {
          "config": "poolFee"
        },
        {
          "config": "tickSpacing"
        },
        {
          "chain": "chainId"
        },
        {
          "config": "recipientCount"
        },
        {
          "config": "recipient0"
        },
        {
          "config": "recipient1"
        },
        {
          "config": "recipient2"
        },
        {
          "config": "recipient3"
        },
        {
          "config": "recipient4"
        },
        {
          "config": "recipient5"
        },
        {
          "config": "recipient6"
        },
        {
          "config": "recipient7"
        },
        {
          "config": "weight0"
        },
        {
          "config": "weight1"
        },
        {
          "config": "weight2"
        },
        {
          "config": "weight3"
        },
        {
          "config": "weight4"
        },
        {
          "config": "weight5"
        },
        {
          "config": "weight6"
        },
        {
          "config": "weight7"
        },
        {
          "config": "creatorFeeBps"
        },
        {
          "config": "minNotice"
        }
      ]
    },
    "hookFlags": 8260,
    "protectedAction": "Scheduling/cancelling a future revenue recipient/weight roster; previously accrued recipient claims cannot be changed",
    "actions": [
      {
        "kind": 46,
        "method": "queueRoster",
        "operationTag": "QHOOKS/ROSTER/QUEUE/1",
        "types": [
          "bytes32",
          "uint8",
          "address",
          "address",
          "address",
          "address",
          "address",
          "address",
          "address",
          "address",
          "uint16",
          "uint16",
          "uint16",
          "uint16",
          "uint16",
          "uint16",
          "uint16",
          "uint16",
          "uint64"
        ],
        "names": [
          "expectedRosterHash",
          "recipientCount",
          "recipient0",
          "recipient1",
          "recipient2",
          "recipient3",
          "recipient4",
          "recipient5",
          "recipient6",
          "recipient7",
          "weight0",
          "weight1",
          "weight2",
          "weight3",
          "weight4",
          "weight5",
          "weight6",
          "weight7",
          "activation"
        ]
      }
    ],
    "launch": {
      "factory": "controller.deployHook(bytes32)",
      "init": "PoolManager.initialize(PoolKey,uint160)",
      "initializationSender": "currentOwner",
      "initializationPrice": {
        "config": "sqrtPriceX96"
      },
      "funding": "None; creator-fee claims accrue only from real executed swaps",
      "beforeInitializeOwnerOnly": true
    },
    "scope": {
      "publicSwapsPerformPQVerification": false,
      "ordinaryTokenTransfersUnchanged": true,
      "lpExitsAvailable": true,
      "protected": "Future roster policy only; recipient claim wallets are not automatically post-quantum vaults"
    },
    "getterChecks": [
      {
        "on": "controller",
        "signature": "currentOwner()",
        "expected": {
          "input": "owner"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currentPublicKey()",
        "expected": {
          "input": "publicKey"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "manager()",
        "expected": {
          "chain": "poolManager"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency0()",
        "expected": {
          "config": "currency0"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "currency1()",
        "expected": {
          "config": "currency1"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "poolFee()",
        "expected": {
          "config": "poolFee"
        },
        "phase": "after-deploy"
      },
      {
        "on": "controller",
        "signature": "tickSpacing()",
        "expected": {
          "config": "tickSpacing"
        },
        "phase": "after-deploy"
      },
      {
        "on": "hook",
        "signature": "controller()",
        "expected": {
          "ref": "controller"
        },
        "phase": "after-deploy"
      }
    ],
    "additionalActions": [
      {
        "kind": 46,
        "method": "cancelRoster",
        "operationTag": "QHOOKS/ROSTER/CANCEL/1",
        "types": [
          "bytes32"
        ],
        "names": [
          "expectedPendingHash"
        ]
      }
    ],
    "signerMethod": "signBHookAction",
    "participantActions": [
      {
        "method": "applyRoster",
        "signature": "applyRoster()",
        "fields": [],
        "phase": "at or after signed pendingActivation"
      },
      {
        "method": "withdrawAccrued",
        "signature": "withdrawAccrued(address,uint256)",
        "fields": [
          {
            "name": "currency",
            "type": "address"
          },
          {
            "name": "amount",
            "type": "uint256"
          }
        ],
        "approval": {
          "kind": "ERC6909",
          "target": "manager",
          "signature": "approve(address,uint256,uint256)",
          "spender": "hook",
          "currencyId": "uint160(currency)",
          "amount": "exact requested amount"
        },
        "payout": "Only caller; removed recipients retain all old earned claims. This ordinary claim route does not turn recipient wallets into PQ vaults."
      }
    ]
  }
};
const freeze=o=>{if(o&&typeof o==="object"){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};freeze(B_DEFINITIONS);

export const MANAGEMENT={
  "cooldown-pq": {
    "template": "cooldown-pq",
    "title": "Trader Cooldown",
    "actionKind": 36,
    "management": {
      "schedule": {
        "signature": "scheduleCooldown(uint256,bytes32,uint32,uint64,(uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xba2f605e",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "bytes32",
            "name": "oldHash"
          },
          {
            "type": "uint32",
            "name": "cooldown"
          },
          {
            "type": "uint64",
            "name": "activateAt"
          },
          {
            "type": "tuple",
            "name": "p",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "execute": {
        "signature": "executeCooldown(uint256,bytes32,uint32,uint64)",
        "selector": "0x4262ff44",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "bytes32",
            "name": "oldHash"
          },
          {
            "type": "uint32",
            "name": "cooldown"
          },
          {
            "type": "uint64",
            "name": "activateAt"
          }
        ]
      },
      "cancel": {
        "signature": "cancelPolicy((uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xf07fff6f",
        "inputs": [
          {
            "type": "tuple",
            "name": "proof",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "discard": {
        "signature": "discardStalePolicy()",
        "selector": "0x2f0d7f84",
        "inputs": []
      },
      "codec": "client/owner-codec.mjs",
      "exactOperationCodec": "client/policies.mjs"
    },
    "checks": [
      {
        "target": "controller",
        "signature": "currentOwner()",
        "returns": "address",
        "expected": {
          "input": "owner"
        }
      },
      {
        "target": "controller",
        "signature": "currentPublicKey()",
        "returns": "bytes32",
        "expected": {
          "input": "publicKey"
        }
      },
      {
        "target": "controller",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "controller",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "controller",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "controller",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "controller",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "minimumNotice()",
        "returns": "uint64",
        "expected": {
          "config": "minimumNotice"
        }
      },
      {
        "target": "controller",
        "signature": "actionKind()",
        "returns": "uint256",
        "expected": {
          "const": 36
        }
      },
      {
        "target": "controller",
        "signature": "hook()",
        "returns": "address",
        "expected": {
          "ref": "hook"
        }
      },
      {
        "target": "controller",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "nextNonce()",
        "returns": "uint256",
        "expected": {
          "const": 0
        }
      },
      {
        "target": "controller",
        "signature": "authEpoch()",
        "returns": "uint256",
        "expected": {
          "const": 1
        }
      },
      {
        "target": "controller",
        "signature": "pendingOperation()",
        "returns": "bytes32",
        "expected": {
          "const": "0x0000000000000000000000000000000000000000000000000000000000000000"
        }
      },
      {
        "target": "hook",
        "signature": "controller()",
        "returns": "address",
        "expected": {
          "ref": "controller"
        }
      },
      {
        "target": "hook",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "router",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "router",
        "signature": "activePayer()",
        "returns": "address",
        "expected": {
          "const": "0x0000000000000000000000000000000000000000"
        }
      },
      {
        "target": "controller",
        "signature": "verifier()",
        "returns": "address",
        "expected": {
          "ref": "verifier"
        }
      },
      {
        "target": "hook",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "hook",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "hook",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "hook",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "hook",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "maximumCooldown()",
        "returns": "uint32",
        "expected": {
          "config": "maximumCooldown"
        }
      },
      {
        "target": "hook",
        "signature": "cooldownSeconds()",
        "returns": "uint32",
        "expected": {
          "config": "initialCooldown"
        }
      },
      {
        "target": "hook",
        "signature": "maximumCooldown()",
        "returns": "uint32",
        "expected": {
          "config": "maximumCooldown"
        }
      },
      {
        "target": "controller",
        "signature": "router()",
        "returns": "address",
        "expected": {
          "ref": "router"
        }
      },
      {
        "target": "hook",
        "signature": "router()",
        "returns": "address",
        "expected": {
          "ref": "router"
        }
      }
    ]
  },
  "oracle-guard-pq": {
    "template": "oracle-guard-pq",
    "title": "Oracle Deviation Guard",
    "actionKind": 33,
    "management": {
      "schedule": {
        "signature": "scheduleOracle(uint256,bytes32,(address,bytes32,uint32,uint16,uint8),uint64,(uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xb6b5df10",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "bytes32",
            "name": "oldHash"
          },
          {
            "type": "tuple",
            "name": "next",
            "components": [
              {
                "type": "address",
                "name": "source"
              },
              {
                "type": "bytes32",
                "name": "codehash"
              },
              {
                "type": "uint32",
                "name": "age"
              },
              {
                "type": "uint16",
                "name": "deviation"
              },
              {
                "type": "uint8",
                "name": "observations"
              }
            ]
          },
          {
            "type": "uint64",
            "name": "activateAt"
          },
          {
            "type": "tuple",
            "name": "p",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "execute": {
        "signature": "executeOracle(uint256,bytes32,(address,bytes32,uint32,uint16,uint8),uint64)",
        "selector": "0xd923c0fa",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "bytes32",
            "name": "oldHash"
          },
          {
            "type": "tuple",
            "name": "next",
            "components": [
              {
                "type": "address",
                "name": "source"
              },
              {
                "type": "bytes32",
                "name": "codehash"
              },
              {
                "type": "uint32",
                "name": "age"
              },
              {
                "type": "uint16",
                "name": "deviation"
              },
              {
                "type": "uint8",
                "name": "observations"
              }
            ]
          },
          {
            "type": "uint64",
            "name": "activateAt"
          }
        ]
      },
      "cancel": {
        "signature": "cancelPolicy((uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xf07fff6f",
        "inputs": [
          {
            "type": "tuple",
            "name": "proof",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "discard": {
        "signature": "discardStalePolicy()",
        "selector": "0x2f0d7f84",
        "inputs": []
      },
      "codec": "client/owner-codec.mjs",
      "exactOperationCodec": "client/policies.mjs"
    },
    "checks": [
      {
        "target": "controller",
        "signature": "currentOwner()",
        "returns": "address",
        "expected": {
          "input": "owner"
        }
      },
      {
        "target": "controller",
        "signature": "currentPublicKey()",
        "returns": "bytes32",
        "expected": {
          "input": "publicKey"
        }
      },
      {
        "target": "controller",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "controller",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "controller",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "controller",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "controller",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "minimumNotice()",
        "returns": "uint64",
        "expected": {
          "config": "minimumNotice"
        }
      },
      {
        "target": "controller",
        "signature": "actionKind()",
        "returns": "uint256",
        "expected": {
          "const": 33
        }
      },
      {
        "target": "controller",
        "signature": "hook()",
        "returns": "address",
        "expected": {
          "ref": "hook"
        }
      },
      {
        "target": "controller",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "nextNonce()",
        "returns": "uint256",
        "expected": {
          "const": 0
        }
      },
      {
        "target": "controller",
        "signature": "authEpoch()",
        "returns": "uint256",
        "expected": {
          "const": 1
        }
      },
      {
        "target": "controller",
        "signature": "pendingOperation()",
        "returns": "bytes32",
        "expected": {
          "const": "0x0000000000000000000000000000000000000000000000000000000000000000"
        }
      },
      {
        "target": "hook",
        "signature": "controller()",
        "returns": "address",
        "expected": {
          "ref": "controller"
        }
      },
      {
        "target": "hook",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "verifier()",
        "returns": "address",
        "expected": {
          "ref": "verifier"
        }
      },
      {
        "target": "hook",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "hook",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "hook",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "hook",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "hook",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "maximumAge()",
        "returns": "uint32",
        "expected": {
          "config": "oracleAgeCeiling"
        }
      },
      {
        "target": "controller",
        "signature": "maximumDeviation()",
        "returns": "uint16",
        "expected": {
          "config": "oracleDeviationCeiling"
        }
      },
      {
        "target": "hook",
        "signature": "source()",
        "returns": "address",
        "expected": {
          "config": "oracleSource"
        }
      },
      {
        "target": "hook",
        "signature": "sourceCodehash()",
        "returns": "bytes32",
        "expected": {
          "config": "oracleCodehash"
        }
      },
      {
        "target": "hook",
        "signature": "maxAge()",
        "returns": "uint32",
        "expected": {
          "config": "oracleMaxAge"
        }
      },
      {
        "target": "hook",
        "signature": "maxDeviationBps()",
        "returns": "uint16",
        "expected": {
          "config": "oracleDeviationBps"
        }
      },
      {
        "target": "hook",
        "signature": "minimumObservations()",
        "returns": "uint8",
        "expected": {
          "config": "oracleObservations"
        }
      },
      {
        "target": "hook",
        "signature": "maximumAge()",
        "returns": "uint32",
        "expected": {
          "config": "oracleAgeCeiling"
        }
      },
      {
        "target": "hook",
        "signature": "maximumDeviationBps()",
        "returns": "uint16",
        "expected": {
          "config": "oracleDeviationCeiling"
        }
      }
    ]
  },
  "trade-size-pq": {
    "template": "trade-size-pq",
    "title": "Trade Size Bounds",
    "actionKind": 31,
    "management": {
      "schedule": {
        "signature": "scheduleCaps(uint256,uint128,uint128,uint128,uint128,uint64,(uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xb8584056",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "uint128",
            "name": "old0"
          },
          {
            "type": "uint128",
            "name": "old1"
          },
          {
            "type": "uint128",
            "name": "next0"
          },
          {
            "type": "uint128",
            "name": "next1"
          },
          {
            "type": "uint64",
            "name": "activateAt"
          },
          {
            "type": "tuple",
            "name": "p",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "execute": {
        "signature": "executeCaps(uint256,uint128,uint128,uint128,uint128,uint64)",
        "selector": "0x290a32e0",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "uint128",
            "name": "old0"
          },
          {
            "type": "uint128",
            "name": "old1"
          },
          {
            "type": "uint128",
            "name": "next0"
          },
          {
            "type": "uint128",
            "name": "next1"
          },
          {
            "type": "uint64",
            "name": "activateAt"
          }
        ]
      },
      "cancel": {
        "signature": "cancelPolicy((uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xf07fff6f",
        "inputs": [
          {
            "type": "tuple",
            "name": "proof",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "discard": {
        "signature": "discardStalePolicy()",
        "selector": "0x2f0d7f84",
        "inputs": []
      },
      "codec": "client/owner-codec.mjs",
      "exactOperationCodec": "client/policies.mjs"
    },
    "checks": [
      {
        "target": "controller",
        "signature": "currentOwner()",
        "returns": "address",
        "expected": {
          "input": "owner"
        }
      },
      {
        "target": "controller",
        "signature": "currentPublicKey()",
        "returns": "bytes32",
        "expected": {
          "input": "publicKey"
        }
      },
      {
        "target": "controller",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "controller",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "controller",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "controller",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "controller",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "minimumNotice()",
        "returns": "uint64",
        "expected": {
          "config": "minimumNotice"
        }
      },
      {
        "target": "controller",
        "signature": "actionKind()",
        "returns": "uint256",
        "expected": {
          "const": 31
        }
      },
      {
        "target": "controller",
        "signature": "hook()",
        "returns": "address",
        "expected": {
          "ref": "hook"
        }
      },
      {
        "target": "controller",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "nextNonce()",
        "returns": "uint256",
        "expected": {
          "const": 0
        }
      },
      {
        "target": "controller",
        "signature": "authEpoch()",
        "returns": "uint256",
        "expected": {
          "const": 1
        }
      },
      {
        "target": "controller",
        "signature": "pendingOperation()",
        "returns": "bytes32",
        "expected": {
          "const": "0x0000000000000000000000000000000000000000000000000000000000000000"
        }
      },
      {
        "target": "hook",
        "signature": "controller()",
        "returns": "address",
        "expected": {
          "ref": "controller"
        }
      },
      {
        "target": "hook",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "verifier()",
        "returns": "address",
        "expected": {
          "ref": "verifier"
        }
      },
      {
        "target": "hook",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "hook",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "hook",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "hook",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "hook",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "maximumCap0()",
        "returns": "uint128",
        "expected": {
          "config": "maximumCap0"
        }
      },
      {
        "target": "controller",
        "signature": "maximumCap1()",
        "returns": "uint128",
        "expected": {
          "config": "maximumCap1"
        }
      },
      {
        "target": "hook",
        "signature": "maxSpecified0()",
        "returns": "uint128",
        "expected": {
          "config": "initialCap0"
        }
      },
      {
        "target": "hook",
        "signature": "maxSpecified1()",
        "returns": "uint128",
        "expected": {
          "config": "initialCap1"
        }
      }
    ]
  },
  "eligibility-pq": {
    "template": "eligibility-pq",
    "title": "Membership Eligibility",
    "actionKind": 34,
    "management": {
      "schedule": {
        "signature": "scheduleRoot(uint256,bytes32,bytes32,bytes32,uint64,(uint256,uint64,uint64,bytes,bytes))",
        "selector": "0x51893265",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "bytes32",
            "name": "oldHash"
          },
          {
            "type": "bytes32",
            "name": "root"
          },
          {
            "type": "bytes32",
            "name": "schema"
          },
          {
            "type": "uint64",
            "name": "activateAt"
          },
          {
            "type": "tuple",
            "name": "p",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "execute": {
        "signature": "executeRoot(uint256,bytes32,bytes32,bytes32,uint64)",
        "selector": "0x9ae7ffcc",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "bytes32",
            "name": "oldHash"
          },
          {
            "type": "bytes32",
            "name": "root"
          },
          {
            "type": "bytes32",
            "name": "schema"
          },
          {
            "type": "uint64",
            "name": "activateAt"
          }
        ]
      },
      "cancel": {
        "signature": "cancelPolicy((uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xf07fff6f",
        "inputs": [
          {
            "type": "tuple",
            "name": "proof",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "discard": {
        "signature": "discardStalePolicy()",
        "selector": "0x2f0d7f84",
        "inputs": []
      },
      "codec": "client/owner-codec.mjs",
      "exactOperationCodec": "client/policies.mjs"
    },
    "checks": [
      {
        "target": "controller",
        "signature": "currentOwner()",
        "returns": "address",
        "expected": {
          "input": "owner"
        }
      },
      {
        "target": "controller",
        "signature": "currentPublicKey()",
        "returns": "bytes32",
        "expected": {
          "input": "publicKey"
        }
      },
      {
        "target": "controller",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "controller",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "controller",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "controller",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "controller",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "minimumNotice()",
        "returns": "uint64",
        "expected": {
          "config": "minimumNotice"
        }
      },
      {
        "target": "controller",
        "signature": "actionKind()",
        "returns": "uint256",
        "expected": {
          "const": 34
        }
      },
      {
        "target": "controller",
        "signature": "hook()",
        "returns": "address",
        "expected": {
          "ref": "hook"
        }
      },
      {
        "target": "controller",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "nextNonce()",
        "returns": "uint256",
        "expected": {
          "const": 0
        }
      },
      {
        "target": "controller",
        "signature": "authEpoch()",
        "returns": "uint256",
        "expected": {
          "const": 1
        }
      },
      {
        "target": "controller",
        "signature": "pendingOperation()",
        "returns": "bytes32",
        "expected": {
          "const": "0x0000000000000000000000000000000000000000000000000000000000000000"
        }
      },
      {
        "target": "hook",
        "signature": "controller()",
        "returns": "address",
        "expected": {
          "ref": "controller"
        }
      },
      {
        "target": "hook",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "router",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "router",
        "signature": "activePayer()",
        "returns": "address",
        "expected": {
          "const": "0x0000000000000000000000000000000000000000"
        }
      },
      {
        "target": "controller",
        "signature": "verifier()",
        "returns": "address",
        "expected": {
          "ref": "verifier"
        }
      },
      {
        "target": "hook",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "hook",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "hook",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "hook",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "hook",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "credentialNamespace()",
        "returns": "bytes32",
        "expected": {
          "config": "credentialNamespace"
        }
      },
      {
        "target": "hook",
        "signature": "root()",
        "returns": "bytes32",
        "expected": {
          "config": "membershipRoot"
        }
      },
      {
        "target": "hook",
        "signature": "schema()",
        "returns": "bytes32",
        "expected": {
          "config": "credentialSchema"
        }
      },
      {
        "target": "hook",
        "signature": "credentialNamespace()",
        "returns": "bytes32",
        "expected": {
          "config": "credentialNamespace"
        }
      },
      {
        "target": "controller",
        "signature": "router()",
        "returns": "address",
        "expected": {
          "ref": "router"
        }
      },
      {
        "target": "hook",
        "signature": "router()",
        "returns": "address",
        "expected": {
          "ref": "router"
        }
      }
    ]
  },
  "trading-calendar-pq": {
    "template": "trading-calendar-pq",
    "title": "Trading Calendar",
    "actionKind": 32,
    "management": {
      "schedule": {
        "signature": "scheduleCalendar(uint256,(uint64,uint64,uint8,uint32,uint32),(uint64,uint64,uint8,uint32,uint32),uint64,(uint256,uint64,uint64,bytes,bytes))",
        "selector": "0x5825c731",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "tuple",
            "name": "oldS",
            "components": [
              {
                "type": "uint64",
                "name": "absoluteStart"
              },
              {
                "type": "uint64",
                "name": "absoluteEnd"
              },
              {
                "type": "uint8",
                "name": "weekdayMask"
              },
              {
                "type": "uint32",
                "name": "dailyStart"
              },
              {
                "type": "uint32",
                "name": "dailyEnd"
              }
            ]
          },
          {
            "type": "tuple",
            "name": "next",
            "components": [
              {
                "type": "uint64",
                "name": "absoluteStart"
              },
              {
                "type": "uint64",
                "name": "absoluteEnd"
              },
              {
                "type": "uint8",
                "name": "weekdayMask"
              },
              {
                "type": "uint32",
                "name": "dailyStart"
              },
              {
                "type": "uint32",
                "name": "dailyEnd"
              }
            ]
          },
          {
            "type": "uint64",
            "name": "activateAt"
          },
          {
            "type": "tuple",
            "name": "p",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "execute": {
        "signature": "executeCalendar(uint256,(uint64,uint64,uint8,uint32,uint32),(uint64,uint64,uint8,uint32,uint32),uint64)",
        "selector": "0x0ad7d18c",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "tuple",
            "name": "oldS",
            "components": [
              {
                "type": "uint64",
                "name": "absoluteStart"
              },
              {
                "type": "uint64",
                "name": "absoluteEnd"
              },
              {
                "type": "uint8",
                "name": "weekdayMask"
              },
              {
                "type": "uint32",
                "name": "dailyStart"
              },
              {
                "type": "uint32",
                "name": "dailyEnd"
              }
            ]
          },
          {
            "type": "tuple",
            "name": "next",
            "components": [
              {
                "type": "uint64",
                "name": "absoluteStart"
              },
              {
                "type": "uint64",
                "name": "absoluteEnd"
              },
              {
                "type": "uint8",
                "name": "weekdayMask"
              },
              {
                "type": "uint32",
                "name": "dailyStart"
              },
              {
                "type": "uint32",
                "name": "dailyEnd"
              }
            ]
          },
          {
            "type": "uint64",
            "name": "activateAt"
          }
        ]
      },
      "cancel": {
        "signature": "cancelPolicy((uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xf07fff6f",
        "inputs": [
          {
            "type": "tuple",
            "name": "proof",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "discard": {
        "signature": "discardStalePolicy()",
        "selector": "0x2f0d7f84",
        "inputs": []
      },
      "codec": "client/owner-codec.mjs",
      "exactOperationCodec": "client/policies.mjs"
    },
    "checks": [
      {
        "target": "controller",
        "signature": "currentOwner()",
        "returns": "address",
        "expected": {
          "input": "owner"
        }
      },
      {
        "target": "controller",
        "signature": "currentPublicKey()",
        "returns": "bytes32",
        "expected": {
          "input": "publicKey"
        }
      },
      {
        "target": "controller",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "controller",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "controller",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "controller",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "controller",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "minimumNotice()",
        "returns": "uint64",
        "expected": {
          "config": "minimumNotice"
        }
      },
      {
        "target": "controller",
        "signature": "actionKind()",
        "returns": "uint256",
        "expected": {
          "const": 32
        }
      },
      {
        "target": "controller",
        "signature": "hook()",
        "returns": "address",
        "expected": {
          "ref": "hook"
        }
      },
      {
        "target": "controller",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "nextNonce()",
        "returns": "uint256",
        "expected": {
          "const": 0
        }
      },
      {
        "target": "controller",
        "signature": "authEpoch()",
        "returns": "uint256",
        "expected": {
          "const": 1
        }
      },
      {
        "target": "controller",
        "signature": "pendingOperation()",
        "returns": "bytes32",
        "expected": {
          "const": "0x0000000000000000000000000000000000000000000000000000000000000000"
        }
      },
      {
        "target": "hook",
        "signature": "controller()",
        "returns": "address",
        "expected": {
          "ref": "controller"
        }
      },
      {
        "target": "hook",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "verifier()",
        "returns": "address",
        "expected": {
          "ref": "verifier"
        }
      },
      {
        "target": "hook",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "hook",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "hook",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "hook",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "hook",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "earliestStart()",
        "returns": "uint64",
        "expected": {
          "config": "earliestStart"
        }
      },
      {
        "target": "controller",
        "signature": "latestEnd()",
        "returns": "uint64",
        "expected": {
          "config": "latestEnd"
        }
      },
      {
        "target": "controller",
        "signature": "minimumOpenSeconds()",
        "returns": "uint32",
        "expected": {
          "config": "minimumOpenSeconds"
        }
      },
      {
        "target": "hook",
        "signature": "currentSchedule()",
        "word": 0,
        "returns": "uint64",
        "expected": {
          "config": "absoluteStart"
        }
      },
      {
        "target": "hook",
        "signature": "currentSchedule()",
        "word": 1,
        "returns": "uint64",
        "expected": {
          "config": "absoluteEnd"
        }
      },
      {
        "target": "hook",
        "signature": "currentSchedule()",
        "word": 2,
        "returns": "uint8",
        "expected": {
          "config": "weekdayMask"
        }
      },
      {
        "target": "hook",
        "signature": "currentSchedule()",
        "word": 3,
        "returns": "uint32",
        "expected": {
          "config": "dailyStart"
        }
      },
      {
        "target": "hook",
        "signature": "currentSchedule()",
        "word": 4,
        "returns": "uint32",
        "expected": {
          "config": "dailyEnd"
        }
      }
    ]
  },
  "liquidity-floor-pq": {
    "template": "liquidity-floor-pq",
    "title": "Expiring Liquidity Floor",
    "actionKind": 35,
    "management": {
      "schedule": {
        "signature": "scheduleFloor(uint256,bytes32,uint128,uint64,uint64,(uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xe844e3fa",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "bytes32",
            "name": "oldHash"
          },
          {
            "type": "uint128",
            "name": "floor"
          },
          {
            "type": "uint64",
            "name": "release"
          },
          {
            "type": "uint64",
            "name": "activateAt"
          },
          {
            "type": "tuple",
            "name": "p",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "execute": {
        "signature": "executeFloor(uint256,bytes32,uint128,uint64,uint64)",
        "selector": "0xd5d70cca",
        "inputs": [
          {
            "type": "uint256",
            "name": "version"
          },
          {
            "type": "bytes32",
            "name": "oldHash"
          },
          {
            "type": "uint128",
            "name": "floor"
          },
          {
            "type": "uint64",
            "name": "release"
          },
          {
            "type": "uint64",
            "name": "activateAt"
          }
        ]
      },
      "cancel": {
        "signature": "cancelPolicy((uint256,uint64,uint64,bytes,bytes))",
        "selector": "0xf07fff6f",
        "inputs": [
          {
            "type": "tuple",
            "name": "proof",
            "components": [
              {
                "type": "uint256",
                "name": "nonce"
              },
              {
                "type": "uint64",
                "name": "validAfter"
              },
              {
                "type": "uint64",
                "name": "validUntil"
              },
              {
                "type": "bytes",
                "name": "wallet"
              },
              {
                "type": "bytes",
                "name": "pq"
              }
            ]
          }
        ]
      },
      "discard": {
        "signature": "discardStalePolicy()",
        "selector": "0x2f0d7f84",
        "inputs": []
      },
      "codec": "client/owner-codec.mjs",
      "exactOperationCodec": "client/policies.mjs"
    },
    "checks": [
      {
        "target": "controller",
        "signature": "currentOwner()",
        "returns": "address",
        "expected": {
          "input": "owner"
        }
      },
      {
        "target": "controller",
        "signature": "currentPublicKey()",
        "returns": "bytes32",
        "expected": {
          "input": "publicKey"
        }
      },
      {
        "target": "controller",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "controller",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "controller",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "controller",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "controller",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "minimumNotice()",
        "returns": "uint64",
        "expected": {
          "config": "minimumNotice"
        }
      },
      {
        "target": "controller",
        "signature": "actionKind()",
        "returns": "uint256",
        "expected": {
          "const": 35
        }
      },
      {
        "target": "controller",
        "signature": "hook()",
        "returns": "address",
        "expected": {
          "ref": "hook"
        }
      },
      {
        "target": "controller",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "nextNonce()",
        "returns": "uint256",
        "expected": {
          "const": 0
        }
      },
      {
        "target": "controller",
        "signature": "authEpoch()",
        "returns": "uint256",
        "expected": {
          "const": 1
        }
      },
      {
        "target": "controller",
        "signature": "pendingOperation()",
        "returns": "bytes32",
        "expected": {
          "const": "0x0000000000000000000000000000000000000000000000000000000000000000"
        }
      },
      {
        "target": "hook",
        "signature": "controller()",
        "returns": "address",
        "expected": {
          "ref": "controller"
        }
      },
      {
        "target": "hook",
        "signature": "poolId()",
        "returns": "bytes32",
        "expected": {
          "ref": "poolId"
        }
      },
      {
        "target": "controller",
        "signature": "verifier()",
        "returns": "address",
        "expected": {
          "ref": "verifier"
        }
      },
      {
        "target": "hook",
        "signature": "manager()",
        "returns": "address",
        "expected": {
          "chain": "poolManager"
        }
      },
      {
        "target": "hook",
        "signature": "currency0()",
        "returns": "address",
        "expected": {
          "config": "currency0"
        }
      },
      {
        "target": "hook",
        "signature": "currency1()",
        "returns": "address",
        "expected": {
          "config": "currency1"
        }
      },
      {
        "target": "hook",
        "signature": "poolFee()",
        "returns": "uint24",
        "expected": {
          "config": "poolFee"
        }
      },
      {
        "target": "hook",
        "signature": "tickSpacing()",
        "returns": "int24",
        "expected": {
          "config": "tickSpacing"
        }
      },
      {
        "target": "controller",
        "signature": "maximumFloor()",
        "returns": "uint128",
        "expected": {
          "config": "maximumFloor"
        }
      },
      {
        "target": "controller",
        "signature": "terminalExitAt()",
        "returns": "uint64",
        "expected": {
          "config": "terminalExitAt"
        }
      },
      {
        "target": "hook",
        "signature": "minimumActiveLiquidity()",
        "returns": "uint128",
        "expected": {
          "config": "initialFloor"
        }
      },
      {
        "target": "hook",
        "signature": "releaseAt()",
        "returns": "uint64",
        "expected": {
          "config": "initialRelease"
        }
      },
      {
        "target": "hook",
        "signature": "maximumFloor()",
        "returns": "uint128",
        "expected": {
          "config": "maximumFloor"
        }
      },
      {
        "target": "hook",
        "signature": "terminalExitAt()",
        "returns": "uint64",
        "expected": {
          "config": "terminalExitAt"
        }
      }
    ]
  },
  "pq-revenue-roster": {
    "template": "pq-revenue-roster",
    "title": "Quantum revenue roster",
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
    "protectedAction": "Scheduling/cancelling a future revenue recipient/weight roster; previously accrued recipient claims cannot be changed",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 46,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    }
  },
  "pq-milestone-vesting": {
    "template": "pq-milestone-vesting",
    "title": "Quantum milestone vesting",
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
    "protectedAction": "Releasing a funded grant only after immutable pool-liquidity/time conditions have vested it, always to the fixed beneficiary",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 44,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    }
  },
  "pq-matched-donations": {
    "template": "pq-matched-donations",
    "title": "Quantum matched donations",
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
    "protectedAction": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 41,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    }
  },
  "pq-lp-reward-epochs": {
    "template": "pq-lp-reward-epochs",
    "title": "Quantum LP reward epochs",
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
    "protectedAction": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 42,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    }
  },
  "pq-batch-auction": {
    "template": "pq-batch-auction",
    "title": "Quantum batch auction controls",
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
    "protectedAction": "Rescheduling or cancelling an auction before commitments open; immutable prices/destinations and permissionless bid settlement/refunds",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 45,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    }
  },
  "pq-swap-rebate-epochs": {
    "template": "pq-swap-rebate-epochs",
    "title": "Quantum swap rebate epochs",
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
    "protectedAction": "Opening a future, prefunded epoch; no early spend reset or revocation of already-earned rewards",
    "auth": {
      "profile": "SLH-DSA-SHA2-128s",
      "family": "GraduationAuthorization",
      "kind": 43,
      "context": "QHOOKS/QGRAD/SLH128S/1",
      "recoveryDelaySeconds": 7776000
    }
  }
};

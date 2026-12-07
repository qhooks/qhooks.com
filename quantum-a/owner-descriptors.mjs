// Generated from accepted compiled ABI; no arbitrary selector input.
export const OWNER_CALLS=Object.freeze({
  "trade-size-pq": {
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
    }
  },
  "trading-calendar-pq": {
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
    }
  },
  "oracle-guard-pq": {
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
    }
  },
  "eligibility-pq": {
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
    }
  },
  "liquidity-floor-pq": {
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
    }
  },
  "cooldown-pq": {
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
    }
  }
});

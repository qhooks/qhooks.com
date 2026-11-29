# QHooks launch and on-chain rules integration

Checked 2026-11-29T15:58:27.529143+00:00. Partner integration notes.

## 1. Launch feed

A public cross-chain launch endpoint already exists:

```http
GET https://qhooks.com/api/v1/launches?chain=4663&limit=200
GET https://qhooks.com/api/v1/launches/4663/0x20429af7ca3b0ce4d99edbaa0693f26c5df05195
```

The list returns `launches`, with `kind: qhooks-simple-launch`, `chainId`, `poolId`, `token`, `creator`, `quote`, `factory`, `blocks`, `key.hooks`, `launchedAt` (Unix seconds), `launchBlock` and `tx`. It also returns names, symbols, metadata and progress. `blocks: null` means this launch has no rules clone. `creator` is the original event creator; it is not necessarily the current creator-role holder. The factory is also the pool hook.

The live list has a maximum of 200 and no cursor or `since` filtering. It can include large inline images. Its `all` response also merges Solana DBC launches, which have another schema. `/api/launchpad` now advertises all eight chains. Its `/api/launchpad/chain/<chainId>` list reads the public token list and returns metadata, not the required creator/factory/blocks/launch-tx fields. The earlier Base-only description is outdated. `/api/news/launches` returned empty `items` and is not the authoritative simple-launch feed.

**Compact candidate, pending release:**

```http
GET https://qhooks.com/api/v1/launches?chain=4663&since=0&limit=100
GET https://qhooks.com/api/v1/launches?chain=all&since=0&limit=100&cursor=<URL-encoded nextCursor>
```

`since` is inclusive Unix seconds. `limit` is 1–200, default 100. `chain` is a live EVM chain ID or `all`. Supplying `since` or `cursor` selects the compact format; `format=partner` also selects it. Repeat the same `chain` and `since` on subsequent pages. `nextCursor: null` ends the page walk. Rows sort by timestamp, chain ID and token address, descending. There are no images or metadata blobs. Existing UI/MCP requests retain their response.

The candidate returns `version`, `kind`, `chain`, `since`, `generatedAt`, `indexCadenceSeconds`, `indexObservedAt`, `indexCoverage`, `launches` and `nextCursor`. Each launch carries the requested identity fields plus `name`, `symbol` and `trade`. `indexObservedAt` and each coverage `observedAt` are milliseconds; launch timestamps are seconds. Null coverage is unknown, not current. This GET reads the existing index only: no RPC, scans, background jobs or schema writes.

**Latency and coverage:** the index runs every five minutes, so HTTP alone cannot promise a Kept page in the first minute. Subscribe to factory `Launched` events for low latency and use HTTP for reconciliation. Keep a block cursor per factory, handle reorgs and overlap backfills. Deduplicate token pages by `(chainId, token)` and pools by `(chainId, poolId)`. Do not advance solely from the newest timestamp: delayed index rows can arrive with older launch times.

Only show “launched on QHooks” after matching a configured factory event and token/pool identity and applying the public-list exclusions. For multi-pool launches, retain every pool event but make one token page. Use the event creator as the launch creator; show current creator-role/payout separately. A trade URL is `https://qhooks.com/l/<chainId>/<token>`. Restrict that mark and link to proven QHooks launches, not all tokens in Discover. Names, symbols and metadata are creator-supplied text: escape them when rendering; they are not evidence of a promise.

## 2. Factories and launch events

These are the live EVM chains in the current registry. Code was read through the QHooks paid RPC proxy. “Pairs v3” is a version of the QHooks launch factory; its pools are Uniswap v4, not Uniswap v3. Solana uses Meteora programs rather than these EVM factories.

| Chain | Family | Factory / pool hook | Start block | Counter | Source check |
|---|---|---|---:|---:|---|
| Base (8453) | simpleLaunchNext | [0xfb5a559886fccba6400cc52905ba3aa4658ba0cc](https://basescan.org/address/0xfb5a559886fccba6400cc52905ba3aa4658ba0cc#code) | 55185578 | 0 | Runtime matched |
| Base (8453) | simpleLaunchClean | [0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc](https://basescan.org/address/0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc#code) | 55351284 | 1 | Runtime matched |
| Base (8453) | simpleLaunchMulti | [0x3fcf7693f799da31134970787f9f35578d0f60cc](https://basescan.org/address/0x3fcf7693f799da31134970787f9f35578d0f60cc#code) | 55793671 | 0 | Runtime matched |
| Base (8453) | saleLaunch | [0x707d79c32bea8f9773a81569fbacc64ab0502044](https://basescan.org/address/0x707d79c32bea8f9773a81569fbacc64ab0502044#code) | 0 | 0 | Runtime matched |
| Robinhood Chain (4663) | simpleLaunch | [0x023623568f41c032ec2f4bba368dbafc123160cc](https://robinhoodchain.blockscout.com/address/0x023623568f41c032ec2f4bba368dbafc123160cc#code) | 108170556 | 2 | Runtime matched |
| Robinhood Chain (4663) | simpleLaunchNext | [0xfb5a559886fccba6400cc52905ba3aa4658ba0cc](https://robinhoodchain.blockscout.com/address/0xfb5a559886fccba6400cc52905ba3aa4658ba0cc#code) | 110156527 | 0 | Runtime matched |
| Robinhood Chain (4663) | simpleLaunchClean | [0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc](https://robinhoodchain.blockscout.com/address/0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc#code) | 110390517 | 8 | Runtime matched |
| Robinhood Chain (4663) | simpleLaunchPairs | [0xefe39a5632212911fe8e3ddcb07f08e5e220e0cc](https://robinhoodchain.blockscout.com/address/0xefe39a5632212911fe8e3ddcb07f08e5e220e0cc#code) | 110831000 | 0 | Runtime matched |
| Robinhood Chain (4663) | simpleLaunchMulti | [0x3fcf7693f799da31134970787f9f35578d0f60cc](https://robinhoodchain.blockscout.com/address/0x3fcf7693f799da31134970787f9f35578d0f60cc#code) | 111223856 | 0 | Runtime matched |
| Robinhood Chain (4663) | saleLaunch | [0x707d79c32bea8f9773a81569fbacc64ab0502044](https://robinhoodchain.blockscout.com/address/0x707d79c32bea8f9773a81569fbacc64ab0502044#code) | 0 | 0 | Runtime matched |
| Ethereum (1) | simpleLaunchClean | [0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc](https://etherscan.io/address/0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc#code) | 26380174 | 0 | Runtime matched |
| Ethereum (1) | simpleLaunchMulti | [0x3fcf7693f799da31134970787f9f35578d0f60cc](https://etherscan.io/address/0x3fcf7693f799da31134970787f9f35578d0f60cc#code) | 26387450 | 0 | Runtime matched |
| Ethereum (1) | saleLaunch | [0x707d79c32bea8f9773a81569fbacc64ab0502044](https://etherscan.io/address/0x707d79c32bea8f9773a81569fbacc64ab0502044#code) | 0 | 0 | Runtime matched |
| Arbitrum One (42161) | simpleLaunchNext | [0xfb5a559886fccba6400cc52905ba3aa4658ba0cc](https://arbiscan.io/address/0xfb5a559886fccba6400cc52905ba3aa4658ba0cc#code) | 522677810 | 0 | Runtime matched |
| Arbitrum One (42161) | simpleLaunchClean | [0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc](https://arbiscan.io/address/0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc#code) | 522799540 | 0 | Runtime matched |
| Arbitrum One (42161) | simpleLaunchMulti | [0x3fcf7693f799da31134970787f9f35578d0f60cc](https://arbiscan.io/address/0x3fcf7693f799da31134970787f9f35578d0f60cc#code) | 523106870 | 0 | Runtime matched |
| Arbitrum One (42161) | saleLaunch | [0x707d79c32bea8f9773a81569fbacc64ab0502044](https://arbiscan.io/address/0x707d79c32bea8f9773a81569fbacc64ab0502044#code) | 0 | 0 | Runtime matched |
| BNB Chain (56) | simpleLaunchNext | [0xfb5a559886fccba6400cc52905ba3aa4658ba0cc](https://bscscan.com/address/0xfb5a559886fccba6400cc52905ba3aa4658ba0cc#code) | 132585433 | 0 | Runtime matched |
| BNB Chain (56) | simpleLaunchClean | [0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc](https://bscscan.com/address/0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc#code) | 132660352 | 0 | Runtime matched |
| BNB Chain (56) | simpleLaunchMulti | [0x3fcf7693f799da31134970787f9f35578d0f60cc](https://bscscan.com/address/0x3fcf7693f799da31134970787f9f35578d0f60cc#code) | 132855010 | 0 | Runtime matched |
| BNB Chain (56) | saleLaunch | [0x707d79c32bea8f9773a81569fbacc64ab0502044](https://bscscan.com/address/0x707d79c32bea8f9773a81569fbacc64ab0502044#code) | 0 | 0 | Runtime matched |
| Elysium (99901) | simpleLaunchNext | [0x8223f9ce8998fb436fc32bdf541cc34d668420cc](https://elysium.kinetiq.xyz/address/0x8223f9ce8998fb436fc32bdf541cc34d668420cc#code) | 3239822 | 1 | UNCONFIRMED source match |
| Elysium (99901) | simpleLaunchClean | [0xc7faaf2e1b01e5e2cae4f967a020b49b290ca0cc](https://elysium.kinetiq.xyz/address/0xc7faaf2e1b01e5e2cae4f967a020b49b290ca0cc#code) | 3539046 | 0 | Runtime matched |
| Elysium (99901) | simpleLaunchMulti | [0x9a9d37bca2e9874a1da1a1bab51f242a9d1ca0cc](https://elysium.kinetiq.xyz/address/0x9a9d37bca2e9874a1da1a1bab51f242a9d1ca0cc#code) | 4331176 | 0 | Runtime matched |
| Elysium (99901) | saleLaunch | [0x707d79c32bea8f9773a81569fbacc64ab0502044](https://elysium.kinetiq.xyz/address/0x707d79c32bea8f9773a81569fbacc64ab0502044#code) | 0 | 0 | Runtime matched |
| Monad (143) | simpleLaunchMulti | [0x0f73962ed759b0abdb92cbecbc3ef2bf462a20cc](https://monadvision.com/address/0x0f73962ed759b0abdb92cbecbc3ef2bf462a20cc#code) | 121245205 | 0 | Runtime matched |

A start block of zero is a registry sentinel, not proof of deployment at genesis. For sale contracts, obtain the deployment block before historical backfill. `launches()` counts pools, not necessarily unique tokens; `saleCount()` counts sales. Full runtime hashes, ABI references and raw proxy receipts are bundled in `PACK.json` and `evidence/`. All matched local factory sources passed 46 compiler-metadata source-hash checks. Source verification is not an audit.

| Event signature | topic0 | Indexed fields, in order |
|---|---|---|
| `Bonded(bytes32,int24)` | `0x8814d8f4c97a690057e2c84624feae7f39849be91a28e77744ab81c0bc910031` | poolId (bytes32) |
| `FirstBuy(bytes32,address,uint256,uint256)` | `0x9084196d11644113cabccb0f6870ae0b492643f10b08cfc2adee6a96e2b94ea2` | poolId (bytes32), buyer (address) |
| `Launched(bytes32,address,address,address,string,string,string,uint8,address,int24,int24,uint256,uint24)` | `0xb3dfc406bd21f3b0e4aec3411c79b38d392ec20d80835e456b24f42bc0ec245f` | poolId (bytes32), token (address), creator (address) |
| `SaleCreated(uint256,address,address,string,string,string,uint8,uint24,uint128,uint128,uint128,uint128,uint128,uint64,uint64)` | `0xf538fc66249e249d104113236b7f508dee45f1443866227691a17b566d2a56d4` | saleId (uint256), creator (address), token (address) |
| `Settled(uint256,address,bytes32,uint256,uint256,uint256,uint256)` | `0x59ea80c86908e44e1707bea86d9e39027e5e667f934912115a702ff4219ea7d7` | saleId (uint256), token (address), poolId (bytes32) |

`Launched` non-indexed fields, in order: `quote, name, symbol, meta, style, blocks, startTick, targetTick, supply, fee`. A sale token exists at `SaleCreated`; it is tradable as a pool only after `Settled`. The simple index includes settled sales. A multi-pool launch emits a `Launched` event per pool. Base example from the clean factory. Complete event ABI inputs are in `PACK.json`.

| Chain | Real launch transaction | Block | Factory |
|---|---|---:|---|
| Robinhood Chain | [0x54f6e7f44efbaad6a5abe8247719dee9598c515f415a3490a43ec089c104969e](https://robinhoodchain.blockscout.com/tx/0x54f6e7f44efbaad6a5abe8247719dee9598c515f415a3490a43ec089c104969e) | 108872832 | `0x023623568f41c032ec2f4bba368dbafc123160cc` |
| Base | [0x98f49b34041c650ac501f9d94940446208d7176e86cf4acaedf037d56a471f26](https://basescan.org/tx/0x98f49b34041c650ac501f9d94940446208d7176e86cf4acaedf037d56a471f26) | 55351364 | `0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc` |
| Elysium | [0x4dda2af358de2cd767de98ce81da8722b6bdaddcb43aef7edd6d56325d082e92](https://elysium.kinetiq.xyz/tx/0x4dda2af358de2cd767de98ce81da8722b6bdaddcb43aef7edd6d56325d082e92) | 3297756 | `0x8223f9ce8998fb436fc32bdf541cc34d668420cc` |

Ethereum, Arbitrum, BNB and Monad: no example is available because the configured simple-family counters are zero; configured sale counters are also zero. This does not assert that unrelated factories have no launches. RH pairs/multi and all configured sale factories also have no launch examples yet.

## 3. Which promises can be marked on-chain

For the simple/clean/next/pairs/multi families, read the real pool key, then call `launchOf(poolId)` on its hook. Follow the returned `blocks` address. Match its runtime or EIP-1167 implementation to reviewed source. Read `config()` and `configHash()`. QSaleLaunch is a separate adapter: use its `SaleCreated`/`Settled` sale ID, `saleOf(saleId)` and `keyOf(saleId)`, not `launchOf`. A bit must be enabled before a block can be shown. Code availability or a catalogue name alone does not prove activation.

For the bytecode-matched QSimpleBlocks implementation below, config, payees and shares are initialized once. `config()` returns the 50-field config tuple, eight payees and eight basis-point shares. `configHash()` is the keccak256 hash of that ABI-encoded return value. Each mask bit is `1 << bit`. All per-wallet guards use `tx.origin`, not an arbitrary wallet field supplied by a front end.

| ID / bit | What it enforces | Exact additional read or event | QHOOKS example |
|---|---|---|---|
| `openDelay` / 0 | Trading reverts until the opening delay ends. | `openDelay, launchTime()` | Off |
| `antiSnipe` / 1 | Early buys pay a decaying charge and share a per-block quote cap. | `guardSeconds, snipeBps, snipeFloorBps, snipeDecay, maxBuyPerBlock; blockBuys(), lastBlockBuys()` | Enabled |
| `walletCap` / 2 | Cumulative buys by tx.origin cannot exceed the configured supply share during the guard. | `guardSeconds, walletCapBps; bought(address), supply()` | Enabled |
| `maxTrade` / 3 | A buy or sell larger than the configured supply share reverts during its window. | `maxTradeBps, maxTradeSeconds; supply()` | Off |
| `cooldown` / 4 | A buyer must wait between buys while the guard is active. | `guardSeconds, cooldownSeconds; lastBuy(address)` | Enabled |
| `holderGate` / 5 | Early buyers must hold the named token or NFT balance; sells are not gated. | `gateToken, gateMin, gateSeconds` | Off |
| `exitClock` / 6 | The sell charge falls with time since the wallet last bought. | `exitTopBps, exitFloorBps, exitHorizon; lastBuy(address), previewRate(bool,address,uint256)` | Off |
| `sandwich` / 7 | A swap reversing the block price move pays a bounded extra charge. | `sandwichMaxBps; poolKey(), manager()` | Enabled |
| `impactFee` / 8 | A swap increasing the block price deviation pays a bounded impact charge. | `impactCeilBps, impactSlope` | Off |
| `stormFee` / 9 | A volatility charge rises and decays within the configured bounds. | `stormFloorBps, stormCeilBps, stormInterval, stormDecay, stormMult; stormRate()` | Off |
| `sessionFee` / 10 | The trade pays the configured US market-session charge. | `regularBps, extendedBps, overnightBps, closedBps; session(uint256), previewRate(bool,address,uint256)` | Off |
| `tax` / 11 | Buys and sells pay configured pool-hook charges; ERC20 transfers are separate. | `buyTaxBps, sellTaxBps, launchTaxBps, taxDecay; previewRate(bool,address,uint256)` | Enabled |
| `sizeTiers` / 12 | The quote amount selects the configured extra charge tier. | `tier1, tier2, tier1Bps, tier2Bps; previewRate(bool,address,uint256)` | Off |
| `autoBurn` / 13 | A configured part of tokens bought is sent to the dead address. | `burnBps; token Transfer event to 0x000000000000000000000000000000000000dEaD` | Off |
| `king` / 14 | The largest qualifying buy wins the funded round pot after settlement. | `kingShareBps, kingRound; kingPot(uint256), kingOf(uint256), kingBest(uint256); KingCrowned(uint256,address,uint256)` | Off |
| `clockPot` / 15 | The last qualifying buyer can receive the funded pot after its timer ends. | `clockShareBps, clockTimer, clockMinBuy; clockPot(), clockLeader(), clockDeadline(); ClockWon(address,uint256)` | Off |
| `buyback` / 16 | A fixed charge share funds permissionless buy-and-burns subject to cooldown, size and price limits. | `buybackShareBps, buybackCooldown, buybackSlipBps, buybackMax; buybackPot(), lastBuyback(); BuybackBurned(uint256,uint256)` | Enabled |
| `referrals` / 17 | A valid hookData referrer receives the configured share of block charges as claimable credit. | `referralShareBps; owed(address), totalOwed(); Claimed(address,uint256)` | Enabled |
| `points` / 18 | Each trader accumulates quote-volume points; points alone promise no payout. | `points(address), totalPoints()` | Enabled |

`previewRate` covers pre-swap charges and size tiers. It excludes the sandwich/impact post-swap charge, which depends on the actual swap path. Simulate a real swap to quote the whole outcome. A buyback pot, game pot or points balance does not guarantee someone will execute the payout transaction or that funds will always be available.

Other names in the app catalogue are separate modules, not additional QSimpleBlocks bits:

| ID | Enforcement location and proof | Limits / mutability |
|---|---|---|
| `payees` | rules clone. The remaining creator bucket is split among the fixed payees and shares. Read: `config() returns address[8] payees and uint16[8] shares; configHash(); Released(address,uint256); release()` | No payee/share setter in the matched rules implementation. VERIFIED for the QHOOKS example. |
| `cashback` | fee router, not pool rules. Trades through the fee router accrue cashback from that router fee. Read: `QFeeRouterV2.CASHBACK_PCT(), HOLDER_BONUS_PCT(), cashback(address,address); router ABI and matched runtime` | Router constants are fixed. Eligibility reads external holder state. This is not enforced for trades bypassing that router. VERIFIED router; NOT an automatic pool-hook promise. |
| `routerReferrals` | fee router, separate from rules bit 17. Referred router trades accrue a router-fee reward. Read: `QFeeRouterV2.REFERRAL_PCT(), referrerOf(address), cashback(address,address)` | Fixed router logic. The first referred-trade relationship is stored; holder/referral reads may consult the previous router. VERIFIED router; distinguish from hook referrals. |
| `revshare` | fixed rules payee -> token/quote staking vault. A named vault payee receives its split, then streams receipts to people staking the launch token. Read: `config() payee/share; vault token(), quote(), DURATION(), totalStaked(), staked(address), stream(uint256), earned(address); Streamed(address,uint256,uint256,uint64)` | Payee split is fixed in the example. Stake balances and reward streams change. Payout/release/sync need transactions. VERIFIED QHOOKS payee plus vault runtime outside constructor immutables and token/quote reads. |
| `lock` | QLocks custody contract, not a rules bit. Only the beneficiary can withdraw vested tokens after the configured notice process. Read: `locksOf(address), get(uint256), vested(uint256), summary(address); Locked/Announced/Withdrawn events from the published ABI` | Beneficiary can transfer its beneficiary role and extend the cliff; withdrawal and notice change state. Do not call every lock permanent. VERIFIED QHOOKS locks and registry runtime hash; inspect each lock. |
| `openingAuction` | separate opening-auction contract plus holderGate composition. The auction contract handles deposits, settlement and refunds; the configured holder gate restricts direct early buys. Read: `config().gateToken == 0xf58ba3c363a3d067fb05f404e3ecbee44e48b2f4 plus gate window; sale(address), depositOf(address,address), auction events` | Auction deposits/settlement/refunds change state. No attachment should be inferred from the app preset name. UNCONFIRMED attachment/runtime for an arbitrary launch; not active on QHOOKS. |
| `floor` | separate reserve/bid-liquidity contract. A funded reserve can bid below the market; it cannot guarantee a price. Read: `No floor bit or floor getter exists in QSimpleBlocks. A specific floor address, verified ABI, reserve balances and position reads are required.` | Depends on the selected floor implementation, its funding and admin/keeper powers. UNCONFIRMED per-launch attachment and setter powers; never badge from the legacy catalogue. |
| `dynfee` | alias to stormFee or a separately selected dynamic-fee hook. The matched storm-fee implementation bounds a volatility charge. Read: `Use stormFee bit 9 and its config fields for this implementation. For a different hook, match its own bytecode and fee bounds.` | QSimpleBlocks bounds are fixed; the computed rate changes with market state. VERIFIED storm-fee mechanism, QHOOKS bit off; generic legacy dynfee attachment UNCONFIRMED. |
| `sale` | QSaleLaunch, separate factory/hook. The sale contract records commitments, settlement or failure, allocations and refunds. Read: `SaleCreated, Committed, Settled, Failed; saleOf(uint256), stateOf(uint256), allocation(uint256,address), keyOf(uint256)` | Sale state changes by its published conditions; creator/payout roles can change under that ABI. It is not a QSimpleBlocks flag. VERIFIED deployed runtime matches local QSaleLaunch artifact; all configured sale counters are zero. |
| `limits` | separate limit/trigger order contracts. Only a separately funded and authorized order can execute under its conditions. Read: `QLimitOrders 0xac64e8395555a09a3d79b20f62ee2b5f2206ebc9: get(uint256), ordersOf(bytes32), ordersBy(address), and order events` | Order owners can create/cancel orders under that contract. An app catalogue entry does not attach orders to every launch. UNCONFIRMED per-launch attachment/runtime in this pack. |
| `arb` | separate recapture executor and keeper. A specific executor constrains its own arbitrage/buyback calls. Read: `Match chains.mjs arbRecapture executor and its full ABI/runtime, execution events and balances. There is no arb flag in QSimpleBlocks.` | Executor/keeper permissions must be checked for that deployment; execution is not guaranteed. UNCONFIRMED enforcement/attachment for an arbitrary launch; no automatic promise. |
| `liquidityLock` | simple factory-owned PoolManager position or a separate Studio escrow. The matched simple factory has no path to withdraw its starting principal. Read: `StateView.getPositionInfo(bytes32,address,int24,int24,bytes32), factory launchOf(bytes32), and matched liquidity/unlock callback source` | LP fees can be collected; payout/creator role can change. Studio escrow/migration uses a different contract. VERIFIED original QHOOKS position; do not generalize to unrelated LPs. |
| `graduation` | simple hook or separate Studio controller. Simple launches mark Bonded at their target; a Studio controller can move liquidity under its policy. Read: `Simple: launchOf(bytes32).bonded, Bonded(bytes32,int24). Studio: phase(), policyState(), bindingHash(), Graduated event.` | The matched simple factory does not migrate its permanent position. Studio policy/admin powers need separate verification. VERIFIED QHOOKS Bonded; generic Studio policy enforcement UNCONFIRMED. |
| `pqClaims` | optional creator-role authorization contract. A configured two-key creator role can require a wallet plus the configured second key. Read: `Read launchOf(bytes32).creator; match that role contract and its key binding/authorization ABI. Zero creator role means role changes are disabled, not two-key enabled.` | Depends on the actual role/key binding. Do not infer it from a newer factory address or an app badge. UNCONFIRMED per-launch two-key attachment in this pack. |
| `noticePeriod` | Studio graduation controller, not QSimpleBlocks. A configured controller delays policy changes until the published notice expires. Read: `noticeSeconds(), policyState(); PolicyAnnounced(bytes32,bytes32,uint256,uint64), PolicyCancelled(bytes32,uint64), PolicyApplied(bytes32,bytes32,uint256)` | Policy can change through the authorized notice process; it is not immutable. UNCONFIRMED controller attachment/runtime for an arbitrary launch; absent from the simple QHOOKS rules. |
| `creatorLpFee` | PoolKey fee and factory launch record. The pool charges the fee recorded in its key under the matched hook logic. Read: `PoolManager Initialize event, real PoolKey, launchOf(bytes32).fee, LaunchFeePolicy source; fee units are ppm` | In the matched simple implementation this launch fee is fixed; payout and role can change separately. VERIFIED QHOOKS 10000 ppm; read each different hook before generalizing. |

Legacy aliases: `antisnipe` means `antiSnipe`; `dynfee` must resolve to a concrete storm/dynamic-fee deployment. The built-in catalogue mentions liquidity lock, graduation and two-key claims. These are not universal: the simple factory holds its launch position permanently and marks it Bonded without migrating it; Studio graduation uses another controller. A two-key creator role is optional on newer factories. Require the actual controller/role/key binding before either badge.

### QHOOKS / WETH on Robinhood Chain

Core hook/rules code, config and role reads were rechecked together at block `125853023` (`0x8990af946c3d6551541def9b39f22d7bcff8dd3ec704c5c91c4992c9a0151c2c`), timestamp `2026-11-29T15:50:12+00:00`. Other attached-module and position reads have their own retrieval times in the receipts.

- Token: `0x20429af7ca3b0ce4d99edbaa0693f26c5df05195`. Pool: `0x007d77e43164a5d7d1251457f47f556c2be7f865942c7ec7a91c3cbbf50e53fe`.
- Hook: [0x023623568f41c032ec2f4bba368dbafc123160cc](https://robinhoodchain.blockscout.com/address/0x023623568f41c032ec2f4bba368dbafc123160cc#code).
- Rules clone: [0xf14965a00bb489b8cddfb31bf7687cc7babc5606](https://robinhoodchain.blockscout.com/address/0xf14965a00bb489b8cddfb31bf7687cc7babc5606#code).
- Clone implementation: [0x0fe8d8fb871f6d949ffe4c3f13d351e1b1ab2e94](https://sourcify.dev/server/v2/contract/4663/0x0fe8d8fb871f6d949ffe4c3f13d351e1b1ab2e94?fields=sources,abi,runtimeBytecode,runtimeMatch).
- `configHash()`: `0x73d2741029b7496ab86ad08f5152f8672014e287790b6246e391715220ebeb37`. Mask `460950`. Clone code is standard 45-byte EIP-1167; hook runtime and rules implementation match their source/build byte for byte.
- Rules `owner()`: `0xaf48a5ab32ef96ee7a72ed6ed4534be1bc928c73`. It can register a construction-time side-pool hook through `addPair()` / `PairAdded(address)`. The matched implementation has no fee/config/payee/share/owner setters. Do not label it ownerless.
- Hook `launchOf(poolId)` currently returns creator-role holder `0x9b1559adc9b9c2dce8a32957f3024f3393ae5bf3` and payout `0x2b1cf7c4071a98a59709166dfa73c7acb7e83e71`. The authorized creator-role holder can call `setCreator(bytes32,address)` and `setPayout(bytes32,address)`; watch `CreatorChanged(bytes32,address,address)` and `PayoutChanged(bytes32,address,address)`. These do not change the rules split.
- Buy/sell base block charges are both `200` bps (2%) now; launch charge is zero. Sandwich maximum is 800 bps. These are pool-hook charges, not ERC20 transfer taxes. The pool LP fee is `10000` ppm (1%); its protocol charge is separately computed by the hook. Do not collapse these different bases into one claimed all-in rate.
- `launchTime()` is `1794103407`. The 600-second anti-snipe/wallet/cooldown guard has elapsed; its configuration remains readable. The snipe decay itself is 15 seconds.
- Remaining creator block revenue is split 7500/2500 between `0xaf48a5ab32ef96ee7a72ed6ed4534be1bc928c73` and staking vault `0x6248098bfa019b9035a21722a86bdee3f6e9b934`. This is a split of the remaining creator bucket, not all trading fees. Buyback and valid referral allocations occur before that split.
- Staking vault `token()` and `quote()` match QHOOKS/WETH. Its runtime matches the local build outside constructor immutable words; the token/quote values were independently read. The split does not automatically pay passive wallet holders.
- The original factory-owned PoolManager position has liquidity `28483958818067390103502` at ticks -887200 to 202200, salt zero. It is not a PositionManager NFT. The matched factory has no principal-removal path; fee collection uses zero liquidity delta.
- Separate QLocks token locks exist. Use each lock record and its beneficiary/notice rules; do not confuse them with permanent launch liquidity. Current lock records are in `PACK.json`.

For a concrete enforcement badge, show the configured rule and bound, its contract link, the check block/time and any active window. Example: “Buy/sell pool-hook base charge: 2%, fixed in this rules clone.” Avoid a blanket “all promises enforced” mark.

## 4. QProof stored-report read

```http
GET https://qhooks.com/api/qproof/latest?chain=robinhood&address=0x20429af7ca3b0ce4d99edbaa0693f26c5df05195&cached_only=1
```

**Use `chain=robinhood`, not `chain=4663`.** The numeric form returned 400 in this check. The human report link is returned as `links.report`; use it rather than constructing a path.

Response fields include `version`, `state`, `subject`, `report`, `verdict` (level, label, reason, flags, counts, evidence), `freshness` (checkedAt, ageSec, block/slot, stale), `keyNumbers`, `keyEvidence`, `notChecked`, `holderRanking`, `poolHooks`, `links`, `checkedAt`, `stale`, `watched`, `queued` and `cachedOnly`. Fields can be absent on a missing report; check state before reading them.

`cached_only=1` is the free, no-key stored-report read. It does not start a scan or queue a refresh. The observed saved and missing responses both had `cachedOnly: true` and `queued: false`. A missing report returned `state: not_checked`, `report: null`. A check listed under `notChecked` was not completed; it must stay unknown, not become a pass. A Clear verdict covers only checks that were read. Keep timestamps and stale status visible.

The captured QHOOKS report was checked at `2026-11-29T13:48:40.021Z`, labelled Clear, already stale at retrieval, with 6 optional checks not read. This is a dated example, not a current safety guarantee.

**Suggested QProof line:** QProof provides a saved token-risk report with check evidence, timestamps and explicit gaps; a missing or unread check stays unknown.

## Integration checklist

1. Watch the RH allowlisted factories for launch events; create a token page after the chosen confirmation policy. Read creator identity from the event. Backfill with overlap and handle removed/reorged logs.
2. Follow hook -> launch record -> rules clone; match bytecode and read enabled config. Show separate contract links for external modules. Do not infer a module from a UI preset.
3. Show the explicitly marked QHooks trade link only on proven QHooks launches.
4. Read the saved QProof report with `cached_only=1`; keep unknown, missing and stale states intact.
5. After the compact feed is released, use its cursor for reconciliation. Preserve the published test/superseded exclusions; a raw factory event is provenance, not permission to promote a retired launch.

Evidence: [structured pack](/partners/launch-integration/PACK.json), [factory code/counters](/partners/launch-integration/evidence/factory-registry-verified.json), [event examples](/partners/launch-integration/evidence/launch-examples.json), [source hash checks](/partners/launch-integration/evidence/source-hash-checks.json), [QHOOKS decoded reads](/partners/launch-integration/evidence/qhooks-example-verified.json), [saved report](/partners/launch-integration/evidence/qproof-qhooks-valid.json), [missing report](/partners/launch-integration/evidence/qproof-missing-valid.json). Raw chain reads were made only through `https://qhooks.com/api/rpc/<chainId>`. No transaction, deployment or message was sent.

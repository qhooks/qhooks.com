---
title: "Token safety checks for your agent"
seo_title: "Token Safety MCP: QProof Checks for Agents | QHooks"
description: >-
  Read stored QProof token safety checks through MCP or A2A. Interpret clear, caution, danger and unknown verdicts, with explicit missing reports and
  report age.
canonical: "https://qhooks.com/agents/guides/token-safety-mcp"
slug: "token-safety-mcp"
date: "2026-11-15"
keywords: ["token safety mcp"]
draft: true
---

# Token safety checks for your agent

Prepared for the signing wallet: the agent's own wallet or yours. No custody. We never hold keys.

`qproof_check` reads the latest stored QProof report for one chain and token. Set `request:false` for a stored read that queues nothing.
If request is omitted, missing evidence or evidence past fifteen minutes can request the scheduled lane. Explicit `request:true` asks that lane.
`state:"queued"` confirms admission and supplies `retryAfter`. Queueing is not completion. The tool does not run an inline scan.
Its name is not a promise of current safety.

## Read through MCP

```sh
curl -sS https://qhooks.com/mcp \
  -H 'Content-Type: application/json' -H 'Accept: application/json' \
  --data '{"jsonrpc":"2.0","id":"qproof-qhooks","method":"tools/call","params":{"name":"qproof_check","arguments":{"chain":"4663","token":"0x20429af7ca3b0ce4d99edbaa0693f26c5df05195","request":false}}}'
```

Actual November 15 response, selected fields from `result.structuredContent`:

```json
{
  "version": 1,
  "state": "ready",
  "subject": {
    "chain": "robinhood",
    "address": "0x20429af7ca3b0ce4d99edbaa0693f26c5df05195"
  },
  "report": {
    "status": "observed",
    "verdict": {
      "level": "clear",
      "headline": "No red flags found",
      "counts": {
        "danger": 0,
        "caution": 0,
        "clear": 7,
        "unknown": 1,
        "info": 6
      }
    },
    "retrievedAt": "2026-11-15T20:02:46.296Z",
    "completedAt": "2026-11-15T20:02:48.697Z",
    "cached": true,
    "ageMs": 4942802
  }
}
```

This report says `clear` while retaining **one unknown check**. Inspect the individual checks and their `required` fields. Do not translate the
headline into “all checks passed” or guaranteed sell execution.

## Interpret the verdict

<table>
<tr><th>`report.verdict.level`</th>
<th>Meaning for an agent</th>
</tr>
<tr><td>`clear`</td>
<td>No flags in the returned covered checks; unknown coverage can remain.</td>
</tr>
<tr><td>`caution`</td>
<td>A warning was reported; show the relevant checks before a user decides.</td>
</tr>
<tr><td>`danger`</td>
<td>Danger signals were reported; stop automatic progression and surface them.</td>
</tr>
<tr><td>`unknown` or an unrecognised value</td>
<td>Insufficient usable evidence; do not infer safety.</td>
</tr>
</table>

A required check with `status:"unknown"`, or a report whose `status` is not `observed`, prevents a clean all-covered interpretation. Preserve optional
unknowns too. A danger check takes precedence over a clear headline.

## Missing reports and report age

<table>
<tr><th>Response</th>
<th>Handling</th>
</tr>
<tr><td>`state:"not_checked"` or `report:null`</td>
<td>No usable stored verdict. Pause and offer [QProof](https://qhooks.com/qproof) for a user-requested fresh check.</td>
</tr>
<tr><td>`state:"queued"`</td>
<td>The scheduled lane accepted the request. A saved report may be present. Show its time and retryAfter; queueing is not completion.</td>
</tr>
<tr><td>`state:"ready"`</td>
<td>A report is available. Still compare the exact subject and its timestamps with your freshness policy.</td>
</tr>
<tr><td>Tool/RPC error or HTTP 429/503</td>
<td>Unavailable evidence, never a clear verdict. Honour Retry-After/backoff; avoid polling loops.</td>
</tr>
</table>

For example, a **caller-chosen ten-minute maximum age** would pause on the captured report above. Compute age from `completedAt`/`retrievedAt` and the
current clock as well as reading `ageMs`; a cached response does not become fresh when fetched again. Missing timestamps are unknown age. No universal
safety TTL is promised.

A response with state checking means the stored read is still loading. Wait for retryAfter before asking again. A requestError means queue admission
was not confirmed. Inspect report age and unknown checks in every state.

## The same read over A2A 1.0

Discover the [live agent card](https://qhooks.com/.well-known/agent-card.json). POST this request to `https://qhooks.com/api/a2a` with `Content-Type:
application/json` and **`A2A-Version: 1.0`**:

```json
{
  "jsonrpc": "2.0",
  "id": "a2a-qproof",
  "method": "SendMessage",
  "params": {
    "message": {
      "messageId": "qhooks-guides-a2a-qproof",
      "role": "ROLE_USER",
      "parts": [
        {
          "mediaType": "application/json",
          "data": {
            "tool": "qproof_check",
            "arguments": {
              "chain": "4663",
              "token": "0x20429af7ca3b0ce4d99edbaa0693f26c5df05195",
              "request": false
            }
          }
        }
      ]
    }
  }
}
```

Read `result.message.parts[0].data.result`; check the outer RPC `error` and the data part's `error:true` first. Our live A2A capture returned the
**same stored envelope** as the MCP example. A2A does not make the report fresh.

Stored token checks currently accept Robinhood Chain, Base, Arbitrum, BNB Chain, Ethereum, Elysium and Solana. Use exact chain/address pairs; preserve
Solana address casing. Unsupported chains must remain unsupported rather than falling back to another network.

Prompt to try: “Read QProof, list warnings and unknown checks, compare the report age with my policy, and stop before any transaction.” [Connect
MCP](/agents/guides/robinhood-chain-mcp) · [skill.md](https://qhooks.com/skill.md).

import {mountLabs} from "/qx-a/pages/labs-workspace.safe9-bd1096a9ef.safe9r2-d2bcd53f4d.session-f06a5047b868.walletpoll-C11B3678.walletloop-5f9d47056eb0.ink-7af516aa-1c43eed227fc.locks2-25a44f6a0e.mjs";
mountLabs({
  "kind": "catalog",
  "title": "Hook Lab",
  "fields": {
    "family": "#qx-lab-catalog select[name=\"template\"]",
    "chain": "#qx-lab-catalog select[name=\"catalogChain\"]",
    "projectName": "#qx-lab-catalog input[name=\"projectName\"]"
  },
  "contexts": [
    {
      "selector": "#lab-form",
      "kind": "creator",
      "fields": {
        "template": "#lab-form [name=\"template\"]",
        "feeBps": "#lab-form [name=\"feeBps\"]",
        "poolFee": "#lab-form [name=\"poolFee\"]",
        "tickSpacing": "#lab-form [name=\"tickSpacing\"]"
      }
    },
    {
      "selector": "#qx-lab-catalog",
      "kind": "catalog",
      "fields": {
        "family": "#qx-lab-catalog select[name=\"template\"]",
        "chain": "#qx-lab-catalog select[name=\"catalogChain\"]",
        "projectName": "#qx-lab-catalog input[name=\"projectName\"]"
      }
    }
  ]
});

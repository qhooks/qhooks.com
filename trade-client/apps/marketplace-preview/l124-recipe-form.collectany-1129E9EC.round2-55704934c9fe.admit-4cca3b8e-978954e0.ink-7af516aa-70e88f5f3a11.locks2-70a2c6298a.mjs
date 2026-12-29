import { normalizeLaunchRecipe } from './l124-launch-recipe.collectany-FEB559E8.round2-d2dcc68037ea.admit-4cca3b8e-c021e81b.ink-7af516aa-2091fcd492f5.locks2-924ed90742.mjs';
import { recipeChain } from './l124-launch-recipe.collectany-FEB559E8.round2-d2dcc68037ea.admit-4cca3b8e-c021e81b.ink-7af516aa-2091fcd492f5.locks2-924ed90742.mjs';
import { launchDraftSummary } from './l124-draft-summary.collectany-A0A84A01.round2-f71b154bd728.admit-4cca3b8e-0c073dfa.ink-7af516aa-47943667ed43.locks2-7675e54fc6.mjs';
import { formatRecipeUnits } from './l124-draft-summary.collectany-A0A84A01.round2-f71b154bd728.admit-4cca3b8e-0c073dfa.ink-7af516aa-47943667ed43.locks2-7675e54fc6.mjs';

export function fillRecipeForm(document, recipe) {
  const normalized = normalizeLaunchRecipe(recipe);
  const chainId = normalized.chainId;
  const fields = normalized.fields;
  for(const [suffix,value]of [['start-tier',fields.startTier||'standard'],['start-steps',fields.startSteps||'0'],['start-usd',fields.startUsd||'']]){const n=document.getElementById('ql-'+suffix);if(n)n.value=value;}

  const suffixes = [
    'chain', 'name', 'symbol', 'decimals', 'supply', 'notice', 'fee',
    'token-funding', 'quote-funding', 'mode', 'threshold', 'destination-fee'
  ];

  for (const suffix of suffixes) {
    const el = document.getElementById('ql-' + suffix);
    if (!el) {
      throw new TypeError(`Missing form element: ql-${suffix}`);
    }
  }

  document.getElementById('ql-chain').value = chainId;
  document.getElementById('ql-name').value = fields.tokenName;
  document.getElementById('ql-symbol').value = fields.symbol;
  document.getElementById('ql-decimals').value = fields.decimals;
  document.getElementById('ql-supply').value = formatRecipeUnits(fields.totalSupply, Number(fields.decimals));
  document.getElementById('ql-notice').value = fields.notice;
  document.getElementById('ql-fee').value = formatRecipeUnits(fields.lpFeePpm, 4);
  document.getElementById('ql-token-funding').value = fields.tokenAmount;
  document.getElementById('ql-quote-funding').value = fields.quoteAmount;
  document.getElementById('ql-mode').value = fields.graduationMode;
  document.getElementById('ql-threshold').value = fields.threshold;
  document.getElementById('ql-destination-fee').value = formatRecipeUnits(fields.destinationFeePpm, 4);

  const thresholdLabel = document.getElementById('ql-threshold-label');
  if (thresholdLabel) {
    thresholdLabel.hidden = fields.graduationMode !== '0';
  }

  return normalized;
}

export function renderRecipeSummary(document, container, recipe) {
  const normalized = normalizeLaunchRecipe(recipe);
  const rows = launchDraftSummary(normalized, recipeChain(normalized.chainId));

  const nodes = [];
  for (const row of rows) {
    const dt = document.createElement('dt');
    dt.textContent = row.label;
    const dd = document.createElement('dd');
    dd.textContent = row.value;
    nodes.push(dt, dd);
  }

  container.replaceChildren(...nodes);
  return rows.length;
}

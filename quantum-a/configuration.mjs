// Pure Worker/browser configuration validation; no keys, RPC or package dependency.
const COMMON={currency0:'address',currency1:'address',poolFee:'uint24',tickSpacing:'int24',minimumNotice:'uint64'};
const SCHEMAS={
 'trade-size-pq':{initialCap0:'uint128',initialCap1:'uint128',maximumCap0:'uint128',maximumCap1:'uint128'},
 'trading-calendar-pq':{absoluteStart:'uint64',absoluteEnd:'uint64',weekdayMask:'uint8',dailyStart:'uint32',dailyEnd:'uint32',earliestStart:'uint64',latestEnd:'uint64',minimumOpenSeconds:'uint32'},
 'oracle-guard-pq':{oracleSource:'address',oracleCodehash:'bytes32',oracleMaxAge:'uint32',oracleDeviationBps:'uint16',oracleObservations:'uint8',oracleAgeCeiling:'uint32',oracleDeviationCeiling:'uint16'},
 'eligibility-pq':{membershipRoot:'bytes32',credentialSchema:'bytes32',credentialNamespace:'bytes32'},
 'liquidity-floor-pq':{initialFloor:'uint128',initialRelease:'uint64',maximumFloor:'uint128',terminalExitAt:'uint64'},
 'cooldown-pq':{initialCooldown:'uint32',maximumCooldown:'uint32'}
};
export function fail(code){throw Object.assign(new TypeError(code),{code});}
export function address(value){if(typeof value!=='string'||!/^0x[0-9a-f]{40}$/i.test(value))fail('invalid_address');return value.toLowerCase();}
export function word(value){if(typeof value!=='string'||!/^0x[0-9a-f]{64}$/i.test(value)||/^0x0+$/i.test(value))fail('invalid_bytes32');return value.toLowerCase();}
export function integer(value,type){
 if(!['string','bigint','number'].includes(typeof value)||typeof value==='number'&&!Number.isSafeInteger(value)||!/^\d+$/.test(String(value)))fail('invalid_integer');
 const n=BigInt(value),m=/^(u?int)(\d+)$/.exec(type);if(!m)fail('unknown_integer_type');const bits=BigInt(m[2]),limit=1n<<(m[1]==='int'?bits-1n:bits);
 if(n>=limit)fail('integer_out_of_range');return n.toString();
}
export function validateConfiguration(template,input,{now=Math.floor(Date.now()/1000)}={}){
 let own=SCHEMAS[template];if(!own||!input||typeof input!=='object'||Array.isArray(input))fail('unknown_template');
 const oracleMode=template==='oracle-guard-pq'?(input.oracleMode??'custom'):null;
 if(oracleMode!==null&&!['custom','chainlink'].includes(oracleMode))fail('unknown_oracle_mode');
 if(oracleMode==='chainlink'){
  own={...own};delete own.oracleSource;delete own.oracleCodehash;
  own={...own,tokenDecimals0:'uint8',tokenDecimals1:'uint8'};
  for(const index of[0,1])Object.assign(own,{['feed'+index]:'address',['feed'+index+'Codehash']:'bytes32',['feed'+index+'Aggregator']:'address',['feed'+index+'AggregatorCodehash']:'bytes32',['feed'+index+'Decimals']:'uint8'});
 }
 const schema={...COMMON,...own,...(Object.hasOwn(input,'oracleMode')?{oracleMode:'choice'}:{})};
 if(Object.keys(input).some(k=>!Object.hasOwn(schema,k))||Object.keys(schema).some(k=>!Object.hasOwn(input,k)))fail('configuration_fields');
 const c=Object.fromEntries(Object.entries(schema).map(([k,t])=>[k,t==='choice'?oracleMode:t==='address'?address(input[k]):t==='bytes32'?(k.endsWith('AggregatorCodehash')&&typeof input[k]==='string'&&/^0x[0-9a-f]{64}$/i.test(input[k])?input[k].toLowerCase():word(input[k])):integer(input[k],t)]));
 if(oracleMode!==null)c.oracleMode=oracleMode;
 const n=k=>BigInt(c[k]);if(BigInt(c.currency0)>=BigInt(c.currency1)||BigInt(c.currency1)===0n)fail('currencies_not_ordered');
 if(n('poolFee')>1_000_000n||n('tickSpacing')<1n||n('tickSpacing')>32767n||n('minimumNotice')<1n)fail('invalid_pool_envelope');
 if(template==='trade-size-pq'&&(n('initialCap0')<1n||n('initialCap1')<1n||n('initialCap0')>n('maximumCap0')||n('initialCap1')>n('maximumCap1')))fail('invalid_trade_caps');
 if(template==='trading-calendar-pq'){
  if(n('absoluteStart')>=n('absoluteEnd')||n('earliestStart')>n('absoluteStart')||n('absoluteEnd')>n('latestEnd')||n('minimumOpenSeconds')<1n||n('minimumOpenSeconds')>86400n||n('absoluteEnd')-n('absoluteStart')<n('minimumOpenSeconds')||n('weekdayMask')>127n)fail('invalid_calendar');
  if(n('weekdayMask')===0n?(n('dailyStart')!==0n||n('dailyEnd')!==0n):(n('dailyStart')>=n('dailyEnd')||n('dailyEnd')>86400n||n('dailyEnd')-n('dailyStart')<n('minimumOpenSeconds')))fail('invalid_daily_window');
 }
 if(template==='oracle-guard-pq'&&((oracleMode==='custom'&&BigInt(c.oracleSource)===0n)||n('oracleMaxAge')<1n||n('oracleMaxAge')>n('oracleAgeCeiling')||n('oracleDeviationBps')>n('oracleDeviationCeiling')||n('oracleDeviationCeiling')>10000n||n('oracleObservations')<1n))fail('invalid_oracle_envelope');

 if(oracleMode==='chainlink'){
  if(n('tokenDecimals0')>18n||n('tokenDecimals1')>18n||n('oracleObservations')!==1n)fail('unsupported_ratio_profile');
  if(BigInt(c.currency0)===0n&&n('tokenDecimals0')!==18n)fail('native_currency_decimals');
  for(const i of[0,1]){const k='feed'+i;if(BigInt(c[k])===0n||n(k+'Decimals')>18n)fail('invalid_feed_pin');const empty=BigInt(c[k+'Aggregator'])===0n;if(empty!==(BigInt(c[k+'AggregatorCodehash'])===0n))fail('incomplete_aggregator_pin');}
 }
 if(template==='liquidity-floor-pq'&&(n('maximumFloor')<1n||n('initialFloor')>n('maximumFloor')||n('initialRelease')>n('terminalExitAt')||n('terminalExitAt')<=BigInt(now)||(n('initialFloor')===0n?n('initialRelease')!==0n:n('initialRelease')<=BigInt(now))))fail('invalid_liquidity_floor');
 if(template==='cooldown-pq'&&(n('maximumCooldown')<1n||n('initialCooldown')>n('maximumCooldown')))fail('invalid_cooldown');
 return Object.freeze(c);
}
export function selectDefinitionMode(definition,config={}){
 if(!definition?.variants)return definition;
 const mode=config[definition.modeField]??definition.defaultMode;
 if(!Object.hasOwn(definition.variants,mode))fail('unknown_definition_mode');
 return Object.freeze({...definition,...definition.variants[mode],selectedMode:mode});
}

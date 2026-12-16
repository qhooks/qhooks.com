import {TEAM_SPLIT_IMPL,readTeam,selector,word,address,words,lc,short} from './qx-token-launch-options.collectany-347F4778.ink-7af516aa-b52d37f27077.mjs';
export const teamTx=(team,action,wallet)=>{
 if(!['claim','claimFor','harvest'].includes(action))throw Error('Unknown team action');
 if(action==='claimFor'&&!team.wallets.includes(address(wallet)))throw Error('Choose a listed wallet');
 return {to:team.split,data:selector(action+(action==='claimFor'?'(address)':'()'))+(action==='claimFor'?word(address(wallet)):''),value:'0x0'};
};
export async function teamBalances(team,rpc){return Promise.all(team.wallets.map(async wallet=>{const owed=words(await rpc('eth_call',[{to:team.split,data:selector('owed(address)')+word(wallet)},'latest']));if(owed.length!==2)throw Error('Could not read both fee amounts');return {wallet,owed:owed.map(String)};}));}
export async function mountTeamCollect(host,launch,io,{impl=TEAM_SPLIT_IMPL,rpc,document:doc=globalThis.document}={}){
 if(!impl)return null;
 const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 let team;try{team=await readTeam(launch,rpc,{impl});}catch(error){
  const box=el('section',null,'qcd-panel qsc'),status=el('p','Team fees could not be read. '+error.message,'qsc-status'),retry=el('button','Retry','qsc-btn');let dead=false,replacement=null;status.setAttribute('role','status');retry.type='button';retry.onclick=async()=>{retry.disabled=true;replacement=await mountTeamCollect(host,launch,io,{impl,rpc,document:doc});if(dead)replacement?.dispose();box.remove();};box.append(status,retry);host.append(box);return {dispose(){dead=true;replacement?.dispose();box.remove();}};
 }
 if(!team)return null;
 const box=el('section',null,'qcd-panel qsc'),status=el('p','','qsc-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 let dead=false,busy=false,turn=0;
 const exact=(raw,decimals,symbol)=>{const n=BigInt(raw);if(!Number.isInteger(decimals))return raw+' raw units '+symbol;const scale=10n**BigInt(decimals),fraction=(n%scale).toString().padStart(decimals,'0').replace(/0+$/,'');return String(n/scale)+(fraction?'.'+fraction:'')+' '+symbol;};
 const buttons=[];
 async function act(action,wallet){if(busy||dead)return;busy=true;buttons.forEach(b=>b.disabled=true);try{
  if(action==='claim'&&!team.wallets.includes(lc(io.address())))throw Error('Connect a listed team wallet');
  await io.send(teamTx(team,action,wallet),s=>{status.textContent=s;});if(await draw())status.textContent='Confirmed. Fee balances refreshed.';
 }catch(e){status.textContent=e.message;}finally{busy=false;buttons.forEach(b=>b.disabled=false);}}
 function button(text,action,wallet){const b=el('button',text,'qsc-btn');b.type='button';b.addEventListener('click',()=>act(action,wallet));buttons.push(b);return b;}
 async function draw(){const mine=++turn;let balances;try{balances=await teamBalances(team,rpc);}catch(e){if(!dead&&mine===turn){status.textContent=e.message;const retry=el('button','Retry','qsc-btn');retry.type='button';retry.onclick=()=>void draw();box.replaceChildren(el('h3','Team fee split','qsc-title'),status,retry);}return false;}
  if(dead||mine!==turn)return;buttons.length=0;
  box.replaceChildren(el('h3','Team fee split','qsc-title'),el('p','Fixed at launch. Each wallet claims its share.','qsc-to'));
  for(const [i,row]of balances.entries()){
   const line=el('div',null,'qsc-to');line.append(el('code',short(row.wallet)),el('span',' · '+team.shares[i]/100+'%'+(i===team.treasury?' · treasury':'')),el('p','Owed: '+exact(row.owed[0],launch.tokenDecimals,launch.symbol||'token')+' + '+exact(row.owed[1],launch.quoteDecimals,launch.quoteSymbol||'quote')));
   if(lc(io.address())===row.wallet)line.append(button('Claim','claim'));
   line.append(button('Pay this wallet','claimFor',row.wallet));box.append(line);
  }
  box.append(button('Harvest','harvest'),status);return true;
 }
 host.append(box);await draw();io.onChange?.(()=>void draw());return {team,dispose(){dead=true;turn++;box.remove();}};
}

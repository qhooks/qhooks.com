// Read-only orientation. This module never clicks the form or changes its values.
const storageKey='qhooks.launch-guide.v1.dismissed';
const steps=[
  {selector:'.cr5-identity',title:'Make it yours',text:'Add your token image, name and ticker. The banner, description and social links below are optional. Choose the chain for this launch before reviewing its options.'},
  {selector:'.co-options',title:'Choose your options',text:'Options are optional. Open a chip to see its settings. Launch kits choose your starting rules; Team buy & rounds has its own expandable panel. Available choices depend on your chain and kit.'},
  {selector:'#cr5-customize',title:'Explore pools & hooks',text:'Expand Pools & hooks when you want to customize. Choose a launch kit and inspect its available pools and rules. Back to launch settings returns you to the options; Review launch returns you to the final panel.'},
  {selector:'.co-launch',title:'Review your launch',text:'Check your selected rules and expand Fee details. First buy is optional. When you are ready, use the form’s Launch button and review the wallet request. This guide does not connect a wallet or launch anything.'}
];
const heading=document.querySelector('.cr5-heading');
if(heading){
  const trigger=document.createElement('button');trigger.type='button';trigger.id='qx-launch-guide-start';trigger.className='qx-guide-start';trigger.textContent='Launch guide';heading.append(trigger);
  const box=document.createElement('aside');box.className='qx-launch-guide';box.setAttribute('aria-labelledby','qx-guide-title');
  box.innerHTML='<div class="qx-guide-top"><span id="qx-guide-count"></span><button type="button" data-guide-close aria-label="Close launch guide">×</button></div><h2 id="qx-guide-title" tabindex="-1"></h2><p id="qx-guide-copy"></p><div class="qx-guide-actions"><button type="button" data-guide-skip>Skip guide</button><button type="button" data-guide-back>Back</button><button type="button" data-guide-next>Next</button></div>';
  let index=-1;
  const available=()=>steps.filter(s=>{const el=document.querySelector(s.selector);return el&&el.getClientRects().length>0;});
  const remember=()=>{try{localStorage.setItem(storageKey,'1');}catch{}};
  const close=()=>{remember();box.remove();index=-1;trigger.focus({preventScroll:true});};
  function show(n){
    const list=available();if(!list.length){close();return;}
    index=Math.max(0,Math.min(n,list.length-1));const step=list[index],target=document.querySelector(step.selector);
    if(!target){close();return;}
    target.before(box);box.querySelector('#qx-guide-count').textContent=`Launch guide · ${index+1} of ${list.length}`;
    box.querySelector('#qx-guide-title').textContent=step.title;box.querySelector('#qx-guide-copy').textContent=step.text;
    box.querySelector('[data-guide-back]').disabled=index===0;box.querySelector('[data-guide-next]').textContent=index===list.length-1?'Finish guide':'Next';
    box.querySelector('#qx-guide-title').focus({preventScroll:true});box.scrollIntoView({block:'start',behavior:'instant'});
  }
  trigger.addEventListener('click',()=>show(0));
  box.querySelector('[data-guide-close]').addEventListener('click',close);box.querySelector('[data-guide-skip]').addEventListener('click',close);
  box.querySelector('[data-guide-back]').addEventListener('click',()=>show(index-1));
  box.querySelector('[data-guide-next]').addEventListener('click',()=>index>=available().length-1?close():show(index+1));
  box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
  // Explicit entry opt-in only; wait for the existing form to become visible.
  // A previous Skip/X/Finish suppresses auto-opening, while replay always works.
  let dismissed=false;try{dismissed=localStorage.getItem(storageKey)==='1';}catch{}
  if(new URLSearchParams(location.search).get('guide')==='1'&&!dismissed){
    const started=Date.now();
    const timer=setInterval(()=>{
      if(index>=0||Date.now()-started>30000){clearInterval(timer);return;}
      if(document.querySelector('#qq-quick')?.getClientRects().length){clearInterval(timer);show(0);}
    },200);
  }
}

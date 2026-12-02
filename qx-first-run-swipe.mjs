// Decorative equivalent of the live ticket's Buy button. No trading actions.
export function firstRunSwipeLabel(amount='25'){
 const value=String(amount);return 'Buy $'+(/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)&&Number(value)>0?value:'25');
}
export function mountFirstRunSwipe(host,{document:doc=host.ownerDocument,window:win=doc.defaultView,amount='25'}={}){
 const make=(tag,className,text)=>{const node=doc.createElement(tag);node.className=className;if(text)node.textContent=text;return node;};
 const root=make('div','qfr-swipe-demo'),caption=make('span','qfr-swipe-caption',firstRunSwipeLabel(amount)),button=make('span','qfr-buy-button',firstRunSwipeLabel(amount));
 root.setAttribute('aria-hidden','true');root.setAttribute('data-qfr-swipe','');root.dataset.phase='ready';caption.hidden=true;root.append(caption,button);host.append(root);
 const motion=win.matchMedia?.('(prefers-reduced-motion: reduce)');let disposed=false,animation=null,frame=null;
 function bought(){if(disposed)return;root.dataset.phase='bought';caption.hidden=false;button.textContent='Bought';animation?.cancel();animation=null;}
 function start(){
  frame=null;if(disposed)return;if(motion?.matches||typeof button.animate!=='function'){bought();return;}
  root.dataset.phase='pressed';
  try{
   animation=button.animate([{transform:'scale(1)',filter:'brightness(1)',offset:0},{transform:'scale(.98)',filter:'brightness(.88)',offset:.5},{transform:'scale(1)',filter:'brightness(1)',offset:1}],{duration:240,delay:150,easing:'cubic-bezier(.2,0,0,1)',iterations:1,fill:'forwards'});
   animation.finished.then(bought,()=>{if(!disposed)bought();});
  }catch{bought();}
 }
 const reduce=()=>{if(motion.matches){if(frame!==null){win.cancelAnimationFrame(frame);frame=null;}bought();}};
 motion?.addEventListener?.('change',reduce);
 if(motion?.matches)bought();else frame=win.requestAnimationFrame(start);
 return Object.freeze({element:root,dispose(){if(disposed)return;disposed=true;if(frame!==null)win.cancelAnimationFrame(frame);animation?.cancel();animation=null;motion?.removeEventListener?.('change',reduce);root.remove();}});
}

// A failed/full-list-incomplete read is never a measurement, including zero.
export function positionsRead(j) {
 return j?.holders?.complete === true;
}
export function positionReadMessage(state) {
 return state === 'exhausted' ? "Couldn't read the positions right now" : "Couldn't read this position, retrying";
}
export function retryPositions({initial,read,paint,alive=()=>true,setTimer=setTimeout,clearTimer=clearTimeout}) {
 const delays=[2000,4000,8000];
 let stopped=false,timer=null,controller=null,tries=0;
 const live=()=>!stopped&&alive();
 function show(value) {
  if(!live())return;
  if(positionsRead(value)){paint(value,'ready',retry);return;}
  paint(value,tries>=delays.length?'exhausted':'retrying',retry);
  if(live()&&tries<delays.length)timer=setTimer(attempt,delays[tries++]);
 }
 async function attempt() {
  timer=null;if(!live())return;
  controller=new AbortController();
  const deadline=setTimer(()=>controller?.abort(),10000);
  let value=null;
  try{value=await read(controller.signal);}catch{}finally{clearTimer(deadline);controller=null;}
  if(live())show(value);
 }
 function retry() {if(!live()||timer!==null||controller)return;tries=0;show(null);}
 show(initial);
 return {retry,stop(){stopped=true;clearTimer(timer);controller?.abort();}};
}

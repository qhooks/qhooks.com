// Query selection is applied before the established L124 recipe binder takes ownership.
import {bindGraduationStudio} from '/trade-client/apps/marketplace-preview/l124-studio-page.collectany-B0BE1A80.round2-4b743e2f61f8.admit-4cca3b8e-de49e744.ink-7af516aa-79b11354bc49.locks2-96c8cc8a70.mjs';
import {selectedLaunchChain} from './l141-lab-export-route.collectany-03681BA0.round2-e17bb54af641.admit-4cca3b8e-b86b2664.ink-7af516aa-06f2da8538c7.locks2-18fe4f5f38.mjs';

export function bindSelectedGraduationStudio({document:d=document,target=window,bind=bindGraduationStudio}={}){
 const select=d.getElementById('ql-chain');
 if(!select)throw new TypeError('Missing recipe chain selector');
 try{select.value=selectedLaunchChain(target.location?.search||'');}catch(error){
  select.disabled=true;for(const id of ['ql-preview','ql-save','ql-restore','ql-download','ql-import','ql-continue','ql-example']){const control=d.getElementById(id);if(control)control.disabled=true;}
  const feedback=d.getElementById('ql-feedback');if(feedback){feedback.textContent=error.message+'; return through the Lab and choose one supported chain.';feedback.dataset.error='true';}
  return Object.freeze({blocked:true,dispose(){}});
 }
 return bind({document:d,target});
}

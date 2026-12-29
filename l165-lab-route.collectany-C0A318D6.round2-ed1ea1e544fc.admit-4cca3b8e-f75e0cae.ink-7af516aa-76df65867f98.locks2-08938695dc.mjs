// Public routing only. Existing family eligibility and chain validation remain authoritative.
import {labExportRoute as legacyRoute,graduationFamilyId} from './l141-lab-export-route.collectany-03681BA0.round2-e17bb54af641.admit-4cca3b8e-b86b2664.ink-7af516aa-06f2da8538c7.locks2-18fe4f5f38.mjs';
export {admittedFamilyIds,launchProfiles,selectedLaunchChain} from './l141-lab-export-route.collectany-03681BA0.round2-e17bb54af641.admit-4cca3b8e-b86b2664.ink-7af516aa-06f2da8538c7.locks2-18fe4f5f38.mjs';

export function labExportRoute(familyId,chainId){
 const route=legacyRoute(familyId,chainId);
 if(familyId!==graduationFamilyId)return route;
 return Object.freeze({...route,builderHref:'/qtoken-studio?chain='+encodeURIComponent(route.chainId),notice:'Configure your '+route.chainName+' token and pool rules, then continue through key backup and launch review in the same Studio.'});
}

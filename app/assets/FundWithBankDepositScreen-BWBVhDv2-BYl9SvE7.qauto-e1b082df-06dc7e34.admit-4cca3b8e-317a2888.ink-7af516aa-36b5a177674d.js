import{r as f,j as t}from"./index-Cw7AnAFb.qauto-e1b082df-74186a75.admit-4cca3b8e-11e0c977.ink-7af516aa-29e36ca9a40f.js";import{Q as F,U as P,bH as $,aq as S,bI as z,N as H,g as v}from"./Privy-rhuwSdot.qauto-e1b082df-57f694a6.admit-4cca3b8e-2d7d249d.ink-7af516aa-4056c8c5eeba.js";import{h as V}from"./CopyableText-CQapvaMr-CghiVrJG.qauto-e1b082df-b2673192.admit-4cca3b8e-db34266b.ink-7af516aa-9f8f498a1200.js";import{n as C}from"./ScreenLayout-B5KIshKq-3tFI8uM9.qauto-e1b082df-e4e33409.admit-4cca3b8e-188ca785.ink-7af516aa-c73e911cb0b6.js";import{t as q}from"./InfoBanner-Cb3p1z12-lJFS07R0.qauto-e1b082df-01171fb2.admit-4cca3b8e-911dd6d1.ink-7af516aa-79d4b62f0da8.js";import{w as M,c as R,p as Y}from"./SelectSourceAsset-BSYldHRK-BiXgTyof.qauto-e1b082df-a44e36c5.admit-4cca3b8e-5ccae537.ink-7af516aa-e6c5093e5455.js";import{c as N}from"./createLucideIcon-gne-0V2j.qauto-e1b082df-b3308247.admit-4cca3b8e-c3f249ff.ink-7af516aa-678b9e3c16a1.js";import{H as K}from"./hourglass-BAFj4nBb.qauto-e1b082df-9145fb56.admit-4cca3b8e-cdd278a1.ink-7af516aa-a51f92262cef.js";import{C as O}from"./check-DzjbEg0_.qauto-e1b082df-7d26d2b2.admit-4cca3b8e-ca0fe4f5.ink-7af516aa-c6a851d711b5.js";import{C as B}from"./circle-x-BYKibEoi.qauto-e1b082df-7d73ddb5.admit-4cca3b8e-be2dc386.ink-7af516aa-20f28b9d5096.js";import"./index.browser-B-wiYkZ_.js";import"./index.browser-OpLoecuz.js";import"./launch-CW89Du_f.qauto-e1b082df-83db40d3.admit-4cca3b8e-4356c364.ink-7af516aa-606d40c11043.js";import"./export-controls-B-0kPvFZ.qauto-e1b082df-78886e42.admit-4cca3b8e-f8ee7d03.ink-7af516aa-6c5ccdf8c8ee.js";import"./copy-B8GbTpnw.qauto-e1b082df-d65aa5b0.admit-4cca3b8e-492454f8.ink-7af516aa-44cc8f2da436.js";import"./ModalFooter-W9Sd_7dV-DWXtm2Ap.qauto-e1b082df-3b2c98bb.admit-4cca3b8e-67be6307.ink-7af516aa-39e5c0ef781b.js";import"./Screen-BqYCWWp8-Bgy2r9Dx.qauto-e1b082df-78ff0366.admit-4cca3b8e-7fad94fc.ink-7af516aa-61baad4d08dd.js";import"./index-CWARkn2w-D66gJT34.qauto-e1b082df-75277690.admit-4cca3b8e-fdf461b4.ink-7af516aa-ee099c2f2e98.js";import"./chevron-down-BNDbHEw4.qauto-e1b082df-61ace263.admit-4cca3b8e-deab4189.ink-7af516aa-5daf5de557dd.js";/**
 * @license lucide-react v0.554.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q=[["path",{d:"m16 11 2 2 4-4",key:"9rsbq5"}],["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",key:"1yyitq"}],["circle",{cx:"9",cy:"7",r:"4",key:"nufk8"}]],X=N("user-check",Q),Z=e=>{try{return e.location.origin}catch{return}},G=({data:e,onClose:a})=>t.jsx(C,{showClose:!0,onClose:a,title:"Initiate bank transfer",subtitle:"Use the details below to complete a bank transfer from your bank.",primaryCta:{label:"Done",onClick:a},watermark:!1,footerText:"Exchange rates and fees are set when you authorize and determine the amount you receive. You'll see the applicable rates and fees for your transaction separately",children:t.jsx(J,{children:(z[e.deposit_instructions.asset]||[]).map(([l,y],h)=>{let p=e.deposit_instructions[l];if(!p||Array.isArray(p))return null;let d=l==="asset"?p.toUpperCase():p,i=d.length>100?`${d.slice(0,9)}...${d.slice(-9)}`:d;return t.jsxs(ee,{children:[t.jsx(te,{children:y}),t.jsx(V,{value:d,includeChildren:H,children:t.jsx(se,{children:i})})]},h)})})});let J=v.ol`
  border-color: var(--privy-color-border-default);
  border-width: 1px;
  border-radius: var(--privy-border-radius-mdlg);
  border-style: solid;
  display: flex;
  flex-direction: column;

  && {
    padding: 0 1rem;
  }
`,ee=v.li`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;

  &:not(:first-of-type) {
    border-top: 1px solid var(--privy-color-border-default);
  }

  & > {
    :nth-child(1) {
      flex-basis: 30%;
    }

    :nth-child(2) {
      flex-basis: 60%;
    }
  }
`,te=v.span`
  color: var(--privy-color-foreground);
  font-kerning: none;
  font-variant-numeric: lining-nums proportional-nums;
  font-feature-settings: 'calt' off;

  /* text-xs/font-regular */
  font-size: 0.75rem;
  font-style: normal;
  font-weight: 400;
  line-height: 1.125rem; /* 150% */

  text-align: left;
  flex-shrink: 0;
`,se=v.span`
  color: var(--privy-color-foreground);
  font-kerning: none;
  font-feature-settings: 'calt' off;

  /* text-sm/font-medium */
  font-size: 0.875rem;
  font-style: normal;
  font-weight: 500;
  line-height: 1.375rem; /* 157.143% */

  text-align: right;
  word-break: break-all;
`;const re=({onClose:e})=>t.jsx(C,{showClose:!0,onClose:e,icon:B,iconVariant:"error",title:"Something went wrong",subtitle:"We couldn't complete account setup. This isn't caused by anything you did.",primaryCta:{label:"Close",onClick:e},watermark:!0}),oe=({onClose:e,reason:a})=>{let l=a?a.charAt(0).toLowerCase()+a.slice(1):void 0;return t.jsx(C,{showClose:!0,onClose:e,icon:B,iconVariant:"error",title:"Identity verification failed",subtitle:l?`We can't complete identity verification because ${l}. Please try again or contact support for assistance.`:"We couldn't verify your identity. Please try again or contact support for assistance.",primaryCta:{label:"Close",onClick:e},watermark:!0})},ae=({onClose:e,email:a})=>t.jsx(C,{showClose:!0,onClose:e,icon:K,title:"Identity verification in progress",subtitle:"We're waiting for Persona to approve your identity verification. This usually takes a few minutes, but may take up to 24 hours.",primaryCta:{label:"Done",onClick:e},watermark:!0,children:t.jsxs(q,{theme:"light",children:["You'll receive an email at ",a," once approved with instructions for completing your deposit."]})}),ne=({onClose:e,onAcceptTerms:a,isLoading:l})=>t.jsx(C,{showClose:!0,onClose:e,icon:X,title:"Verify your identity to continue",subtitle:"Finish verification with Persona — it takes just a few minutes and requires a government ID.",helpText:t.jsxs(t.Fragment,{children:[`This app uses Bridge to securely connect accounts and move funds. By clicking "Accept," you agree to Bridge's`," ",t.jsx("a",{href:"https://www.bridge.xyz/legal",target:"_blank",rel:"noopener noreferrer",children:"Terms of Service"})," ","and"," ",t.jsx("a",{href:"https://www.bridge.xyz/legal/row-privacy-policy/bridge-building-limited",target:"_blank",rel:"noopener noreferrer",children:"Privacy Policy"}),"."]}),primaryCta:{label:"Accept and continue",onClick:a,loading:l},watermark:!0}),ie=({onClose:e})=>t.jsx(C,{showClose:!0,onClose:e,icon:O,iconVariant:"success",title:"Identity verified successfully",subtitle:"We've successfully verified your identity. Now initiate a bank transfer to view instructions.",primaryCta:{label:"Initiate bank transfer",onClick:()=>{},loading:!0},watermark:!0}),le=({opts:e,onClose:a,onBack:l,onEditSourceAsset:y,onSelectAmount:h,isLoading:p})=>t.jsxs(C,{showClose:!0,onClose:a,showBack:!!l,onBack:l,headerTitle:`Buy ${e.destination.asset.toLocaleUpperCase()}`,primaryCta:{label:"Continue",onClick:h,loading:p},watermark:!0,children:[t.jsx(R,{currency:e.source.selectedAsset,inputMode:"decimal",autoFocus:!0}),t.jsx(Y,{selectedAsset:e.source.selectedAsset,onEditSourceAsset:y})]}),ce=({onClose:e,onBack:a,onAcceptTerms:l,onSelectAmount:y,onSelectSource:h,onEditSourceAsset:p,opts:d,state:i,email:w,isLoading:n})=>i.status==="select-amount"?t.jsx(le,{onClose:e,onBack:a,onSelectAmount:y,onEditSourceAsset:p,opts:d,isLoading:n}):i.status==="select-source-asset"?t.jsx(M,{onSelectSource:h,opts:d,isLoading:n}):i.status==="kyc-prompt"?t.jsx(ne,{onClose:e,onAcceptTerms:l,opts:d,isLoading:n}):i.status==="kyc-incomplete"?t.jsx(ae,{onClose:e,email:w}):i.status==="kyc-success"?t.jsx(ie,{onClose:e}):i.status==="kyc-error"?t.jsx(oe,{onClose:e,reason:i.reason}):i.status==="account-details"?t.jsx(G,{onClose:e,data:i.data}):i.status==="create-customer-error"||i.status==="get-customer-error"?t.jsx(re,{onClose:e}):null,Ee={component:()=>{let{user:e}=F(),a=P().data;if(!a?.FundWithBankDepositScreen)throw Error("Missing data");let{onSuccess:l,onFailure:y,onBack:h,opts:p,createOrUpdateCustomer:d,getCustomer:i,getOrCreateVirtualAccount:w}=a.FundWithBankDepositScreen,[n,A]=f.useState(p),[g,s]=f.useState({status:"select-amount"}),[x,c]=f.useState(null),[U,o]=f.useState(!1),b=f.useRef(null),E=f.useCallback(async()=>{let r;o(!0),c(null);try{r=await i({kycRedirectUrl:window.location.origin})}catch(u){if(!u||typeof u!="object"||!("status"in u)||u.status!==404)return s({status:"get-customer-error"}),c(u),void o(!1)}if(!r)try{r=await d({hasAcceptedTerms:!1,kycRedirectUrl:window.location.origin})}catch(u){return s({status:"create-customer-error"}),c(u),void o(!1)}if(!r)return s({status:"create-customer-error"}),c(Error("Unable to create customer")),void o(!1);if(r.status==="not_started"&&r.kyc_url)return s({status:"kyc-prompt",kycUrl:r.kyc_url}),void o(!1);if(r.status==="not_started")return s({status:"get-customer-error"}),c(Error("Unexpected user state")),void o(!1);if(r.status==="rejected")return s({status:"kyc-error",reason:r.rejection_reasons?.[0]?.reason}),c(Error("User KYC rejected.")),void o(!1);if(r.status==="incomplete")return s({status:"kyc-incomplete"}),void o(!1);if(r.status!=="active")return s({status:"get-customer-error"}),c(Error("Unexpected user state")),void o(!1);r.status;try{let u=await w({destination:n.destination,provider:n.provider,source:{asset:n.source.selectedAsset}});s({status:"account-details",data:u})}catch(u){return s({status:"create-customer-error"}),c(u),void o(!1)}},[n]),_=f.useCallback(async()=>{if(c(null),o(!0),g.status!=="kyc-prompt")return c(Error("Unexpected state")),void o(!1);let r=$({location:g.kycUrl});try{await d({hasAcceptedTerms:!0})}catch(m){return r&&!r.closed&&r.close(),s({status:"create-customer-error"}),c(m),void o(!1)}if(!r)return c(Error("Unable to begin kyc flow.")),o(!1),void s({status:"create-customer-error"});b.current=new AbortController;let u=await(async(m,I)=>{let j=await S({operation:async()=>({done:Z(m)===window.location.origin,closed:m.closed}),until:({done:W,closed:D})=>W||D,delay:0,interval:500,attempts:360,signal:I});return j.status==="aborted"?(m.close(),{status:"aborted"}):j.status==="max_attempts"?{status:"timeout"}:j.result.done?(m.close(),{status:"redirected"}):{status:"closed"}})(r,b.current.signal);if(u.status==="aborted")return;if(u.status==="closed")return void o(!1);u.status;let k=await S({operation:()=>i({}),until:m=>m.status==="active"||m.status==="rejected",delay:0,interval:2e3,attempts:60,signal:b.current.signal});if(k.status!=="aborted"){if(k.status==="max_attempts")return s({status:"kyc-incomplete"}),void o(!1);if(k.status,k.result.status==="rejected")return s({status:"kyc-error",reason:k.result.rejection_reasons?.[0]?.reason}),c(Error("User KYC rejected.")),void o(!1);if(k.result.status!=="active")return s({status:"kyc-incomplete"}),void o(!1);r.closed||r.close(),k.result.status;try{s({status:"kyc-success"});let m=await w({destination:n.destination,provider:n.provider,source:{asset:n.source.selectedAsset}});s({status:"account-details",data:m})}catch(m){s({status:"create-customer-error"}),c(m)}finally{o(!1)}}},[s,c,o,d,w,g,n,b]),T=f.useCallback(r=>{s({status:"select-amount"}),A({...n,source:{...n.source,selectedAsset:r}})},[s,A]),L=f.useCallback(()=>{s({status:"select-source-asset"})},[s]);return t.jsx(ce,{onClose:f.useCallback(async()=>{b.current?.abort(),!n.showBackButton||g.status!=="select-amount"&&g.status!=="select-source-asset"?x?y(x):await l():y(Error("User cancelled funding"))},[x,b,y,l,n.showBackButton,g.status]),onBack:h,opts:n,state:g,isLoading:U,email:e.email.address,onAcceptTerms:_,onSelectAmount:E,onSelectSource:T,onEditSourceAsset:L})}};export{Ee as FundWithBankDepositScreen,Ee as default};

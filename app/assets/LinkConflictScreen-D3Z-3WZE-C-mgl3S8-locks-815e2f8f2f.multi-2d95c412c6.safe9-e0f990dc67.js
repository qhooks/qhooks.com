import{r as l,j as e}from"./index-BxXJPL1F-locks-e225442fe5.multi-bb0def6721.safe9-a8adfc5424.js";import{F as S}from"./ExclamationTriangleIcon-C61qViTA-locks-147b1c38ec.multi-d858ce4537.safe9-83ee0e9b95.js";import{F as g}from"./WalletIcon-BJrT2FSE-locks-223aaf1819.multi-c214aed833.safe9-4a7ce20163.js";import{L as j,b as y,f as W,h as w}from"./ModalFooter-W9Sd_7dV-BXPX0seh-locks-c4221e0c31.multi-b4eb27ea56.safe9-3a2450f10b.js";import{f as $,U as E,a as R,g as a}from"./solana-D0iuq09T-locks-f9fd43a3dd.multi-b9496d93c2.safe9-dd53484163.js";import{i as F}from"./StackedContainer-B2vaEl56-A-oCMh8Q-locks-b311ca4358.multi-4db28434da.safe9-66e976a75a.js";import{d as v}from"./Address-jz41Fhgs-Chq5nTkZ-locks-86e14169b5.multi-a9c0ed3901.safe9-69e8339b5a.js";import{e as M}from"./capitalizeFirstLetter-DmLYqXsO-tV1Idewc.js";import{F as z}from"./ExclamationCircleIcon-YH2ChzPH-locks-547b07320f.multi-419a3080dd.safe9-1e97419c95.js";import"./check-DxpoiR4M-locks-1152b280c0.multi-673cf75a5e.safe9-6d978780f7.js";import"./createLucideIcon-DV6z1PB9-locks-5f6f1835f6.multi-c6b6cdfd80.safe9-e2e440137a.js";import"./copy-CCDdRcG_-locks-e25bba042a.multi-cb168d469a.safe9-4fe20e0ecb.js";function L({title:r,titleId:n,...t},i){return l.createElement("svg",Object.assign({xmlns:"http://www.w3.org/2000/svg",fill:"none",viewBox:"0 0 24 24",strokeWidth:1.5,stroke:"currentColor","aria-hidden":"true","data-slot":"icon",ref:i,"aria-labelledby":n},t),r?l.createElement("title",{id:n},r):null,l.createElement("path",{strokeLinecap:"round",strokeLinejoin:"round",d:"M16.5 8.25V6a2.25 2.25 0 0 0-2.25-2.25H6A2.25 2.25 0 0 0 3.75 6v8.25A2.25 2.25 0 0 0 6 16.5h2.25m8.25-8.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-7.5A2.25 2.25 0 0 1 8.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 0 0-2.25 2.25v6"}))}const I=l.forwardRef(L),D=a.span`
  && {
    width: 82px;
    height: 82px;
    border-width: 4px;
    border-style: solid;
    border-color: ${r=>r.color??"var(--privy-color-accent)"};
    border-radius: 50%;
    display: inline-block;
    box-sizing: border-box;
    animation: rotation 1.2s linear infinite;
    transition: border-color 800ms;
  }
`;function U(r){return e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:"24",height:"24",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round",...r,children:[e.jsx("circle",{cx:"12",cy:"12",r:"10"}),e.jsx("line",{x1:"12",x2:"12",y1:"8",y2:"12"}),e.jsx("line",{x1:"12",x2:"12.01",y1:"16",y2:"16"})]})}const b=({onTransfer:r,isTransferring:n,transferSuccess:t})=>e.jsx(y,{...t?{success:!0,children:"Success!"}:{warn:!0,loading:n,onClick:r,children:"Transfer and delete account"}}),T=a.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding-bottom: 16px;
`,f=a.div`
  display: flex;
  flex-direction: column;
  && p {
    font-size: 14px;
  }
  width: 100%;
  gap: 16px;
`,k=a.div`
  display: flex;
  cursor: pointer;
  align-items: center;
  width: 100%;
  border: 1px solid var(--privy-color-foreground-4) !important;
  border-radius: var(--privy-border-radius-md);
  padding: 8px 10px;
  font-size: 14px;
  font-weight: 500;
  gap: 8px;
`,B=a(z)`
  position: relative;
  width: ${({$iconSize:r})=>`${r}px`};
  height: ${({$iconSize:r})=>`${r}px`};
  color: var(--privy-color-foreground-3);
  margin-left: auto;
`,N=a(I)`
  position: relative;
  width: 15px;
  height: 15px;
  color: var(--privy-color-foreground-3);
  margin-left: auto;
`,V=a.ol`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  text-align: left;
`,m=a.li`
  font-size: 14px;
  list-style-type: auto;
  list-style-position: outside;
  margin-left: 1rem;
  margin-bottom: 0.5rem; /* Adjust the margin as needed */

  &:last-child {
    margin-bottom: 0; /* Remove margin from the last item */
  }
`,H=a.div`
  position: relative;
  width: 60px;
  height: 60px;
  margin: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
`;let P=()=>e.jsx(H,{children:e.jsx(B,{$iconSize:60})});const _=({address:r,onClose:n,onRetry:t,onTransfer:i,isTransferring:d,transferSuccess:u})=>{let{defaultChain:s}=R(),o=s.blockExplorers?.default.url??"https://etherscan.io";return e.jsxs(e.Fragment,{children:[e.jsx(j,{onClose:n,backFn:t}),e.jsxs(T,{children:[e.jsx(P,{}),e.jsxs(f,{children:[e.jsx("h3",{children:"Check account assets before transferring"}),e.jsx("p",{children:"Before transferring, ensure there are no assets in the other account. Assets in that account will not transfer automatically and may be lost."}),e.jsxs(V,{children:[e.jsx("p",{children:" To check your balance, you can:"}),e.jsx(m,{children:"Log out and log back into the other account, or "}),e.jsxs(m,{children:["Copy your wallet address and use a"," ",e.jsx("u",{children:e.jsx("a",{target:"_blank",href:o,children:"block explorer"})})," ","to see if the account holds any assets."]})]}),e.jsxs(k,{onClick:()=>navigator.clipboard.writeText(r).catch(console.error),children:[e.jsx(g,{color:"var(--privy-color-foreground)",strokeWidth:2,height:"28px",width:"28px"}),e.jsx(v,{address:r,showCopyIcon:!1}),e.jsx(N,{})]}),e.jsx(b,{onTransfer:i,isTransferring:d,transferSuccess:u})]})]}),e.jsx(w,{})]})},oe={component:()=>{let{initiateAccountTransfer:r,closePrivyModal:n}=$(),{data:t,navigate:i,lastScreen:d,setModalData:u}=E(),[s,o]=l.useState(void 0),[c,C]=l.useState(!1),[h,p]=l.useState(!1),x=async()=>{try{if(!t?.accountTransfer?.nonce||!t?.accountTransfer?.account)throw Error("missing account transfer inputs");p(!0),await r({nonce:t?.accountTransfer?.nonce,account:t?.accountTransfer?.account,accountType:t?.accountTransfer?.linkMethod,externalWalletMetadata:t?.accountTransfer?.externalWalletMetadata,telegramWebAppData:t?.accountTransfer?.telegramWebAppData,telegramAuthResult:t?.accountTransfer?.telegramAuthResult,farcasterEmbeddedAddress:t?.accountTransfer?.farcasterEmbeddedAddress,oAuthUserInfo:t?.accountTransfer?.oAuthUserInfo}),C(!0),p(!1),setTimeout(n,1e3)}catch(A){u({errorModalData:{error:A,previousScreen:d||"LinkConflictScreen"}}),i("ErrorScreen",!0)}};return s?e.jsx(_,{address:s,onClose:n,onRetry:()=>o(void 0),onTransfer:x,isTransferring:h,transferSuccess:c}):e.jsx(q,{onClose:n,onInfo:()=>o(t?.accountTransfer?.embeddedWalletAddress),onContinue:()=>o(t?.accountTransfer?.embeddedWalletAddress),onTransfer:x,isTransferring:h,transferSuccess:c,data:t})}},q=({onClose:r,onContinue:n,onInfo:t,onTransfer:i,transferSuccess:d,isTransferring:u,data:s})=>{if(!s?.accountTransfer?.linkMethod||!s?.accountTransfer?.displayName)return;let o={method:s?.accountTransfer?.linkMethod,handle:s?.accountTransfer?.displayName,disclosedAccount:s?.accountTransfer?.embeddedWalletAddress?{type:"wallet",handle:s?.accountTransfer?.embeddedWalletAddress}:void 0};return e.jsxs(e.Fragment,{children:[e.jsx(j,{closeable:!0}),e.jsxs(T,{children:[e.jsx(F,{children:e.jsxs("div",{children:[e.jsx(D,{color:"var(--privy-color-error)"}),e.jsx(S,{height:38,width:38,stroke:"var(--privy-color-error)"})]})}),e.jsxs(f,{children:[e.jsxs("h3",{children:[function(c){switch(c){case"sms":return"Phone number";case"email":return"Email address";case"siwe":return"Wallet address";case"siws":return"Solana wallet address";case"linkedin":return"LinkedIn profile";case"google":case"apple":case"discord":case"github":case"instagram":case"spotify":case"tiktok":case"line":case"twitch":case"twitter":case"telegram":case"farcaster":return`${M(c.replace("_oauth",""))} profile`;default:return c.startsWith("privy:")?"Cross-app account":c}}(o.method)," is associated with another account"]}),e.jsxs("p",{children:["Do you want to transfer",e.jsx("b",{children:o.handle?` ${o.handle}`:""})," to this account instead? This will delete your other account."]}),e.jsx(O,{onClick:t,disclosedAccount:o.disclosedAccount})]}),e.jsxs(f,{style:{gap:12,marginTop:12},children:[s?.accountTransfer?.embeddedWalletAddress?e.jsx(y,{onClick:n,children:"Continue"}):e.jsx(b,{onTransfer:i,transferSuccess:d,isTransferring:u}),e.jsx(W,{onClick:r,children:"No thanks"})]})]}),e.jsx(w,{})]})};function O({disclosedAccount:r,onClick:n}){return r?e.jsxs(k,{onClick:n,children:[e.jsx(g,{color:"var(--privy-color-foreground)",strokeWidth:2,height:"28px",width:"28px"}),e.jsx(v,{address:r.handle,showCopyIcon:!1}),e.jsx(U,{width:15,height:15,color:"var(--privy-color-foreground-3)",style:{marginLeft:"auto"}})]}):null}export{oe as LinkConflictScreen,q as LinkConflictScreenView,oe as default};

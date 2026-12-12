import{r as a,j as e}from"./index-CNXn-Y1R.qtoken-adbff89f0b-92d0ac2a.js";import{F as E}from"./ShieldCheckIcon-DEi39ksk.qtoken-adbff89f0b-13856a34.js";import{Q as T,b as U,U as _,aX as F,aY as I,aE as W,g as u,v as H}from"./Privy-CEeZ_WUr.qtoken-adbff89f0b-3580a85b.js";import{b as N}from"./ModalFooter-W9Sd_7dV-CiteFQmz.qtoken-adbff89f0b-9aa69098.js";import{l as O}from"./Layouts-CaU-iybi-sUqtm7_6.qtoken-adbff89f0b-5546d111.js";import{g as V,h as z,y as K,w as M,k as Y}from"./shared-DHGjyjF2-GmUFryFx.qtoken-adbff89f0b-d60ede66.js";import{w as s}from"./Screen-BqYCWWp8-4KIN4QnB.qtoken-adbff89f0b-244b0265.js";import"./index.browser-B-wiYkZ_.js";import"./index.browser-OpLoecuz.js";import"./launch-BAHYDvEg.qtoken-adbff89f0b-b3013c0d.js";import"./export-controls-CbZxOGfV.qtoken-adbff89f0b-9a31bba2.js";import"./index-CWARkn2w-BjHORBL9.qtoken-adbff89f0b-f46a97e3.js";const ie={component:()=>{let[o,h]=a.useState(!0),{authenticated:p,user:g}=T(),{walletProxy:m,closePrivyModal:y,createAnalyticsEvent:v,client:j}=U(),{navigate:b,data:k,onUserCloseViaDialogOrKeybindRef:C}=_(),[l,A]=a.useState(void 0),[x,n]=a.useState(""),[d,f]=a.useState(!1),{entropyId:c,entropyIdVerifier:S,onCompleteNavigateTo:w,onSuccess:P,onFailure:R}=k.recoverWallet,i=(r="User exited before their wallet could be recovered")=>{y({shouldCallAuthOnSuccess:!1}),R(typeof r=="string"?new W(r):r)};return C.current=i,a.useEffect(()=>{if(!p)return i("User must be authenticated and have a Privy wallet before it can be recovered")},[p]),e.jsxs(s,{children:[e.jsx(s.Header,{icon:E,title:"Enter your password",subtitle:"Please provision your account on this new device. To continue, enter your recovery password.",showClose:!0,onClose:i}),e.jsx(s.Body,{children:e.jsx(B,{children:e.jsxs("div",{children:[e.jsxs(V,{children:[e.jsx(z,{type:o?"password":"text",onChange:r=>(t=>{t&&A(t)})(r.target.value),disabled:d,style:{paddingRight:"2.3rem"}}),e.jsx(K,{style:{right:"0.75rem"},children:o?e.jsx(M,{onClick:()=>h(!1)}):e.jsx(Y,{onClick:()=>h(!0)})})]}),!!x&&e.jsx(D,{children:x})]})})}),e.jsxs(s.Footer,{children:[e.jsx(s.HelpText,{children:e.jsxs(O,{children:[e.jsx("h4",{children:"Why is this necessary?"}),e.jsx("p",{children:"You previously set a password for this wallet. This helps ensure only you can access it"})]})}),e.jsx(s.Actions,{children:e.jsx(Q,{loading:d||!m,disabled:!l,onClick:async()=>{f(!0);let r=await j.getAccessToken(),t=F(g,c);if(!r||!t||l===null)return i("User must be authenticated and have a Privy wallet before it can be recovered");try{v({eventName:"embedded_wallet_recovery_started",payload:{walletAddress:t.address}}),await m?.recover({accessToken:r,entropyId:c,entropyIdVerifier:S,recoveryPassword:l}),n(""),w?b(w):y({shouldCallAuthOnSuccess:!1}),P?.(t),v({eventName:"embedded_wallet_recovery_completed",payload:{walletAddress:t.address}})}catch($){I($)?n("Invalid recovery password, please try again."):n("An error has occurred, please try again.")}finally{f(!1)}},$hideAnimations:!c&&d,children:"Recover your account"})}),e.jsx(s.Watermark,{})]})]})}};let B=u.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`,D=u.div`
  line-height: 20px;
  height: 20px;
  font-size: 13px;
  color: var(--privy-color-error);
  text-align: left;
  margin-top: 0.5rem;
`,Q=u(N)`
  ${({$hideAnimations:o})=>o&&H`
      && {
        /* Remove animations because the recoverWallet task on the iframe partially
           blocks the renderer, so the animation stutters and doesn't look good */
        transition: none;
      }
    `}
`;export{ie as PasswordRecoveryScreen,ie as default};

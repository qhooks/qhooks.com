import{r as a,j as e}from"./index-VehffC12-locks-6c468b3a90.safe9-978ee85487.js";import{F as E}from"./ShieldCheckIcon-zegXJ3_k-locks-6a084eeb21.safe9-f7e141b066.js";import{Q as T,b as U,U as _,aX as F,aY as I,aE as W,g as u,v as H}from"./Privy-C0SaEcf6-locks-dce0b0a25c.safe9-92218815c1.js";import{b as N}from"./ModalFooter-W9Sd_7dV-CjtQoIc--locks-2857c56866.safe9-2d9e2af3b2.js";import{l as O}from"./Layouts-CaU-iybi-DWwsrAoq-locks-18a96d8a4e.safe9-2120c6f7cc.js";import{g as V,h as z,y as K,w as M,k as Y}from"./shared-DHGjyjF2-BijVRGWM-locks-121f3fd804.safe9-c79cb143e5.js";import{w as s}from"./Screen-BqYCWWp8-wNVyVW7X-locks-99b0cdfe65.safe9-3958943b1e.js";import"./launch-BZBssSBR-locks-e44fb5da8b.safe9-651a9677ce.js";import"./index-CWARkn2w-BTPpWT4Z-locks-2f5f31fe95.safe9-6083665a82.js";const se={component:()=>{let[o,h]=a.useState(!0),{authenticated:p,user:g}=T(),{walletProxy:y,closePrivyModal:m,createAnalyticsEvent:v,client:j}=U(),{navigate:b,data:k,onUserCloseViaDialogOrKeybindRef:C}=_(),[l,A]=a.useState(void 0),[x,n]=a.useState(""),[d,f]=a.useState(!1),{entropyId:c,entropyIdVerifier:S,onCompleteNavigateTo:w,onSuccess:P,onFailure:R}=k.recoverWallet,i=(r="User exited before their wallet could be recovered")=>{m({shouldCallAuthOnSuccess:!1}),R(typeof r=="string"?new W(r):r)};return C.current=i,a.useEffect(()=>{if(!p)return i("User must be authenticated and have a Privy wallet before it can be recovered")},[p]),e.jsxs(s,{children:[e.jsx(s.Header,{icon:E,title:"Enter your password",subtitle:"Please provision your account on this new device. To continue, enter your recovery password.",showClose:!0,onClose:i}),e.jsx(s.Body,{children:e.jsx(B,{children:e.jsxs("div",{children:[e.jsxs(V,{children:[e.jsx(z,{type:o?"password":"text",onChange:r=>(t=>{t&&A(t)})(r.target.value),disabled:d,style:{paddingRight:"2.3rem"}}),e.jsx(K,{style:{right:"0.75rem"},children:o?e.jsx(M,{onClick:()=>h(!1)}):e.jsx(Y,{onClick:()=>h(!0)})})]}),!!x&&e.jsx(D,{children:x})]})})}),e.jsxs(s.Footer,{children:[e.jsx(s.HelpText,{children:e.jsxs(O,{children:[e.jsx("h4",{children:"Why is this necessary?"}),e.jsx("p",{children:"You previously set a password for this wallet. This helps ensure only you can access it"})]})}),e.jsx(s.Actions,{children:e.jsx(Q,{loading:d||!y,disabled:!l,onClick:async()=>{f(!0);let r=await j.getAccessToken(),t=F(g,c);if(!r||!t||l===null)return i("User must be authenticated and have a Privy wallet before it can be recovered");try{v({eventName:"embedded_wallet_recovery_started",payload:{walletAddress:t.address}}),await y?.recover({accessToken:r,entropyId:c,entropyIdVerifier:S,recoveryPassword:l}),n(""),w?b(w):m({shouldCallAuthOnSuccess:!1}),P?.(t),v({eventName:"embedded_wallet_recovery_completed",payload:{walletAddress:t.address}})}catch($){I($)?n("Invalid recovery password, please try again."):n("An error has occurred, please try again.")}finally{f(!1)}},$hideAnimations:!c&&d,children:"Recover your account"})}),e.jsx(s.Watermark,{})]})]})}};let B=u.div`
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
`;export{se as PasswordRecoveryScreen,se as default};

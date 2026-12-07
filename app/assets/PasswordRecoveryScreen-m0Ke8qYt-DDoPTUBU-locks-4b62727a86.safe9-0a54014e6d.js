import{r as a,j as e}from"./index-glCxOzuh-locks-9668424cf6.safe9-20b2bec7c5.js";import{F as E}from"./ShieldCheckIcon-BqDw9Qos-locks-eb057d3886.safe9-fd8a80cac1.js";import{Q as T,b as U,U as _,aX as F,aY as I,aE as W,g as u,v as H}from"./Privy-CguE7LLf-locks-c118b5d82c.safe9-e78176990e.js";import{b as N}from"./ModalFooter-W9Sd_7dV-DWHXyE6K-locks-4a3f4619f1.safe9-98ecd6c99a.js";import{l as O}from"./Layouts-CaU-iybi-DiUWLKYA-locks-2f0779637c.safe9-9960c44e51.js";import{g as V,h as z,y as K,w as M,k as Y}from"./shared-DHGjyjF2-Dy0rYgtI-locks-930ef4ae57.safe9-fefcf04b08.js";import{w as s}from"./Screen-BqYCWWp8-URlDUtsl-locks-25ef85cbe2.safe9-7f079bf238.js";import"./launch-CVotDief-locks-011254dce9.safe9-68487648e4.js";import"./index-CWARkn2w-QVwjclh0-locks-d149bf9fce.safe9-dc36a8184f.js";const se={component:()=>{let[o,h]=a.useState(!0),{authenticated:p,user:g}=T(),{walletProxy:y,closePrivyModal:m,createAnalyticsEvent:v,client:j}=U(),{navigate:b,data:k,onUserCloseViaDialogOrKeybindRef:C}=_(),[l,A]=a.useState(void 0),[x,n]=a.useState(""),[d,f]=a.useState(!1),{entropyId:c,entropyIdVerifier:S,onCompleteNavigateTo:w,onSuccess:P,onFailure:R}=k.recoverWallet,i=(r="User exited before their wallet could be recovered")=>{m({shouldCallAuthOnSuccess:!1}),R(typeof r=="string"?new W(r):r)};return C.current=i,a.useEffect(()=>{if(!p)return i("User must be authenticated and have a Privy wallet before it can be recovered")},[p]),e.jsxs(s,{children:[e.jsx(s.Header,{icon:E,title:"Enter your password",subtitle:"Please provision your account on this new device. To continue, enter your recovery password.",showClose:!0,onClose:i}),e.jsx(s.Body,{children:e.jsx(B,{children:e.jsxs("div",{children:[e.jsxs(V,{children:[e.jsx(z,{type:o?"password":"text",onChange:r=>(t=>{t&&A(t)})(r.target.value),disabled:d,style:{paddingRight:"2.3rem"}}),e.jsx(K,{style:{right:"0.75rem"},children:o?e.jsx(M,{onClick:()=>h(!1)}):e.jsx(Y,{onClick:()=>h(!0)})})]}),!!x&&e.jsx(D,{children:x})]})})}),e.jsxs(s.Footer,{children:[e.jsx(s.HelpText,{children:e.jsxs(O,{children:[e.jsx("h4",{children:"Why is this necessary?"}),e.jsx("p",{children:"You previously set a password for this wallet. This helps ensure only you can access it"})]})}),e.jsx(s.Actions,{children:e.jsx(Q,{loading:d||!y,disabled:!l,onClick:async()=>{f(!0);let r=await j.getAccessToken(),t=F(g,c);if(!r||!t||l===null)return i("User must be authenticated and have a Privy wallet before it can be recovered");try{v({eventName:"embedded_wallet_recovery_started",payload:{walletAddress:t.address}}),await y?.recover({accessToken:r,entropyId:c,entropyIdVerifier:S,recoveryPassword:l}),n(""),w?b(w):m({shouldCallAuthOnSuccess:!1}),P?.(t),v({eventName:"embedded_wallet_recovery_completed",payload:{walletAddress:t.address}})}catch($){I($)?n("Invalid recovery password, please try again."):n("An error has occurred, please try again.")}finally{f(!1)}},$hideAnimations:!c&&d,children:"Recover your account"})}),e.jsx(s.Watermark,{})]})]})}};let B=u.div`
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

import{r as a,j as e}from"./index-D8OQSZvt-locks-d825736936.safe9-a3d7e687cb.js";import{F as E}from"./ShieldCheckIcon-BFjVR7dd-locks-754368b3f1.safe9-4c943e57fc.js";import{Q as T,b as U,U as _,aX as F,aY as I,aE as W,g as u,v as H}from"./Privy-BrZUYPye-locks-0854f55dce.safe9-636c419316.js";import{b as N}from"./ModalFooter-W9Sd_7dV-DGMBuzWX-locks-0768174162.safe9-dd6a5b3c1e.js";import{l as O}from"./Layouts-CaU-iybi-DswkKeZy-locks-de31c005b2.safe9-7f61831f3e.js";import{g as V,h as z,y as K,w as M,k as Y}from"./shared-DHGjyjF2-D5okz_mk-locks-ebbeb65820.safe9-50edd66f06.js";import{w as s}from"./Screen-BqYCWWp8-Db-EUmnM-locks-00390c6cfc.safe9-9eae594807.js";import"./launch-C8UhxxVj-locks-ac8e833715.safe9-d8decdd01f.js";import"./export-controls-B2WjkNaW-locks-9411ab1eaa.safe9-18c914088c.js";import"./index-CWARkn2w-SEO4BcJx-locks-7432772841.safe9-8065da82da.js";const ae={component:()=>{let[o,h]=a.useState(!0),{authenticated:p,user:g}=T(),{walletProxy:y,closePrivyModal:m,createAnalyticsEvent:v,client:j}=U(),{navigate:b,data:k,onUserCloseViaDialogOrKeybindRef:C}=_(),[l,A]=a.useState(void 0),[x,n]=a.useState(""),[d,f]=a.useState(!1),{entropyId:c,entropyIdVerifier:S,onCompleteNavigateTo:w,onSuccess:P,onFailure:R}=k.recoverWallet,i=(r="User exited before their wallet could be recovered")=>{m({shouldCallAuthOnSuccess:!1}),R(typeof r=="string"?new W(r):r)};return C.current=i,a.useEffect(()=>{if(!p)return i("User must be authenticated and have a Privy wallet before it can be recovered")},[p]),e.jsxs(s,{children:[e.jsx(s.Header,{icon:E,title:"Enter your password",subtitle:"Please provision your account on this new device. To continue, enter your recovery password.",showClose:!0,onClose:i}),e.jsx(s.Body,{children:e.jsx(B,{children:e.jsxs("div",{children:[e.jsxs(V,{children:[e.jsx(z,{type:o?"password":"text",onChange:r=>(t=>{t&&A(t)})(r.target.value),disabled:d,style:{paddingRight:"2.3rem"}}),e.jsx(K,{style:{right:"0.75rem"},children:o?e.jsx(M,{onClick:()=>h(!1)}):e.jsx(Y,{onClick:()=>h(!0)})})]}),!!x&&e.jsx(D,{children:x})]})})}),e.jsxs(s.Footer,{children:[e.jsx(s.HelpText,{children:e.jsxs(O,{children:[e.jsx("h4",{children:"Why is this necessary?"}),e.jsx("p",{children:"You previously set a password for this wallet. This helps ensure only you can access it"})]})}),e.jsx(s.Actions,{children:e.jsx(Q,{loading:d||!y,disabled:!l,onClick:async()=>{f(!0);let r=await j.getAccessToken(),t=F(g,c);if(!r||!t||l===null)return i("User must be authenticated and have a Privy wallet before it can be recovered");try{v({eventName:"embedded_wallet_recovery_started",payload:{walletAddress:t.address}}),await y?.recover({accessToken:r,entropyId:c,entropyIdVerifier:S,recoveryPassword:l}),n(""),w?b(w):m({shouldCallAuthOnSuccess:!1}),P?.(t),v({eventName:"embedded_wallet_recovery_completed",payload:{walletAddress:t.address}})}catch($){I($)?n("Invalid recovery password, please try again."):n("An error has occurred, please try again.")}finally{f(!1)}},$hideAnimations:!c&&d,children:"Recover your account"})}),e.jsx(s.Watermark,{})]})]})}};let B=u.div`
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
`;export{ae as PasswordRecoveryScreen,ae as default};

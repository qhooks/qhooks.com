import{r as a,j as e}from"./index-DHZfOt00-locks-7a9a64be92.orders-697b024945.js";import{F as _}from"./ShieldCheckIcon-BZDFBTar-locks-9739394edb.orders-d28aaf70e3.js";import{V as T,f as U,U as E,a_ as F,a$ as I,aH as H,g as u,x as V}from"./solana-FKzCwqmX-locks-c5a7a05ab7.orders-9ad181e2e1.js";import{b as W}from"./ModalFooter-W9Sd_7dV-zXrUrKwr-locks-eb3cfd0617.orders-596cec01ca.js";import{l as N}from"./Layouts-CaU-iybi-6qiNDTg0-locks-397f738a2d.orders-7de4017959.js";import{g as O,h as z,y as K,w as M,k as B}from"./shared-DHGjyjF2-Q00Ik1IV-locks-80aeed9006.orders-12a86c65be.js";import{w as s}from"./Screen-BqYCWWp8-DjiEnjUE-locks-1481288346.orders-38db79aa62.js";import"./index-CWARkn2w-nga6X26a-locks-1569dd7b2e.orders-40b1cf5db2.js";const te={component:()=>{let[o,h]=a.useState(!0),{authenticated:p,user:g}=T(),{walletProxy:y,closePrivyModal:m,createAnalyticsEvent:x,client:j}=U(),{navigate:b,data:k,onUserCloseViaDialogOrKeybindRef:C}=E(),[l,A]=a.useState(void 0),[v,n]=a.useState(""),[d,f]=a.useState(!1),{entropyId:c,entropyIdVerifier:S,onCompleteNavigateTo:w,onSuccess:$,onFailure:P}=k.recoverWallet,i=(r="User exited before their wallet could be recovered")=>{m({shouldCallAuthOnSuccess:!1}),P(typeof r=="string"?new H(r):r)};return C.current=i,a.useEffect(()=>{if(!p)return i("User must be authenticated and have a Privy wallet before it can be recovered")},[p]),e.jsxs(s,{children:[e.jsx(s.Header,{icon:_,title:"Enter your password",subtitle:"Please provision your account on this new device. To continue, enter your recovery password.",showClose:!0,onClose:i}),e.jsx(s.Body,{children:e.jsx(D,{children:e.jsxs("div",{children:[e.jsxs(O,{children:[e.jsx(z,{type:o?"password":"text",onChange:r=>(t=>{t&&A(t)})(r.target.value),disabled:d,style:{paddingRight:"2.3rem"}}),e.jsx(K,{style:{right:"0.75rem"},children:o?e.jsx(M,{onClick:()=>h(!1)}):e.jsx(B,{onClick:()=>h(!0)})})]}),!!v&&e.jsx(Y,{children:v})]})})}),e.jsxs(s.Footer,{children:[e.jsx(s.HelpText,{children:e.jsxs(N,{children:[e.jsx("h4",{children:"Why is this necessary?"}),e.jsx("p",{children:"You previously set a password for this wallet. This helps ensure only you can access it"})]})}),e.jsx(s.Actions,{children:e.jsx(q,{loading:d||!y,disabled:!l,onClick:async()=>{f(!0);let r=await j.getAccessToken(),t=F(g,c);if(!r||!t||l===null)return i("User must be authenticated and have a Privy wallet before it can be recovered");try{x({eventName:"embedded_wallet_recovery_started",payload:{walletAddress:t.address}}),await y?.recover({accessToken:r,entropyId:c,entropyIdVerifier:S,recoveryPassword:l}),n(""),w?b(w):m({shouldCallAuthOnSuccess:!1}),$?.(t),x({eventName:"embedded_wallet_recovery_completed",payload:{walletAddress:t.address}})}catch(R){I(R)?n("Invalid recovery password, please try again."):n("An error has occurred, please try again.")}finally{f(!1)}},$hideAnimations:!c&&d,children:"Recover your account"})}),e.jsx(s.Watermark,{})]})]})}};let D=u.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`,Y=u.div`
  line-height: 20px;
  height: 20px;
  font-size: 13px;
  color: var(--privy-color-error);
  text-align: left;
  margin-top: 0.5rem;
`,q=u(W)`
  ${({$hideAnimations:o})=>o&&V`
      && {
        /* Remove animations because the recoverWallet task on the iframe partially
           blocks the renderer, so the animation stutters and doesn't look good */
        transition: none;
      }
    `}
`;export{te as PasswordRecoveryScreen,te as default};

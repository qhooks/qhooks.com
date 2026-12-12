import{r as y,j as e}from"./index-7dKR-q8W.js";import{F as E}from"./ExclamationTriangleIcon-f-Kt-O28.js";import{F as I}from"./LockClosedIcon-xA1tHVdH.js";import{Q as R,b as $,U as k,ag as g,aX as w,L as P,g as W}from"./Privy-cwoDQMiQ.js";import{L as x,u as v,h as j}from"./ModalFooter-W9Sd_7dV-uU0Fae9q.js";import{r as A}from"./Subtitle-CV-2yKE4-DwVNmHPT.js";import{e as S}from"./Title-BnzYV3Is-CS1Mqt34.js";import"./index.browser-B-wiYkZ_.js";import"./index.browser-OpLoecuz.js";import"./launch-Nnc0XTJJ.js";import"./export-controls-DzBz8CCT.js";const M=W.div`
  && {
    border-width: 4px;
  }

  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  aspect-ratio: 1;
  border-style: solid;
  border-color: ${t=>t.$color??"var(--privy-color-accent)"};
  border-radius: 50%;
`,B={component:()=>{let{user:t}=R(),{client:b,walletProxy:m,refreshSessionAndUser:U,closePrivyModal:s}=$(),r=k(),{entropyId:u,entropyIdVerifier:F}=r.data?.recoverWallet??{},[a,f]=y.useState(!1),[i,T]=y.useState(null),[l,p]=y.useState(null);function n(){if(!a){if(l)return r.data?.setWalletPassword?.onFailure(l),void s();if(!i)return r.data?.setWalletPassword?.onFailure(Error("User exited set recovery flow")),void s()}}r.onUserCloseViaDialogOrKeybindRef.current=n;let C=!(!a&&!i);return e.jsxs(e.Fragment,l?{children:[e.jsx(x,{onClose:n},"header"),e.jsx(M,{$color:"var(--privy-color-error)",style:{alignSelf:"center"},children:e.jsx(E,{height:38,width:38,stroke:"var(--privy-color-error)"})}),e.jsx(S,{style:{marginTop:"0.5rem"},children:"Something went wrong"}),e.jsx(g,{style:{minHeight:"2rem"}}),e.jsx(v,{onClick:()=>p(null),children:"Try again"}),e.jsx(j,{})]}:{children:[e.jsx(x,{onClose:n},"header"),e.jsx(I,{style:{width:"3rem",height:"3rem",alignSelf:"center"}}),e.jsx(S,{style:{marginTop:"0.5rem"},children:"Automatically secure your account"}),e.jsx(A,{style:{marginTop:"1rem"},children:"When you log into a new device, you’ll only need to authenticate to access your account. Never get logged out if you forget your password."}),e.jsx(g,{style:{minHeight:"2rem"}}),e.jsx(v,{loading:a,disabled:C,onClick:()=>async function(){f(!0);try{let o=await b.getAccessToken(),c=w(t,u);if(!o||!m||!c)return;if(!(await m.setRecovery({accessToken:o,entropyId:u,entropyIdVerifier:F,existingRecoveryMethod:c.recoveryMethod,recoveryMethod:"privy"})).entropyId)throw Error("Unable to set recovery on wallet");let d=await U();if(!d)throw Error("Unable to set recovery on wallet");let h=w(d,c.address);if(!h)throw Error("Unabled to set recovery on wallet");T(!!d),setTimeout(()=>{r.data?.setWalletPassword?.onSuccess(h),s()},P)}catch(o){p(o)}finally{f(!1)}}(),children:i?"Success":"Confirm"}),e.jsx(j,{})]})}};export{B as SetAutomaticRecoveryScreen,B as default};

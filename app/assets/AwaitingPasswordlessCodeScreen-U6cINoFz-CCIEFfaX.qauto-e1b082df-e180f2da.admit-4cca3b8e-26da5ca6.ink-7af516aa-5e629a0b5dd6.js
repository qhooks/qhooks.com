import{r as n,j as r}from"./index-Cw7AnAFb.qauto-e1b082df-74186a75.admit-4cca3b8e-11e0c977.ink-7af516aa-29e36ca9a40f.js";import{F as B}from"./EnvelopeIcon-UPEDOwSI.qauto-e1b082df-5b6903ce.admit-4cca3b8e-1470f081.ink-7af516aa-e87e51ad688d.js";import{F as q}from"./PhoneIcon-Lm9sLYTE.qauto-e1b082df-4a9112d7.admit-4cca3b8e-4d9edf7f.ink-7af516aa-80563b9b93f4.js";import{U as V,D as O,b as K,Q as z,L as U,aj as h,c as x,a2 as H,N as X,g as b}from"./Privy-rhuwSdot.qauto-e1b082df-57f694a6.admit-4cca3b8e-2d7d249d.ink-7af516aa-4056c8c5eeba.js";import{o as Y}from"./Layouts-CaU-iybi-D-APDFPg.qauto-e1b082df-25a244ed.admit-4cca3b8e-287c5dca.ink-7af516aa-0a26f9a91dcb.js";import{i as Q}from"./Link-BdDilT2T-WMWD9RDr.qauto-e1b082df-2f3f3c70.admit-4cca3b8e-90cd20be.ink-7af516aa-e8bbc064d876.js";import{s as Z}from"./shouldProceedtoEmbeddedWalletCreationFlow-HNXS9_qv-DWwg_J1t.qauto-e1b082df-df8a78e3.admit-4cca3b8e-21965552.ink-7af516aa-d6a93b7b7bd1.js";import{n as G}from"./ScreenLayout-B5KIshKq-3tFI8uM9.qauto-e1b082df-e4e33409.admit-4cca3b8e-188ca785.ink-7af516aa-c73e911cb0b6.js";import"./index.browser-B-wiYkZ_.js";import"./index.browser-OpLoecuz.js";import"./launch-CW89Du_f.qauto-e1b082df-83db40d3.admit-4cca3b8e-4356c364.ink-7af516aa-606d40c11043.js";import"./export-controls-B-0kPvFZ.qauto-e1b082df-78886e42.admit-4cca3b8e-f8ee7d03.ink-7af516aa-6c5ccdf8c8ee.js";import"./ModalFooter-W9Sd_7dV-DWXtm2Ap.qauto-e1b082df-3b2c98bb.admit-4cca3b8e-67be6307.ink-7af516aa-39e5c0ef781b.js";import"./Screen-BqYCWWp8-Bgy2r9Dx.qauto-e1b082df-78ff0366.admit-4cca3b8e-7fad94fc.ink-7af516aa-61baad4d08dd.js";import"./index-CWARkn2w-D66gJT34.qauto-e1b082df-75277690.admit-4cca3b8e-fdf461b4.ink-7af516aa-ee099c2f2e98.js";function J({title:o,titleId:d,...w},u){return n.createElement("svg",Object.assign({xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 20 20",fill:"currentColor","aria-hidden":"true","data-slot":"icon",ref:u,"aria-labelledby":d},w),o?n.createElement("title",{id:d},o):null,n.createElement("path",{fillRule:"evenodd",d:"M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z",clipRule:"evenodd"}))}const ee=n.forwardRef(J),re=({contactMethod:o,authFlow:d,emailDomain:w,appName:u="Privy",whatsAppEnabled:R=!1,onBack:g,onCodeSubmit:j,onResend:k,errorMessage:p,success:f=!1,resendCountdown:I=0,onInvalidInput:D,onClearError:N})=>{let[c,S]=n.useState(P);n.useEffect(()=>{p||S(P)},[p]);let y=async v=>{v.preventDefault();let a=v.currentTarget.value.replace(" ","");if(a==="")return;if(isNaN(Number(a)))return void D?.("Code should be numeric");N?.();let m=Number(v.currentTarget.name?.charAt(5)),i=[...a||[""]].slice(0,F-m),s=[...c.slice(0,m),...i,...c.slice(m+i.length)];S(s);let E=Math.min(Math.max(m+i.length,0),F-1);isNaN(Number(v.currentTarget.value))||document.querySelector(`input[name=code-${E}]`)?.focus(),s.every(l=>l&&!isNaN(+l))&&(document.querySelector(`input[name=code-${E}]`)?.blur(),await j?.(s.join("")))};return r.jsx(G,{title:"Enter confirmation code",subtitle:r.jsxs("span",d==="email"?{children:["Please check ",r.jsx(W,{children:o})," for an email from"," ",w??"privy.io"," and enter your code below."]}:{children:["Please check ",r.jsx(W,{children:o})," for a",R?" WhatsApp":""," message from ",u," and enter your code below."]}),icon:d==="email"?B:q,onBack:g,showBack:!0,helpText:r.jsxs(se,{children:[r.jsxs("span",{children:["Didn't get ",d==="email"?"an email":"a message","?"]}),I?r.jsxs(le,{children:[r.jsx(ee,{color:"var(--privy-color-foreground)",strokeWidth:1.33,height:"12px",width:"12px"}),r.jsx("span",{children:"Code sent"})]}):r.jsx(Q,{as:"button",size:"sm",onClick:k,children:"Resend code"})]}),children:r.jsx(te,{children:r.jsx(Y,{children:r.jsxs(ne,{children:[r.jsx("div",{children:c.map((v,a)=>r.jsx("input",{name:`code-${a}`,type:"text",value:c[a],onChange:y,onKeyUp:m=>{m.key==="Backspace"&&(i=>{N?.(),S([...c.slice(0,i),"",...c.slice(i+1)]),i>0&&document.querySelector(`input[name=code-${i-1}]`)?.focus()})(a)},inputMode:"numeric",autoFocus:a===0,pattern:"[0-9]",className:`${f?"success":""} ${p?"fail":""}`,autoComplete:X?"one-time-code":"off"},a))}),r.jsx(ie,{$fail:!!p,$success:f,children:r.jsx("span",{children:p==="Invalid or expired verification code"?"Incorrect code":p||(f?"Success!":"")})})]})})})})};let F=6,P=Array(6).fill("");var C,A,oe=((C=oe||{})[C.RESET_AFTER_DELAY=0]="RESET_AFTER_DELAY",C[C.CLEAR_ON_NEXT_VALID_INPUT=1]="CLEAR_ON_NEXT_VALID_INPUT",C),ae=((A=ae||{})[A.EMAIL=0]="EMAIL",A[A.SMS=1]="SMS",A);const Ce={component:()=>{let{navigate:o,lastScreen:d,navigateBack:w,setModalData:u,onUserCloseViaDialogOrKeybindRef:R}=V(),g=O(),{closePrivyModal:j,resendEmailCode:k,resendSmsCode:p,getAuthMeta:f,loginWithCode:I,updateWallets:D,createAnalyticsEvent:N}=K(),{authenticated:c,logout:S,user:y}=z(),{whatsAppEnabled:v}=O(),[a,m]=n.useState(!1),[i,s]=n.useState(null),[E,l]=n.useState(null),[_,M]=n.useState(0);R.current=()=>null;let T=f()?.email?0:1,L=T===0?f()?.email||"":f()?.phoneNumber||"",$=U-500;return n.useEffect(()=>{if(_){let t=setTimeout(()=>{M(_-1)},1e3);return()=>clearTimeout(t)}},[_]),n.useEffect(()=>{if(c&&a&&y){if(g?.legal.requireUsersAcceptTerms&&!y.hasAcceptedTerms){let t=setTimeout(()=>{o("AffirmativeConsentScreen")},$);return()=>clearTimeout(t)}if(Z(y,g.embeddedWallets)){let t=setTimeout(()=>{u({createWallet:{onSuccess:()=>{},onFailure:e=>{console.error(e),N({eventName:"embedded_wallet_creation_failure_logout",payload:{error:e,screen:"AwaitingPasswordlessCodeScreen"}}),S()},callAuthOnSuccessOnClose:!0}}),o("EmbeddedWalletOnAccountCreateScreen")},$);return()=>clearTimeout(t)}{D();let t=setTimeout(()=>j({shouldCallAuthOnSuccess:!0,isSuccess:!0}),U);return()=>clearTimeout(t)}}},[c,a,y]),n.useEffect(()=>{if(i&&E===0){let t=setTimeout(()=>{s(null),l(null),document.querySelector("input[name=code-0]")?.focus()},1400);return()=>clearTimeout(t)}},[i,E]),r.jsx(re,{contactMethod:L,authFlow:T===0?"email":"sms",emailDomain:g?.appearance.emailDomain,appName:g?.name,whatsAppEnabled:v,onBack:()=>w(),onCodeSubmit:async t=>{try{await I(t),m(!0)}catch(e){if(e instanceof h&&e.privyErrorCode===x.INVALID_CREDENTIALS)s("Invalid or expired verification code"),l(0);else if(e instanceof h&&e.privyErrorCode===x.CANNOT_LINK_MORE_OF_TYPE)s(e.message);else{if(e instanceof h&&e.privyErrorCode===x.USER_LIMIT_REACHED)return console.error(new H(e).toString()),void o("UserLimitReachedScreen");if(e instanceof h&&e.privyErrorCode===x.USER_DOES_NOT_EXIST)return void o("AccountNotFoundScreen");if(e instanceof h&&e.privyErrorCode===x.LINKED_TO_ANOTHER_USER)return u({errorModalData:{error:e,previousScreen:d??"AwaitingPasswordlessCodeScreen"}}),void o("ErrorScreen",!1);if(e instanceof h&&e.privyErrorCode===x.DISALLOWED_PLUS_EMAIL)return u({inlineError:{error:e}}),void o("ConnectOrCreateScreen",!1);if(e instanceof h&&e.privyErrorCode===x.ACCOUNT_TRANSFER_REQUIRED&&e.data?.data?.nonce)return u({accountTransfer:{nonce:e.data?.data?.nonce,account:L,displayName:e.data?.data?.account?.displayName,linkMethod:T===0?"email":"sms",embeddedWalletAddress:e.data?.data?.otherUser?.embeddedWalletAddress}}),void o("LinkConflictScreen");s("Issue verifying code"),l(0)}}},onResend:async()=>{M(30),T===0?await k():await p()},errorMessage:i||void 0,success:a,resendCountdown:_,onInvalidInput:t=>{s(t),l(1)},onClearError:()=>{E===1&&(s(null),l(null))}})}};let te=b.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: auto;
  gap: 16px;
  flex-grow: 1;
  width: 100%;
`,ne=b.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 12px;

  > div:first-child {
    display: flex;
    justify-content: center;
    gap: 0.5rem;
    width: 100%;
    border-radius: var(--privy-border-radius-sm);

    > input {
      border: 1px solid var(--privy-color-foreground-4);
      background: var(--privy-color-background);
      border-radius: var(--privy-border-radius-sm);
      padding: 8px 10px;
      height: 48px;
      width: 40px;
      text-align: center;
      font-size: 18px;
      font-weight: 600;
      color: var(--privy-color-foreground);
      transition: all 0.2s ease;
    }

    > input:focus {
      border: 1px solid var(--privy-color-foreground);
      box-shadow: 0 0 0 1px var(--privy-color-foreground);
    }

    > input:invalid {
      border: 1px solid var(--privy-color-error);
    }

    > input.success {
      border: 1px solid var(--privy-color-border-success);
      background: var(--privy-color-success-bg);
    }

    > input.fail {
      border: 1px solid var(--privy-color-border-error);
      background: var(--privy-color-error-bg);
      animation: shake 180ms;
      animation-iteration-count: 2;
    }
  }

  @keyframes shake {
    0% {
      transform: translate(1px, 0);
    }
    33% {
      transform: translate(-1px, 0);
    }
    67% {
      transform: translate(-1px, 0);
    }
    100% {
      transform: translate(1px, 0);
    }
  }
`,ie=b.div`
  line-height: 20px;
  min-height: 20px;
  font-size: 14px;
  font-weight: 400;
  color: ${o=>o.$success?"var(--privy-color-success-dark)":o.$fail?"var(--privy-color-error-dark)":"transparent"};
  display: flex;
  justify-content: center;
  width: 100%;
  text-align: center;
`,se=b.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  width: 100%;
  color: var(--privy-color-foreground-2);
`,le=b.div`
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--privy-border-radius-sm);
  padding: 2px 8px;
  gap: 4px;
  background: var(--privy-color-background-2);
  color: var(--privy-color-foreground-2);
`,W=b.span`
  font-weight: 500;
  word-break: break-all;
  color: var(--privy-color-foreground);
`;export{Ce as AwaitingPasswordlessCodeScreen,re as AwaitingPasswordlessCodeScreenView,Ce as default};

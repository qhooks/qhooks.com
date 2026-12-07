import{r as n,j as r}from"./index-BxXJPL1F-locks-e225442fe5.multi-bb0def6721.safe9-a8adfc5424.js";import{F as B}from"./EnvelopeIcon-Brt4DJ25-locks-5ae3964b5e.multi-565560eced.safe9-c36e56bc3b.js";import{F as V}from"./PhoneIcon-DYtov_Wa-locks-85d6610bde.multi-03484579a8.safe9-207b0b8d71.js";import{U as q,a as $,f as K,V as z,O as U,am as h,j as x,a5 as H,S as X,g as b}from"./solana-D0iuq09T-locks-f9fd43a3dd.multi-b9496d93c2.safe9-dd53484163.js";import{o as Y}from"./Layouts-CaU-iybi-Bpoj8gQj-locks-4d1ee090b2.multi-d10108db11.safe9-8b24d3f3f7.js";import{i as Q}from"./Link-BdDilT2T-Cp9EufFT-locks-50e1cfe227.multi-3e0f255331.safe9-026ca4fb3c.js";import{s as Z}from"./shouldProceedtoEmbeddedWalletCreationFlow-HNXS9_qv-UCijU6qe-locks-0b6c3da1eb.multi-87a73acb9f.safe9-cf8d673eb5.js";import{n as G}from"./ScreenLayout-B5KIshKq-BpP2oXrs-locks-e096ac4c65.multi-49573a4a59.safe9-add8f166e1.js";import"./ModalFooter-W9Sd_7dV-BXPX0seh-locks-c4221e0c31.multi-b4eb27ea56.safe9-3a2450f10b.js";import"./Screen-BqYCWWp8-dbavN-7y-locks-038814bc85.multi-2dce94e362.safe9-7c452cfb56.js";import"./index-CWARkn2w-b_xy5u3U-locks-7c61f1c286.multi-8f36a29ad3.safe9-de2a2a22b7.js";function J({title:o,titleId:d,...w},u){return n.createElement("svg",Object.assign({xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 20 20",fill:"currentColor","aria-hidden":"true","data-slot":"icon",ref:u,"aria-labelledby":d},w),o?n.createElement("title",{id:d},o):null,n.createElement("path",{fillRule:"evenodd",d:"M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z",clipRule:"evenodd"}))}const ee=n.forwardRef(J),re=({contactMethod:o,authFlow:d,emailDomain:w,appName:u="Privy",whatsAppEnabled:R=!1,onBack:g,onCodeSubmit:j,onResend:k,errorMessage:p,success:f=!1,resendCountdown:I=0,onInvalidInput:D,onClearError:_})=>{let[c,S]=n.useState(P);n.useEffect(()=>{p||S(P)},[p]);let y=async v=>{v.preventDefault();let a=v.currentTarget.value.replace(" ","");if(a==="")return;if(isNaN(Number(a)))return void D?.("Code should be numeric");_?.();let m=Number(v.currentTarget.name?.charAt(5)),i=[...a||[""]].slice(0,F-m),s=[...c.slice(0,m),...i,...c.slice(m+i.length)];S(s);let E=Math.min(Math.max(m+i.length,0),F-1);isNaN(Number(v.currentTarget.value))||document.querySelector(`input[name=code-${E}]`)?.focus(),s.every(l=>l&&!isNaN(+l))&&(document.querySelector(`input[name=code-${E}]`)?.blur(),await j?.(s.join("")))};return r.jsx(G,{title:"Enter confirmation code",subtitle:r.jsxs("span",d==="email"?{children:["Please check ",r.jsx(W,{children:o})," for an email from"," ",w??"privy.io"," and enter your code below."]}:{children:["Please check ",r.jsx(W,{children:o})," for a",R?" WhatsApp":""," message from ",u," and enter your code below."]}),icon:d==="email"?B:V,onBack:g,showBack:!0,helpText:r.jsxs(se,{children:[r.jsxs("span",{children:["Didn't get ",d==="email"?"an email":"a message","?"]}),I?r.jsxs(le,{children:[r.jsx(ee,{color:"var(--privy-color-foreground)",strokeWidth:1.33,height:"12px",width:"12px"}),r.jsx("span",{children:"Code sent"})]}):r.jsx(Q,{as:"button",size:"sm",onClick:k,children:"Resend code"})]}),children:r.jsx(te,{children:r.jsx(Y,{children:r.jsxs(ne,{children:[r.jsx("div",{children:c.map((v,a)=>r.jsx("input",{name:`code-${a}`,type:"text",value:c[a],onChange:y,onKeyUp:m=>{m.key==="Backspace"&&(i=>{_?.(),S([...c.slice(0,i),"",...c.slice(i+1)]),i>0&&document.querySelector(`input[name=code-${i-1}]`)?.focus()})(a)},inputMode:"numeric",autoFocus:a===0,pattern:"[0-9]",className:`${f?"success":""} ${p?"fail":""}`,autoComplete:X?"one-time-code":"off"},a))}),r.jsx(ie,{$fail:!!p,$success:f,children:r.jsx("span",{children:p==="Invalid or expired verification code"?"Incorrect code":p||(f?"Success!":"")})})]})})})})};let F=6,P=Array(6).fill("");var C,A,oe=((C=oe||{})[C.RESET_AFTER_DELAY=0]="RESET_AFTER_DELAY",C[C.CLEAR_ON_NEXT_VALID_INPUT=1]="CLEAR_ON_NEXT_VALID_INPUT",C),ae=((A=ae||{})[A.EMAIL=0]="EMAIL",A[A.SMS=1]="SMS",A);const Ee={component:()=>{let{navigate:o,lastScreen:d,navigateBack:w,setModalData:u,onUserCloseViaDialogOrKeybindRef:R}=q(),g=$(),{closePrivyModal:j,resendEmailCode:k,resendSmsCode:p,getAuthMeta:f,loginWithCode:I,updateWallets:D,createAnalyticsEvent:_}=K(),{authenticated:c,logout:S,user:y}=z(),{whatsAppEnabled:v}=$(),[a,m]=n.useState(!1),[i,s]=n.useState(null),[E,l]=n.useState(null),[N,M]=n.useState(0);R.current=()=>null;let T=f()?.email?0:1,L=T===0?f()?.email||"":f()?.phoneNumber||"",O=U-500;return n.useEffect(()=>{if(N){let t=setTimeout(()=>{M(N-1)},1e3);return()=>clearTimeout(t)}},[N]),n.useEffect(()=>{if(c&&a&&y){if(g?.legal.requireUsersAcceptTerms&&!y.hasAcceptedTerms){let t=setTimeout(()=>{o("AffirmativeConsentScreen")},O);return()=>clearTimeout(t)}if(Z(y,g.embeddedWallets)){let t=setTimeout(()=>{u({createWallet:{onSuccess:()=>{},onFailure:e=>{console.error(e),_({eventName:"embedded_wallet_creation_failure_logout",payload:{error:e,screen:"AwaitingPasswordlessCodeScreen"}}),S()},callAuthOnSuccessOnClose:!0}}),o("EmbeddedWalletOnAccountCreateScreen")},O);return()=>clearTimeout(t)}{D();let t=setTimeout(()=>j({shouldCallAuthOnSuccess:!0,isSuccess:!0}),U);return()=>clearTimeout(t)}}},[c,a,y]),n.useEffect(()=>{if(i&&E===0){let t=setTimeout(()=>{s(null),l(null),document.querySelector("input[name=code-0]")?.focus()},1400);return()=>clearTimeout(t)}},[i,E]),r.jsx(re,{contactMethod:L,authFlow:T===0?"email":"sms",emailDomain:g?.appearance.emailDomain,appName:g?.name,whatsAppEnabled:v,onBack:()=>w(),onCodeSubmit:async t=>{try{await I(t),m(!0)}catch(e){if(e instanceof h&&e.privyErrorCode===x.INVALID_CREDENTIALS)s("Invalid or expired verification code"),l(0);else if(e instanceof h&&e.privyErrorCode===x.CANNOT_LINK_MORE_OF_TYPE)s(e.message);else{if(e instanceof h&&e.privyErrorCode===x.USER_LIMIT_REACHED)return console.error(new H(e).toString()),void o("UserLimitReachedScreen");if(e instanceof h&&e.privyErrorCode===x.USER_DOES_NOT_EXIST)return void o("AccountNotFoundScreen");if(e instanceof h&&e.privyErrorCode===x.LINKED_TO_ANOTHER_USER)return u({errorModalData:{error:e,previousScreen:d??"AwaitingPasswordlessCodeScreen"}}),void o("ErrorScreen",!1);if(e instanceof h&&e.privyErrorCode===x.DISALLOWED_PLUS_EMAIL)return u({inlineError:{error:e}}),void o("ConnectOrCreateScreen",!1);if(e instanceof h&&e.privyErrorCode===x.ACCOUNT_TRANSFER_REQUIRED&&e.data?.data?.nonce)return u({accountTransfer:{nonce:e.data?.data?.nonce,account:L,displayName:e.data?.data?.account?.displayName,linkMethod:T===0?"email":"sms",embeddedWalletAddress:e.data?.data?.otherUser?.embeddedWalletAddress}}),void o("LinkConflictScreen");s("Issue verifying code"),l(0)}}},onResend:async()=>{M(30),T===0?await k():await p()},errorMessage:i||void 0,success:a,resendCountdown:N,onInvalidInput:t=>{s(t),l(1)},onClearError:()=>{E===1&&(s(null),l(null))}})}};let te=b.div`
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
`;export{Ee as AwaitingPasswordlessCodeScreen,re as AwaitingPasswordlessCodeScreenView,Ee as default};

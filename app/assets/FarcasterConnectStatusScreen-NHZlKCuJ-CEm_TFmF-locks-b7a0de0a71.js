import{r as n,j as r}from"./index-EV687S86-locks-445dafd741.js";import{V as L,U,a as D,f as M,j as d,a5 as z,O as k,S as O,aM as W,d as B,g as s}from"./solana-CKXEtpia-locks-c02839218a.js";import{n as V}from"./OpenLink-CUpJ1mOr-BPu-pu5o-locks-26a8278c97.js";import{x as q}from"./QrCode-q6VkcfwB-CtYf9cIV-locks-600df15127.js";import{f as H}from"./ModalFooter-W9Sd_7dV-DXUUr0iv-locks-262f974d77.js";import{r as P}from"./LabelXs-oqZNqbm_-BVQ_pEDN-locks-277b3cd800.js";import{s as Q}from"./shouldProceedtoEmbeddedWalletCreationFlow-HNXS9_qv-B0gjtvUq-locks-3524bc4363.js";import{n as J}from"./ScreenLayout-B5KIshKq-B_fYM8iJ-locks-38dc65e81b.js";import{l as F}from"./farcaster-DPlSjvF5-BcF8WqVn-locks-126f4b3b03.js";import{C as K}from"./check-Dx9Enic3-locks-d935eccd02.js";import{C as X}from"./copy-DDrEoJ1r-locks-29627b0e46.js";import"./dijkstra-D_NXgYpA.js";import"./Screen-BqYCWWp8-CLaMgeGP-locks-cfd7f04081.js";import"./index-CWARkn2w-Fxk-h00b-locks-f14fcbbf93.js";import"./createLucideIcon-BoLL-32g-locks-670b377ccb.js";let Y=s.div`
  width: 100%;
`,G=s.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem;
  height: 56px;
  background: ${e=>e.$disabled?"var(--privy-color-background-2)":"var(--privy-color-background)"};
  border: 1px solid var(--privy-color-foreground-4);
  border-radius: var(--privy-border-radius-md);

  &:hover {
    border-color: ${e=>e.$disabled?"var(--privy-color-foreground-4)":"var(--privy-color-foreground-3)"};
  }
`,Z=s.div`
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
`,$=s.span`
  display: block;
  font-size: 16px;
  line-height: 24px;
  color: ${e=>e.$disabled?"var(--privy-color-foreground-2)":"var(--privy-color-foreground)"};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  /* Single-line truncation: as a flex item this would otherwise be floored at its
     min-content width, so min-width: 0 lets it shrink and the ellipsis land at the
     container edge. */
  min-width: 0;

  @media (min-width: 441px) {
    font-size: 14px;
    line-height: 20px;
  }
`,ee=s($)`
  color: var(--privy-color-foreground-3);
  font-style: italic;
`,re=s(P)`
  margin-bottom: 0.5rem;
`,te=s(H)`
  && {
    gap: 0.375rem;
    font-size: 14px;
    flex-shrink: 0;
  }
`;const ae=({value:e,title:u,placeholder:l,className:t,showCopyButton:c=!0,truncate:i,maxLength:p=40,disabled:m=!1})=>{let[h,x]=n.useState(!1),w=i&&e?((a,b,f)=>{if((a=a.startsWith("https://")?a.slice(8):a).length<=f)return a;if(b==="middle"){let y=Math.ceil(f/2)-2,C=Math.floor(f/2)-1;return`${a.slice(0,y)}...${a.slice(-C)}`}return`${a.slice(0,f-3)}...`})(e,i,p):e;return n.useEffect(()=>{if(h){let a=setTimeout(()=>x(!1),3e3);return()=>clearTimeout(a)}},[h]),r.jsxs(Y,{className:t,children:[u&&r.jsx(re,{children:u}),r.jsxs(G,{$disabled:m,children:[r.jsx(Z,{children:e?r.jsx($,{$disabled:m,title:e,children:w}):r.jsx(ee,{$disabled:m,children:l||"No value"})}),c&&e&&r.jsx(te,{onClick:function(a){a.stopPropagation(),navigator.clipboard.writeText(e).then(()=>x(!0)).catch(console.error)},size:"sm",children:r.jsxs(r.Fragment,h?{children:["Copied",r.jsx(K,{size:14})]}:{children:["Copy",r.jsx(X,{size:14})]})})]})]})},oe=({connectUri:e,loading:u,success:l,errorMessage:t,onBack:c,onClose:i,onOpenFarcaster:p})=>r.jsx(J,O||u?W?{title:t?t.message:"Sign in with Farcaster",subtitle:t?t.detail:"To sign in with Farcaster, please open the Farcaster app.",icon:F,iconVariant:"loading",iconLoadingStatus:{success:l,fail:!!t},primaryCta:e&&p?{label:"Open Farcaster app",onClick:p}:void 0,onBack:c,onClose:i,watermark:!0}:{title:t?t.message:"Signing in with Farcaster",subtitle:t?t.detail:"This should only take a moment",icon:F,iconVariant:"loading",iconLoadingStatus:{success:l,fail:!!t},onBack:c,onClose:i,watermark:!0,children:e&&O&&r.jsx(ie,{children:r.jsx(V,{text:"Take me to Farcaster",url:e,color:"#8a63d2"})})}:{title:"Sign in with Farcaster",subtitle:"Scan with your phone's camera to continue.",onBack:c,onClose:i,watermark:!0,children:r.jsxs(se,{children:[r.jsx(ne,{children:e?r.jsx(q,{url:e,size:275,squareLogoElement:F}):r.jsx(de,{children:r.jsx(B,{})})}),r.jsxs(le,{children:[r.jsx(ce,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),e&&r.jsx(ae,{value:e,truncate:"end",maxLength:30,showCopyButton:!0,disabled:!0})]})]})}),je={component:()=>{let{authenticated:e,logout:u,ready:l,user:t}=L(),{lastScreen:c,navigate:i,navigateBack:p,setModalData:m}=U(),h=D(),{getAuthFlow:x,loginWithFarcaster:w,closePrivyModal:a,createAnalyticsEvent:b}=M(),[f,y]=n.useState(void 0),[C,R]=n.useState(!1),[S,N]=n.useState(!1),E=n.useRef([]),_=x(),T=_?.meta.connectUri;return n.useEffect(()=>{let g=Date.now(),j=setInterval(async()=>{let A=await _.pollForReady.execute(),I=Date.now()-g;if(A){clearInterval(j),R(!0);try{await w(),N(!0)}catch(o){let v={retryable:!1,message:"Authentication failed"};if(o?.privyErrorCode===d.ALLOWLIST_REJECTED)return void i("AllowlistRejectionScreen");if(o?.privyErrorCode===d.USER_LIMIT_REACHED)return console.error(new z(o).toString()),void i("UserLimitReachedScreen");if(o?.privyErrorCode===d.USER_DOES_NOT_EXIST)return void i("AccountNotFoundScreen");if(o?.privyErrorCode===d.LINKED_TO_ANOTHER_USER)v.detail=o.message??"This account has already been linked to another user.";else{if(o?.privyErrorCode===d.ACCOUNT_TRANSFER_REQUIRED&&o.data?.data?.nonce)return m({accountTransfer:{nonce:o.data?.data?.nonce,account:o.data?.data?.subject,displayName:o.data?.data?.account?.displayName,linkMethod:"farcaster",embeddedWalletAddress:o.data?.data?.otherUser?.embeddedWalletAddress,farcasterEmbeddedAddress:o.data?.data?.otherUser?.farcasterEmbeddedAddress}}),void i("LinkConflictScreen");o?.privyErrorCode===d.INVALID_CREDENTIALS?(v.retryable=!0,v.detail="Something went wrong. Try again."):o?.privyErrorCode===d.TOO_MANY_REQUESTS&&(v.detail="Too many requests. Please wait before trying again.")}y(v)}}else I>12e4&&(clearInterval(j),y({retryable:!0,message:"Authentication failed",detail:"The request timed out. Try again."}))},2e3);return()=>{clearInterval(j),E.current.forEach(A=>clearTimeout(A))}},[]),n.useEffect(()=>{if(l&&e&&S&&t){if(h?.legal.requireUsersAcceptTerms&&!t.hasAcceptedTerms){let g=setTimeout(()=>{i("AffirmativeConsentScreen")},k);return()=>clearTimeout(g)}S&&(Q(t,h.embeddedWallets)?E.current.push(setTimeout(()=>{m({createWallet:{onSuccess:()=>{},onFailure:g=>{console.error(g),b({eventName:"embedded_wallet_creation_failure_logout",payload:{error:g,screen:"FarcasterConnectStatusScreen"}}),u()},callAuthOnSuccessOnClose:!0}}),i("EmbeddedWalletOnAccountCreateScreen")},k)):E.current.push(setTimeout(()=>a({shouldCallAuthOnSuccess:!0,isSuccess:!0}),k)))}},[S,l,e,t]),r.jsx(oe,{connectUri:T,loading:C,success:S,errorMessage:f,onBack:c?p:void 0,onClose:a,onOpenFarcaster:()=>{T&&(window.location.href=T)}})}};let ie=s.div`
  margin-top: 24px;
`,se=s.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
`,ne=s.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 275px;
`,le=s.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
`,ce=s.div`
  font-size: 0.875rem;
  text-align: center;
  color: var(--privy-color-foreground-2);
`,de=s.div`
  position: relative;
  width: 82px;
  height: 82px;
`;export{je as FarcasterConnectStatusScreen,oe as FarcasterConnectStatusView,je as default};

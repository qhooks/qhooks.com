import{r as n,j as r}from"./index-DIkhyIOR-locks-613eaf47cf.safe9-6bb17bc926.js";import{V as L,U,a as D,f as M,j as d,a5 as z,O as k,S as O,aM as W,d as B,g as s}from"./solana-DwSwNQX_-locks-cf17cfb6f0.safe9-b89717249d.js";import{n as V}from"./OpenLink-CUpJ1mOr-DphASLgO-locks-ff64c70c5a.safe9-5b1b38fae5.js";import{x as q}from"./QrCode-q6VkcfwB-CQ2YtQ9x-locks-2e833fd003.safe9-5e291375b0.js";import{f as H}from"./ModalFooter-W9Sd_7dV-D5OTSNLR-locks-886971b24e.safe9-bb1d20080f.js";import{r as P}from"./LabelXs-oqZNqbm_-onKE-Vak-locks-17008e0d4a.safe9-50edc1e4d1.js";import{s as Q}from"./shouldProceedtoEmbeddedWalletCreationFlow-HNXS9_qv-ChGFnUUH-locks-c5f0cf2337.safe9-e4321bd003.js";import{n as J}from"./ScreenLayout-B5KIshKq-DsNYe_kX-locks-6903f23e69.safe9-9c4faf154c.js";import{l as F}from"./farcaster-DPlSjvF5-BozWJQnF-locks-bb7d11355b.safe9-42acbefd00.js";import{C as K}from"./check-ycswpBqS-locks-f38ba9582c.safe9-4a02c3c770.js";import{C as X}from"./copy-cjjMSDte-locks-3eefa402fe.safe9-bd0324884d.js";import"./dijkstra-D_NXgYpA-locks-a7a1ad6ac3.js";import"./Screen-BqYCWWp8-DIAw6ZiC-locks-9726aa6a70.safe9-637786a6c3.js";import"./index-CWARkn2w-Cs8kQFB8-locks-7ee4086364.safe9-3717c9ec06.js";import"./createLucideIcon-DQRXznAD-locks-9d53ba7dbf.safe9-2b657fb0de.js";let Y=s.div`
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

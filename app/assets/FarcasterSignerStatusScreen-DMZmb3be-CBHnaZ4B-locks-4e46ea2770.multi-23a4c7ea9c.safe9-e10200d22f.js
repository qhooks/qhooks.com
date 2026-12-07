import{r as c,j as a}from"./index-BxXJPL1F-locks-e225442fe5.multi-bb0def6721.safe9-a8adfc5424.js";import{U as F,a as T,f as I,O as w,S as y,aM as O,d as _,g as o}from"./solana-D0iuq09T-locks-f9fd43a3dd.multi-b9496d93c2.safe9-dd53484163.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-B2zBxban-locks-0c9a9288ca.multi-c13aeaed97.safe9-32294719cc.js";import{n as B}from"./OpenLink-CUpJ1mOr-Dl_hob88-locks-ffadd78ad7.multi-79cbb39474.safe9-67603ba082.js";import{x as E}from"./QrCode-q6VkcfwB-DRIL_iAH-locks-d0399b8a6a.multi-d4dd5a079f.safe9-b86a770908.js";import{n as M}from"./ScreenLayout-B5KIshKq-BpP2oXrs-locks-e096ac4c65.multi-49573a4a59.safe9-add8f166e1.js";import{l as h}from"./farcaster-DPlSjvF5-DfTAMGKo-locks-9c6e369eb4.multi-a5d3c1c056.safe9-95bc9dffc9.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-BXPX0seh-locks-c4221e0c31.multi-b4eb27ea56.safe9-3a2450f10b.js";import"./Screen-BqYCWWp8-dbavN-7y-locks-038814bc85.multi-2dce94e362.safe9-7c452cfb56.js";import"./index-CWARkn2w-b_xy5u3U-locks-7c61f1c286.multi-8f36a29ad3.safe9-de2a2a22b7.js";let S="#8a63d2";const A=({appName:d,loading:p,success:u,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(M,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(R,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(U,{children:[a.jsx(D,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(P,{children:a.jsx(_,{})})}),a.jsxs(L,{children:[a.jsx(N,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let R=o.div`
  margin-top: 24px;
`,U=o.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
`,D=o.div`
  padding: 24px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 275px;
`,L=o.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
`,N=o.div`
  font-size: 0.875rem;
  text-align: center;
  color: var(--privy-color-foreground-2);
`,P=o.div`
  position: relative;
  width: 82px;
  height: 82px;
`;const $={component:()=>{let{lastScreen:d,navigateBack:p,data:u}=F(),e=T(),{requestFarcasterSignerStatus:t,closePrivyModal:r}=I(),[l,s]=c.useState(void 0),[k,x]=c.useState(!1),[j,v]=c.useState(!1),g=c.useRef([]),n=u?.farcasterSigner;c.useEffect(()=>{let b=Date.now(),i=setInterval(async()=>{if(!n?.public_key)return clearInterval(i),void s({retryable:!0,message:"Connect failed",detail:"Something went wrong. Please try again."});n.status==="approved"&&(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w)));let m=await t(n?.public_key),C=Date.now()-b;m.status==="approved"?(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w))):C>3e5?(clearInterval(i),s({retryable:!0,message:"Connect failed",detail:"The request timed out. Try again."})):m.status==="revoked"&&(clearInterval(i),s({retryable:!0,message:"Request rejected",detail:"The request was rejected. Please try again."}))},2e3);return()=>{clearInterval(i),g.current.forEach(m=>clearTimeout(m))}},[]);let f=n?.status==="pending_approval"?n.signer_approval_url:void 0;return a.jsx(A,{appName:e.name,loading:k,success:j,errorMessage:l,connectUri:f,onBack:d?p:void 0,onClose:r,onOpenFarcaster:()=>{f&&(window.location.href=f)}})}};export{$ as FarcasterSignerStatusScreen,A as FarcasterSignerStatusView,$ as default};

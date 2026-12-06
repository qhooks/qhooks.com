import{r as c,j as a}from"./index-bHA4aszm-locks-d545e4988d.js";import{U as F,a as T,f as I,O as w,S as y,aM as O,d as _,g as o}from"./solana-C2qVx3Q_-locks-a9e2c0ce8b.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-D6sdhSHB-locks-1c3aa8ab61.js";import{n as B}from"./OpenLink-CUpJ1mOr-5psbKuXM-locks-ee5a404439.js";import{x as E}from"./QrCode-q6VkcfwB-CWJbByz9-locks-369af3879a.js";import{n as M}from"./ScreenLayout-B5KIshKq-B8zqp4v--locks-6e8b088968.js";import{l as h}from"./farcaster-DPlSjvF5-B0lLxTfh-locks-9f805f4a3b.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-DxgbJ-Yw-locks-9e5f0ae665.js";import"./Screen-BqYCWWp8-Bqs3O4gC-locks-f74210c6d9.js";import"./index-CWARkn2w-CBzI6c2B-locks-d12fd2e00e.js";let S="#8a63d2";const A=({appName:d,loading:p,success:u,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(M,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(R,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(U,{children:[a.jsx(D,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(P,{children:a.jsx(_,{})})}),a.jsxs(L,{children:[a.jsx(N,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let R=o.div`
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

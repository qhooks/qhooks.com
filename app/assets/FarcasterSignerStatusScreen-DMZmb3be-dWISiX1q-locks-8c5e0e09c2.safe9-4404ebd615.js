import{r as c,j as a}from"./index-R3vrf3dM-locks-e2fc1b5a39.safe9-9633b7682e.js";import{U as F,D as T,b as I,L as w,N as y,aJ as O,a as _,g as o}from"./Privy-CMUaXveM-locks-59f44e3262.safe9-3dcb610290.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-C_fqf6eA-locks-318d9ff9a7.safe9-c193d894b7.js";import{n as B}from"./OpenLink-CUpJ1mOr-ClBdj1H4-locks-0cbfdcf660.safe9-1ef220400f.js";import{x as E}from"./QrCode-q6VkcfwB-nexL-V7n-locks-fd0cbb115e.safe9-d655942882.js";import{n as A}from"./ScreenLayout-B5KIshKq-DnUuZGEK-locks-3b25abc44e.safe9-5a15b3d9e5.js";import{l as h}from"./farcaster-DPlSjvF5-CQl5CEB8-locks-8029af809d.safe9-238df901a9.js";import"./launch-Cgr-Kmso-locks-64937aa8c7.safe9-2b1ec13789.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-RL3COLuR-locks-00e5fc0549.safe9-9e25a4e52c.js";import"./Screen-BqYCWWp8-D-NSC0nI-locks-a2ec11d898.safe9-8e96beed80.js";import"./index-CWARkn2w-BJXvmljU-locks-4fa251f325.safe9-5f079d1bf4.js";let S="#8a63d2";const D=({appName:u,loading:p,success:d,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(A,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(L,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(M,{children:[a.jsx(N,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(P,{children:a.jsx(_,{})})}),a.jsxs(R,{children:[a.jsx(U,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let L=o.div`
  margin-top: 24px;
`,M=o.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
`,N=o.div`
  padding: 24px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 275px;
`,R=o.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
`,U=o.div`
  font-size: 0.875rem;
  text-align: center;
  color: var(--privy-color-foreground-2);
`,P=o.div`
  position: relative;
  width: 82px;
  height: 82px;
`;const ee={component:()=>{let{lastScreen:u,navigateBack:p,data:d}=F(),e=T(),{requestFarcasterSignerStatus:t,closePrivyModal:r}=I(),[l,s]=c.useState(void 0),[k,x]=c.useState(!1),[j,v]=c.useState(!1),g=c.useRef([]),n=d?.farcasterSigner;c.useEffect(()=>{let b=Date.now(),i=setInterval(async()=>{if(!n?.public_key)return clearInterval(i),void s({retryable:!0,message:"Connect failed",detail:"Something went wrong. Please try again."});n.status==="approved"&&(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w)));let m=await t(n?.public_key),C=Date.now()-b;m.status==="approved"?(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w))):C>3e5?(clearInterval(i),s({retryable:!0,message:"Connect failed",detail:"The request timed out. Try again."})):m.status==="revoked"&&(clearInterval(i),s({retryable:!0,message:"Request rejected",detail:"The request was rejected. Please try again."}))},2e3);return()=>{clearInterval(i),g.current.forEach(m=>clearTimeout(m))}},[]);let f=n?.status==="pending_approval"?n.signer_approval_url:void 0;return a.jsx(D,{appName:e.name,loading:k,success:j,errorMessage:l,connectUri:f,onBack:u?p:void 0,onClose:r,onOpenFarcaster:()=>{f&&(window.location.href=f)}})}};export{ee as FarcasterSignerStatusScreen,D as FarcasterSignerStatusView,ee as default};

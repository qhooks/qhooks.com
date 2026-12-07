import{r as c,j as a}from"./index-CpzgizGD-locks-a1089df39e.safe9-259f3f9f33.js";import{U as F,D as T,b as I,L as w,N as y,aJ as O,a as _,g as o}from"./Privy-CuBvFS6d-locks-80bc72dea4.safe9-58c78858cc.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-Cr5GNTQ9-locks-8482191956.safe9-b8b3db679f.js";import{n as B}from"./OpenLink-CUpJ1mOr-Cl_LTPaE-locks-7b8a338309.safe9-5ccfcec8b9.js";import{x as E}from"./QrCode-q6VkcfwB-CpDJha76-locks-7ed2d02cce.safe9-e516fac9ae.js";import{n as A}from"./ScreenLayout-B5KIshKq-fEm5rWJr-locks-ca1c6f188e.safe9-015a7ec944.js";import{l as h}from"./farcaster-DPlSjvF5-D2Elq_mL-locks-efefec548e.safe9-fd6653e05c.js";import"./launch-D4xZaCsv-locks-fe506c10b8.safe9-1c513357e2.js";import"./dijkstra-D_NXgYpA-locks-a7a1ad6ac3.js";import"./ModalFooter-W9Sd_7dV-GWo6tMde-locks-90861b286f.safe9-6a679fa2ba.js";import"./Screen-BqYCWWp8-Bsu11nPi-locks-8ba03ba3e0.safe9-8634295837.js";import"./index-CWARkn2w-BUYkRB88-locks-0d84234969.safe9-06df46a6e7.js";let S="#8a63d2";const D=({appName:u,loading:p,success:d,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(A,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(L,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(M,{children:[a.jsx(N,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(P,{children:a.jsx(_,{})})}),a.jsxs(R,{children:[a.jsx(U,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let L=o.div`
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

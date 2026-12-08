import{r as c,j as a}from"./index-Bo861cik-locks-ace8c65bbe.safe9-698aacc25a.js";import{U as F,D as T,b as I,L as w,N as y,aJ as O,a as _,g as o}from"./Privy-ygfOCFIy-locks-83c2b128c7.safe9-4003d3d746.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-K3aGbyRB-locks-c695e6f418.safe9-eebd19327c.js";import{n as B}from"./OpenLink-CUpJ1mOr-BTe8YKii-locks-40fdfc9106.safe9-dd33299994.js";import{x as E}from"./QrCode-q6VkcfwB-Ck2jSqQS-locks-689028a463.safe9-2ac88b0c79.js";import{n as A}from"./ScreenLayout-B5KIshKq-BgMb4wG_-locks-1405176a93.safe9-9bb8e1fa33.js";import{l as h}from"./farcaster-DPlSjvF5-D_tPVClS-locks-3abb7e291d.safe9-3b79df7ad3.js";import"./launch-UqiZEGb6-locks-b67466b87c.safe9-535ad70cc0.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-B6QUB_uq-locks-8b808beca2.safe9-cec352f16f.js";import"./Screen-BqYCWWp8-CgS91Uzi-locks-d1504d16a7.safe9-0d916a491a.js";import"./index-CWARkn2w-BkN1IA7D-locks-7efa73cc4f.safe9-ed0afe2fde.js";let S="#8a63d2";const D=({appName:u,loading:p,success:d,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(A,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(L,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(M,{children:[a.jsx(N,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(P,{children:a.jsx(_,{})})}),a.jsxs(R,{children:[a.jsx(U,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let L=o.div`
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

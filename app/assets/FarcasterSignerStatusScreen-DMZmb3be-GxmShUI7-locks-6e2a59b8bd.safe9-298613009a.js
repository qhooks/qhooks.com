import{r as c,j as a}from"./index-BYy0O0Ym-locks-605ea0408b.safe9-aa2ccc82c8.js";import{U as F,D as T,b as I,L as w,N as y,aJ as O,a as _,g as o}from"./Privy-NL5xtOFq-locks-e87d5430c5.safe9-455452308f.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-CHgdtrWm-locks-b82781add4.safe9-b1b70bcbcb.js";import{n as B}from"./OpenLink-CUpJ1mOr-CcTaV9Hk-locks-ca7c4d8978.safe9-d5cf5ff0f7.js";import{x as E}from"./QrCode-q6VkcfwB-Dmv1HE4m-locks-d4e16fbc32.safe9-e0a2d5ae18.js";import{n as A}from"./ScreenLayout-B5KIshKq-DSi5YiRS-locks-a4520d2413.safe9-05861a2da6.js";import{l as h}from"./farcaster-DPlSjvF5-CMgSn7x1-locks-3de2511a92.safe9-e72b509a52.js";import"./launch-DoQJHZI9-locks-83bbb5c0fd.safe9-c0a1a7d6fb.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-M0ItK9Zs-locks-b938e11a0d.safe9-74e64940e3.js";import"./Screen-BqYCWWp8-DrSvIpe4-locks-0fc2482e17.safe9-1553da0d9b.js";import"./index-CWARkn2w-ChDTSCai-locks-d50fbd0e58.safe9-b63a834eae.js";let S="#8a63d2";const D=({appName:u,loading:p,success:d,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(A,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(L,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(M,{children:[a.jsx(N,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(P,{children:a.jsx(_,{})})}),a.jsxs(R,{children:[a.jsx(U,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let L=o.div`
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

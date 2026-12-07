import{r as c,j as a}from"./index-C-r51a4v.js";import{U as T,a as F,f as I,T as w,W as y,aP as O,d as _,g as o}from"./solana-BEGQzVHR.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-BUw6jmiF.js";import{n as B}from"./OpenLink-CUpJ1mOr-B2aZCLbI.js";import{x as E}from"./QrCode-q6VkcfwB-BZE1WGCL.js";import{n as A}from"./ScreenLayout-B5KIshKq-BD4PPZsb.js";import{l as h}from"./farcaster-DPlSjvF5-eOkr50Jn.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-Dqrp8160.js";import"./Screen-BqYCWWp8-DeuDxSW8.js";import"./index-CWARkn2w-DapSxdsa.js";let S="#8a63d2";const M=({appName:d,loading:p,success:u,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(A,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(P,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(R,{children:[a.jsx(U,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(N,{children:a.jsx(_,{})})}),a.jsxs(D,{children:[a.jsx(L,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let P=o.div`
  margin-top: 24px;
`,R=o.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
`,U=o.div`
  padding: 24px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 275px;
`,D=o.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
`,L=o.div`
  font-size: 0.875rem;
  text-align: center;
  color: var(--privy-color-foreground-2);
`,N=o.div`
  position: relative;
  width: 82px;
  height: 82px;
`;const $={component:()=>{let{lastScreen:d,navigateBack:p,data:u}=T(),e=F(),{requestFarcasterSignerStatus:t,closePrivyModal:r}=I(),[l,s]=c.useState(void 0),[k,x]=c.useState(!1),[j,v]=c.useState(!1),g=c.useRef([]),n=u?.farcasterSigner;c.useEffect(()=>{let b=Date.now(),i=setInterval(async()=>{if(!n?.public_key)return clearInterval(i),void s({retryable:!0,message:"Connect failed",detail:"Something went wrong. Please try again."});n.status==="approved"&&(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w)));let m=await t(n?.public_key),C=Date.now()-b;m.status==="approved"?(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w))):C>3e5?(clearInterval(i),s({retryable:!0,message:"Connect failed",detail:"The request timed out. Try again."})):m.status==="revoked"&&(clearInterval(i),s({retryable:!0,message:"Request rejected",detail:"The request was rejected. Please try again."}))},2e3);return()=>{clearInterval(i),g.current.forEach(m=>clearTimeout(m))}},[]);let f=n?.status==="pending_approval"?n.signer_approval_url:void 0;return a.jsx(M,{appName:e.name,loading:k,success:j,errorMessage:l,connectUri:f,onBack:d?p:void 0,onClose:r,onOpenFarcaster:()=>{f&&(window.location.href=f)}})}};export{$ as FarcasterSignerStatusScreen,M as FarcasterSignerStatusView,$ as default};

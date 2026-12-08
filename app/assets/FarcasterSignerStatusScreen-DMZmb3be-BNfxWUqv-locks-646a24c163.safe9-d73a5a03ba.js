import{r as c,j as a}from"./index-C2eZg4Eh-locks-6e0734146f.safe9-f6c4dbc679.js";import{U as F,D as T,b as I,L as w,N as y,aJ as O,a as _,g as o}from"./Privy-B2qH7w-4-locks-0a3c266cf2.safe9-ce9a2da62d.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-ZADmsxda-locks-047f856923.safe9-667bfd3248.js";import{n as B}from"./OpenLink-CUpJ1mOr-DNgrNJJR-locks-207ee9cbf3.safe9-052ec6dc88.js";import{x as E}from"./QrCode-q6VkcfwB-nyRHK6KG-locks-93a305fbd3.safe9-ccdb0edfc2.js";import{n as A}from"./ScreenLayout-B5KIshKq-CfH6XAQ4-locks-3051148352.safe9-11c1ae2eae.js";import{l as h}from"./farcaster-DPlSjvF5-CybPxCws-locks-884e27e790.safe9-ad741016b2.js";import"./launch-BBuWckDn-locks-d305477255.safe9-79decef53a.js";import"./export-controls-BaHuBVR6-locks-87dbe3bb03.safe9-69f0240dd4.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-1xBH64OF-locks-2fe8dec1e1.safe9-966f891a72.js";import"./Screen-BqYCWWp8-DVeCC_wU-locks-2cadb08fbc.safe9-cfe6638815.js";import"./index-CWARkn2w-BcH5_pu3-locks-aa5316f647.safe9-d38a825c6e.js";let S="#8a63d2";const D=({appName:u,loading:p,success:d,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(A,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(L,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(M,{children:[a.jsx(N,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(P,{children:a.jsx(_,{})})}),a.jsxs(R,{children:[a.jsx(U,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let L=o.div`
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
`;const ae={component:()=>{let{lastScreen:u,navigateBack:p,data:d}=F(),e=T(),{requestFarcasterSignerStatus:t,closePrivyModal:r}=I(),[l,s]=c.useState(void 0),[k,x]=c.useState(!1),[j,v]=c.useState(!1),g=c.useRef([]),n=d?.farcasterSigner;c.useEffect(()=>{let b=Date.now(),i=setInterval(async()=>{if(!n?.public_key)return clearInterval(i),void s({retryable:!0,message:"Connect failed",detail:"Something went wrong. Please try again."});n.status==="approved"&&(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w)));let m=await t(n?.public_key),C=Date.now()-b;m.status==="approved"?(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w))):C>3e5?(clearInterval(i),s({retryable:!0,message:"Connect failed",detail:"The request timed out. Try again."})):m.status==="revoked"&&(clearInterval(i),s({retryable:!0,message:"Request rejected",detail:"The request was rejected. Please try again."}))},2e3);return()=>{clearInterval(i),g.current.forEach(m=>clearTimeout(m))}},[]);let f=n?.status==="pending_approval"?n.signer_approval_url:void 0;return a.jsx(D,{appName:e.name,loading:k,success:j,errorMessage:l,connectUri:f,onBack:u?p:void 0,onClose:r,onOpenFarcaster:()=>{f&&(window.location.href=f)}})}};export{ae as FarcasterSignerStatusScreen,D as FarcasterSignerStatusView,ae as default};

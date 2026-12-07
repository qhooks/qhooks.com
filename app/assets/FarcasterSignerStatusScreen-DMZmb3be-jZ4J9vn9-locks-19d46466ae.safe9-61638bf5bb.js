import{r as c,j as a}from"./index-DIkhyIOR-locks-613eaf47cf.safe9-6bb17bc926.js";import{U as F,a as T,f as I,O as w,S as y,aM as O,d as _,g as o}from"./solana-DwSwNQX_-locks-cf17cfb6f0.safe9-b89717249d.js";import{h as q}from"./CopyToClipboard-i_OQSBJr--1oy8Bh5-locks-e382f64088.safe9-180ad44c9f.js";import{n as B}from"./OpenLink-CUpJ1mOr-DphASLgO-locks-ff64c70c5a.safe9-5b1b38fae5.js";import{x as E}from"./QrCode-q6VkcfwB-CQ2YtQ9x-locks-2e833fd003.safe9-5e291375b0.js";import{n as M}from"./ScreenLayout-B5KIshKq-DsNYe_kX-locks-6903f23e69.safe9-9c4faf154c.js";import{l as h}from"./farcaster-DPlSjvF5-BozWJQnF-locks-bb7d11355b.safe9-42acbefd00.js";import"./dijkstra-D_NXgYpA-locks-a7a1ad6ac3.js";import"./ModalFooter-W9Sd_7dV-D5OTSNLR-locks-886971b24e.safe9-bb1d20080f.js";import"./Screen-BqYCWWp8-DIAw6ZiC-locks-9726aa6a70.safe9-637786a6c3.js";import"./index-CWARkn2w-Cs8kQFB8-locks-7ee4086364.safe9-3717c9ec06.js";let S="#8a63d2";const A=({appName:d,loading:p,success:u,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(M,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(R,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(U,{children:[a.jsx(D,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(P,{children:a.jsx(_,{})})}),a.jsxs(L,{children:[a.jsx(N,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let R=o.div`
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

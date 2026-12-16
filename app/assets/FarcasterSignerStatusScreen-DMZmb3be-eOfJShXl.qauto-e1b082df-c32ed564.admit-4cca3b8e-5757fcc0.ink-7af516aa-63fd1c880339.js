import{r as c,j as t}from"./index-Cw7AnAFb.qauto-e1b082df-74186a75.admit-4cca3b8e-11e0c977.ink-7af516aa-29e36ca9a40f.js";import{U as F,D as T,b as I,L as w,N as y,aJ as O,a as _,g as o}from"./Privy-rhuwSdot.qauto-e1b082df-57f694a6.admit-4cca3b8e-2d7d249d.ink-7af516aa-4056c8c5eeba.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-BsARU106.qauto-e1b082df-809406ae.admit-4cca3b8e-23026733.ink-7af516aa-bf0ed74e0d5e.js";import{n as B}from"./OpenLink-CUpJ1mOr-TG09ZYQH.qauto-e1b082df-09a46555.admit-4cca3b8e-2cab77b5.ink-7af516aa-c6becb56a4e0.js";import{x as E}from"./QrCode-q6VkcfwB-nwyQowOu.qauto-e1b082df-1c823ae5.admit-4cca3b8e-e1fc1fbc.ink-7af516aa-c2e9a6b3b51e.js";import{n as A}from"./ScreenLayout-B5KIshKq-3tFI8uM9.qauto-e1b082df-e4e33409.admit-4cca3b8e-188ca785.ink-7af516aa-c73e911cb0b6.js";import{l as h}from"./farcaster-DPlSjvF5-C0COessZ.qauto-e1b082df-d037915e.admit-4cca3b8e-b77e227d.ink-7af516aa-2a49f137a17c.js";import"./index.browser-B-wiYkZ_.js";import"./index.browser-OpLoecuz.js";import"./launch-CW89Du_f.qauto-e1b082df-83db40d3.admit-4cca3b8e-4356c364.ink-7af516aa-606d40c11043.js";import"./export-controls-B-0kPvFZ.qauto-e1b082df-78886e42.admit-4cca3b8e-f8ee7d03.ink-7af516aa-6c5ccdf8c8ee.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-DWXtm2Ap.qauto-e1b082df-3b2c98bb.admit-4cca3b8e-67be6307.ink-7af516aa-39e5c0ef781b.js";import"./Screen-BqYCWWp8-Bgy2r9Dx.qauto-e1b082df-78ff0366.admit-4cca3b8e-7fad94fc.ink-7af516aa-61baad4d08dd.js";import"./index-CWARkn2w-D66gJT34.qauto-e1b082df-75277690.admit-4cca3b8e-fdf461b4.ink-7af516aa-ee099c2f2e98.js";let S="#8a63d2";const D=({appName:u,loading:p,success:d,errorMessage:e,connectUri:a,onBack:r,onClose:l,onOpenFarcaster:s})=>t.jsx(A,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},primaryCta:a&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},onBack:r,onClose:l,watermark:!0,children:a&&y&&t.jsx(L,{children:t.jsx(B,{text:"Take me to Farcaster",url:a,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:t.jsxs(M,{children:[t.jsx(N,{children:a?t.jsx(E,{url:a,size:275,squareLogoElement:h}):t.jsx(P,{children:t.jsx(_,{})})}),t.jsxs(R,{children:[t.jsx(U,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),a&&t.jsx(q,{text:a,itemName:"link",color:S})]})]})});let L=o.div`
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
`;const re={component:()=>{let{lastScreen:u,navigateBack:p,data:d}=F(),e=T(),{requestFarcasterSignerStatus:a,closePrivyModal:r}=I(),[l,s]=c.useState(void 0),[k,x]=c.useState(!1),[j,v]=c.useState(!1),g=c.useRef([]),n=d?.farcasterSigner;c.useEffect(()=>{let b=Date.now(),i=setInterval(async()=>{if(!n?.public_key)return clearInterval(i),void s({retryable:!0,message:"Connect failed",detail:"Something went wrong. Please try again."});n.status==="approved"&&(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w)));let m=await a(n?.public_key),C=Date.now()-b;m.status==="approved"?(clearInterval(i),x(!1),v(!0),g.current.push(setTimeout(()=>r({shouldCallAuthOnSuccess:!1,isSuccess:!0}),w))):C>3e5?(clearInterval(i),s({retryable:!0,message:"Connect failed",detail:"The request timed out. Try again."})):m.status==="revoked"&&(clearInterval(i),s({retryable:!0,message:"Request rejected",detail:"The request was rejected. Please try again."}))},2e3);return()=>{clearInterval(i),g.current.forEach(m=>clearTimeout(m))}},[]);let f=n?.status==="pending_approval"?n.signer_approval_url:void 0;return t.jsx(D,{appName:e.name,loading:k,success:j,errorMessage:l,connectUri:f,onBack:u?p:void 0,onClose:r,onOpenFarcaster:()=>{f&&(window.location.href=f)}})}};export{re as FarcasterSignerStatusScreen,D as FarcasterSignerStatusView,re as default};

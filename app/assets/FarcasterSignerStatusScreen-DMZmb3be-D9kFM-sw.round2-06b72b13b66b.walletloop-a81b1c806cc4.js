import{r as c,j as t}from"./index-Y0QviEmr.round2-39c3e5864f20.walletloop-b0fe0b9bced1.js";import{U as F,D as T,b as I,L as w,N as y,aJ as O,a as _,g as o}from"./Privy-NPyu4Oz7.round2-57aa4239d882.walletloop-f83af7fe1573.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-Cc0Onfpm.round2-40656b063d39.walletloop-dfe4084c0d02.js";import{n as B}from"./OpenLink-CUpJ1mOr-Bxvfn-Nj.round2-22e9d309fe86.walletloop-b3ee0c86b08d.js";import{x as E}from"./QrCode-q6VkcfwB-BP-DPqyL.round2-cec16dc73441.walletloop-acc664c352b9.js";import{n as A}from"./ScreenLayout-B5KIshKq-CtPa_Iex.round2-c6c69aa63359.walletloop-768460db1c39.js";import{l as h}from"./farcaster-DPlSjvF5-DUJqJoyX.round2-bd65e6c5439f.walletloop-4cbb35c07251.js";import"./index.browser-B-wiYkZ_.js";import"./index.browser-OpLoecuz.js";import"./launch-DgbEXqyB.round2-84f002d43d12.walletloop-d7828ae41367.js";import"./export-controls-AvDB1reW.round2-30ee9d379097.walletloop-338fcd619022.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-DIYyUhau.round2-731ed5ba5464.walletloop-76281046ef54.js";import"./Screen-BqYCWWp8-DIENG_6v.round2-b6eda21e83fd.walletloop-9a17eae0fa82.js";import"./index-CWARkn2w-B9WUAV3t.round2-15d40c2fbdff.walletloop-694f8b73fef6.js";let S="#8a63d2";const D=({appName:u,loading:p,success:d,errorMessage:e,connectUri:a,onBack:r,onClose:l,onOpenFarcaster:s})=>t.jsx(A,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},primaryCta:a&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:d,fail:!!e},onBack:r,onClose:l,watermark:!0,children:a&&y&&t.jsx(L,{children:t.jsx(B,{text:"Take me to Farcaster",url:a,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${u} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:t.jsxs(M,{children:[t.jsx(N,{children:a?t.jsx(E,{url:a,size:275,squareLogoElement:h}):t.jsx(P,{children:t.jsx(_,{})})}),t.jsxs(R,{children:[t.jsx(U,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),a&&t.jsx(q,{text:a,itemName:"link",color:S})]})]})});let L=o.div`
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

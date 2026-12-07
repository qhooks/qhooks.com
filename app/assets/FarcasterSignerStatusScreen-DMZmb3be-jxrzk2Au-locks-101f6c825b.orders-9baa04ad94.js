import{r as c,j as a}from"./index-DHZfOt00-locks-7a9a64be92.orders-697b024945.js";import{U as F,a as T,f as I,O as w,S as y,aM as O,d as _,g as o}from"./solana-FKzCwqmX-locks-c5a7a05ab7.orders-9ad181e2e1.js";import{h as q}from"./CopyToClipboard-i_OQSBJr-CxvaP6f4-locks-b94908dfb6.orders-1d339f9fe5.js";import{n as B}from"./OpenLink-CUpJ1mOr-DZ4REm39-locks-f35b5789be.orders-898748a3db.js";import{x as E}from"./QrCode-q6VkcfwB-CE8ys-Gf-locks-aa889c8289.orders-a7e9023e54.js";import{n as M}from"./ScreenLayout-B5KIshKq-DLRuh4Fg-locks-5a0f03eaeb.orders-cee2df2fb6.js";import{l as h}from"./farcaster-DPlSjvF5-CzX5WheZ-locks-f2e58708d5.orders-f5c3230f4b.js";import"./dijkstra-D_NXgYpA.js";import"./ModalFooter-W9Sd_7dV-zXrUrKwr-locks-eb3cfd0617.orders-596cec01ca.js";import"./Screen-BqYCWWp8-DjiEnjUE-locks-1481288346.orders-38db79aa62.js";import"./index-CWARkn2w-nga6X26a-locks-1569dd7b2e.orders-40b1cf5db2.js";let S="#8a63d2";const A=({appName:d,loading:p,success:u,errorMessage:e,connectUri:t,onBack:r,onClose:l,onOpenFarcaster:s})=>a.jsx(M,y||p?O?{title:e?e.message:"Add a signer to Farcaster",subtitle:e?e.detail:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},primaryCta:t&&s?{label:"Open Farcaster app",onClick:s}:void 0,onBack:r,onClose:l,watermark:!0}:{title:e?e.message:"Requesting signer from Farcaster",subtitle:e?e.detail:"This should only take a moment",icon:h,iconVariant:"loading",iconLoadingStatus:{success:u,fail:!!e},onBack:r,onClose:l,watermark:!0,children:t&&y&&a.jsx(R,{children:a.jsx(B,{text:"Take me to Farcaster",url:t,color:S})})}:{title:"Add a signer to Farcaster",subtitle:`This will allow ${d} to add casts, likes, follows, and more on your behalf.`,onBack:r,onClose:l,watermark:!0,children:a.jsxs(U,{children:[a.jsx(D,{children:t?a.jsx(E,{url:t,size:275,squareLogoElement:h}):a.jsx(P,{children:a.jsx(_,{})})}),a.jsxs(L,{children:[a.jsx(N,{children:"Or copy this link and paste it into a phone browser to open the Farcaster app."}),t&&a.jsx(q,{text:t,itemName:"link",color:S})]})]})});let R=o.div`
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

import{r as o,j as t}from"./index-DdvrVydf.qtoken-adbff89f0b-54ddd74b.js";import{Q as M,b as A,U as I,bN as O,_ as S,ba as E,bb as _,L as k,at as z,bO as P,g as p,a3 as q,bP as F,bQ as H}from"./Privy-B_wqSNry.qtoken-adbff89f0b-45c070f4.js";import{h as Q}from"./CopyToClipboard-i_OQSBJr-WxZS8v8p.qtoken-adbff89f0b-d7053398.js";import{d as V}from"./Layouts-CaU-iybi-B2rAJVko.qtoken-adbff89f0b-42e9f08d.js";import{a as $,i as J}from"./JsonTree-BHzNC-ic-DuQvGSHo.qtoken-adbff89f0b-85c2c2cc.js";import{n as G}from"./ScreenLayout-B5KIshKq-Baf71Yli.qtoken-adbff89f0b-7a8253bf.js";import{c as K}from"./createLucideIcon-CkYXdow0.qtoken-adbff89f0b-355c7537.js";import"./index.browser-B-wiYkZ_.js";import"./index.browser-OpLoecuz.js";import"./launch-p8afQKfF.qtoken-adbff89f0b-d55d985d.js";import"./export-controls-BU17Pb0W.qtoken-adbff89f0b-f277aaa1.js";import"./ModalFooter-W9Sd_7dV-Cck3A6FZ.qtoken-adbff89f0b-dc522add.js";import"./Screen-BqYCWWp8-BmLiKhxZ.qtoken-adbff89f0b-6b28a7b8.js";import"./index-CWARkn2w-5YfDzTj5.qtoken-adbff89f0b-34988cc3.js";/**
 * @license lucide-react v0.554.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W=[["path",{d:"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7",key:"1m0v6g"}],["path",{d:"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z",key:"ohrbg2"}]],B=K("square-pen",W),X=p.img`
  && {
    height: ${e=>e.size==="sm"?"65px":"140px"};
    width: ${e=>e.size==="sm"?"65px":"140px"};
    border-radius: 16px;
    margin-bottom: 12px;
  }
`;let Y=e=>{if(!q(e))return e;try{let s=F(e);return s.includes("�")?e:s}catch{return e}},Z=e=>{try{let s=H.decode(e),i=new TextDecoder().decode(s);return i.includes("�")?e:i}catch{return e}},ee=e=>{let{types:s,primaryType:i,...l}=e.typedData;return t.jsxs(t.Fragment,{children:[t.jsx(ie,{data:l}),t.jsx(Q,{text:(n=e.typedData,JSON.stringify(n,null,2)),itemName:"full payload to clipboard"})," "]});var n};const te=({method:e,messageData:s,copy:i,iconUrl:l,isLoading:n,success:u,walletProxyIsLoading:g,errorMessage:m,isCancellable:x,onSign:c,onCancel:y,onClose:d})=>t.jsx(G,{title:i.title,subtitle:i.description,showClose:!0,onClose:d,icon:B,iconVariant:"subtle",helpText:m?t.jsx(se,{children:m}):void 0,primaryCta:{label:i.buttonText,onClick:c,disabled:n||u||g,loading:n},secondaryCta:x?{label:"Not now",onClick:y,disabled:n||u||g}:void 0,watermark:!0,children:t.jsxs(V,{children:[l?t.jsx(X,{style:{alignSelf:"center"},size:"sm",src:l,alt:"app image"}):null,t.jsxs(ae,{children:[e==="personal_sign"&&t.jsx(j,{children:Y(s)}),e==="eth_signTypedData_v4"&&t.jsx(ee,{typedData:s}),e==="solana_signMessage"&&t.jsx(j,{children:Z(s)})]})]})}),be={component:()=>{let{authenticated:e}=M(),{initializeWalletProxy:s,closePrivyModal:i}=A(),{navigate:l,data:n,onUserCloseViaDialogOrKeybindRef:u}=I(),[g,m]=o.useState(!0),[x,c]=o.useState(""),[y,d]=o.useState(),[f,C]=o.useState(null),[w,b]=o.useState(!1);o.useEffect(()=>{e||l("LandingScreen")},[e]),o.useEffect(()=>{s(O).then(a=>{m(!1),a||(c("An error has occurred, please try again."),d(new S(new E(x,_.E32603_DEFAULT_INTERNAL_ERROR.eipCode))))})},[]);let{method:R,data:v,confirmAndSign:L,onSuccess:N,onFailure:U,uiOptions:r}=n.signMessage,D={title:r?.title||"Sign message",description:r?.description||"Signing this message will not cost you any fees.",buttonText:r?.buttonText||"Sign and continue"},h=a=>{a?N(a):U(y||new S(new E("The user rejected the request.",_.E4001_USER_REJECTED_REQUEST.eipCode))),i({shouldCallAuthOnSuccess:!1}),setTimeout(()=>{C(null),c(""),d(void 0)},200)};return u.current=()=>{h(f)},t.jsx(te,{method:R,messageData:v,copy:D,iconUrl:r?.iconUrl&&typeof r.iconUrl=="string"?r.iconUrl:void 0,isLoading:w,success:f!==null,walletProxyIsLoading:g,errorMessage:x,isCancellable:r?.isCancellable,onSign:async()=>{b(!0),c("");try{let a=await L();C(a),b(!1),setTimeout(()=>{h(a)},k)}catch(a){console.error(a);let T=a instanceof z&&a.code===P.MISSING_MFA_ENROLLMENT?a.message:"An error has occurred, please try again.";c(T),d(new S(new E(T,_.E32603_DEFAULT_INTERNAL_ERROR.eipCode))),b(!1)}},onCancel:()=>h(null),onClose:()=>h(f)})}};let ae=p.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
`,se=p.p`
  && {
    margin: 0;
    width: 100%;
    text-align: center;
    color: var(--privy-color-error-dark);
    font-size: 14px;
    line-height: 22px;
  }
`,ie=p($)`
  margin-top: 0;
`,j=p(J)`
  margin-top: 0;
`;export{be as SignRequestScreen,te as SignRequestView,be as default};

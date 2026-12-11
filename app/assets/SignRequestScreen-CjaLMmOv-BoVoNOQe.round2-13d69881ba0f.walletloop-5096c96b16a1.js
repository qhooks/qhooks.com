import{r as o,j as t}from"./index-Y0QviEmr.round2-39c3e5864f20.walletloop-b0fe0b9bced1.js";import{Q as M,b as A,U as I,bN as O,_ as S,ba as E,bb as _,L as k,at as z,bO as P,g as p,a3 as q,bP as F,bQ as H}from"./Privy-NPyu4Oz7.round2-57aa4239d882.walletloop-f83af7fe1573.js";import{h as Q}from"./CopyToClipboard-i_OQSBJr-Cc0Onfpm.round2-40656b063d39.walletloop-dfe4084c0d02.js";import{d as V}from"./Layouts-CaU-iybi-lp93_7xM.round2-0603ed6d1e83.walletloop-4058fab59224.js";import{a as $,i as J}from"./JsonTree-BHzNC-ic-BOTcxPi0.round2-f4baaf694ae4.walletloop-aed6e352c3de.js";import{n as G}from"./ScreenLayout-B5KIshKq-CtPa_Iex.round2-c6c69aa63359.walletloop-768460db1c39.js";import{c as K}from"./createLucideIcon-CXmDii9b.round2-97a7bb18e227.walletloop-a49c905c33cb.js";import"./index.browser-B-wiYkZ_.js";import"./index.browser-OpLoecuz.js";import"./launch-DgbEXqyB.round2-84f002d43d12.walletloop-d7828ae41367.js";import"./export-controls-AvDB1reW.round2-30ee9d379097.walletloop-338fcd619022.js";import"./ModalFooter-W9Sd_7dV-DIYyUhau.round2-731ed5ba5464.walletloop-76281046ef54.js";import"./Screen-BqYCWWp8-DIENG_6v.round2-b6eda21e83fd.walletloop-9a17eae0fa82.js";import"./index-CWARkn2w-B9WUAV3t.round2-15d40c2fbdff.walletloop-694f8b73fef6.js";/**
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

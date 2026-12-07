import{r as o,j as t}from"./index-DHZfOt00-locks-7a9a64be92.orders-697b024945.js";import{V as M,f as A,U as I,bW as O,a2 as b,bd as E,be as w,O as k,aw as z,bX as q,g as u,a6 as F,bY as P,bZ as V}from"./solana-FKzCwqmX-locks-c5a7a05ab7.orders-9ad181e2e1.js";import{h as H}from"./CopyToClipboard-i_OQSBJr-CxvaP6f4-locks-b94908dfb6.orders-1d339f9fe5.js";import{d as $}from"./Layouts-CaU-iybi-6qiNDTg0-locks-397f738a2d.orders-7de4017959.js";import{a as J,i as W}from"./JsonTree-BHzNC-ic-C-pXsnhX-locks-0bf0477871.orders-94cab4be64.js";import{n as G}from"./ScreenLayout-B5KIshKq-DLRuh4Fg-locks-5a0f03eaeb.orders-cee2df2fb6.js";import{c as K}from"./createLucideIcon-DCgQ01mE-locks-4b3e3bcecc.orders-b60e248084.js";import"./ModalFooter-W9Sd_7dV-zXrUrKwr-locks-eb3cfd0617.orders-596cec01ca.js";import"./Screen-BqYCWWp8-DjiEnjUE-locks-1481288346.orders-38db79aa62.js";import"./index-CWARkn2w-nga6X26a-locks-1569dd7b2e.orders-40b1cf5db2.js";/**
 * @license lucide-react v0.554.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q=[["path",{d:"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7",key:"1m0v6g"}],["path",{d:"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z",key:"ohrbg2"}]],X=K("square-pen",Q),Y=u.img`
  && {
    height: ${e=>e.size==="sm"?"65px":"140px"};
    width: ${e=>e.size==="sm"?"65px":"140px"};
    border-radius: 16px;
    margin-bottom: 12px;
  }
`;let Z=e=>{if(!F(e))return e;try{let s=P(e);return s.includes("�")?e:s}catch{return e}},B=e=>{try{let s=V.decode(e),i=new TextDecoder().decode(s);return i.includes("�")?e:i}catch{return e}},ee=e=>{let{types:s,primaryType:i,...l}=e.typedData;return t.jsxs(t.Fragment,{children:[t.jsx(ie,{data:l}),t.jsx(H,{text:(n=e.typedData,JSON.stringify(n,null,2)),itemName:"full payload to clipboard"})," "]});var n};const te=({method:e,messageData:s,copy:i,iconUrl:l,isLoading:n,success:p,walletProxyIsLoading:g,errorMessage:m,isCancellable:x,onSign:c,onCancel:y,onClose:d})=>t.jsx(G,{title:i.title,subtitle:i.description,showClose:!0,onClose:d,icon:X,iconVariant:"subtle",helpText:m?t.jsx(se,{children:m}):void 0,primaryCta:{label:i.buttonText,onClick:c,disabled:n||p||g,loading:n},secondaryCta:x?{label:"Not now",onClick:y,disabled:n||p||g}:void 0,watermark:!0,children:t.jsxs($,{children:[l?t.jsx(Y,{style:{alignSelf:"center"},size:"sm",src:l,alt:"app image"}):null,t.jsxs(ae,{children:[e==="personal_sign"&&t.jsx(_,{children:Z(s)}),e==="eth_signTypedData_v4"&&t.jsx(ee,{typedData:s}),e==="solana_signMessage"&&t.jsx(_,{children:B(s)})]})]})}),xe={component:()=>{let{authenticated:e}=M(),{initializeWalletProxy:s,closePrivyModal:i}=A(),{navigate:l,data:n,onUserCloseViaDialogOrKeybindRef:p}=I(),[g,m]=o.useState(!0),[x,c]=o.useState(""),[y,d]=o.useState(),[f,C]=o.useState(null),[j,S]=o.useState(!1);o.useEffect(()=>{e||l("LandingScreen")},[e]),o.useEffect(()=>{s(O).then(a=>{m(!1),a||(c("An error has occurred, please try again."),d(new b(new E(x,w.E32603_DEFAULT_INTERNAL_ERROR.eipCode))))})},[]);let{method:R,data:v,confirmAndSign:L,onSuccess:U,onFailure:D,uiOptions:r}=n.signMessage,N={title:r?.title||"Sign message",description:r?.description||"Signing this message will not cost you any fees.",buttonText:r?.buttonText||"Sign and continue"},h=a=>{a?U(a):D(y||new b(new E("The user rejected the request.",w.E4001_USER_REJECTED_REQUEST.eipCode))),i({shouldCallAuthOnSuccess:!1}),setTimeout(()=>{C(null),c(""),d(void 0)},200)};return p.current=()=>{h(f)},t.jsx(te,{method:R,messageData:v,copy:N,iconUrl:r?.iconUrl&&typeof r.iconUrl=="string"?r.iconUrl:void 0,isLoading:j,success:f!==null,walletProxyIsLoading:g,errorMessage:x,isCancellable:r?.isCancellable,onSign:async()=>{S(!0),c("");try{let a=await L();C(a),S(!1),setTimeout(()=>{h(a)},k)}catch(a){console.error(a);let T=a instanceof z&&a.code===q.MISSING_MFA_ENROLLMENT?a.message:"An error has occurred, please try again.";c(T),d(new b(new E(T,w.E32603_DEFAULT_INTERNAL_ERROR.eipCode))),S(!1)}},onCancel:()=>h(null),onClose:()=>h(f)})}};let ae=u.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
`,se=u.p`
  && {
    margin: 0;
    width: 100%;
    text-align: center;
    color: var(--privy-color-error-dark);
    font-size: 14px;
    line-height: 22px;
  }
`,ie=u(J)`
  margin-top: 0;
`,_=u(W)`
  margin-top: 0;
`;export{xe as SignRequestScreen,te as SignRequestView,xe as default};

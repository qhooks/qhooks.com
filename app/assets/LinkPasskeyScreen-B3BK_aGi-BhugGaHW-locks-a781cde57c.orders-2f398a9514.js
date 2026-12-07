import{r as p,j as e}from"./index-DHZfOt00-locks-7a9a64be92.orders-697b024945.js";import{g as n,V as I,bI as P,f as L,U as N,t as j,j as x,x as C,bJ as A}from"./solana-FKzCwqmX-locks-c5a7a05ab7.orders-9ad181e2e1.js";import{a as S,c as k}from"./TodoList-DnyULl18-D6_uWx0c-locks-bb10e564d5.orders-197b3ce8d9.js";import{n as v}from"./ScreenLayout-B5KIshKq-DLRuh4Fg-locks-5a0f03eaeb.orders-cee2df2fb6.js";import{C as U}from"./circle-check-big-Co-NAW52-locks-a83a3e9619.orders-37e447822b.js";import{F as w}from"./fingerprint-pattern-DU2aNFxk-locks-fe1e18c413.orders-4852f5c259.js";import{c as M}from"./createLucideIcon-DCgQ01mE-locks-4b3e3bcecc.orders-b60e248084.js";import"./x-BSdxZ1Dm-locks-c59b47fd64.orders-f99afd47e8.js";import"./check-CWAHDPRr-locks-7f7de49333.orders-b39d41e6dc.js";import"./ModalFooter-W9Sd_7dV-zXrUrKwr-locks-eb3cfd0617.orders-596cec01ca.js";import"./Screen-BqYCWWp8-DjiEnjUE-locks-1481288346.orders-38db79aa62.js";import"./index-CWARkn2w-nga6X26a-locks-1569dd7b2e.orders-40b1cf5db2.js";/**
 * @license lucide-react v0.554.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z=[["path",{d:"M10 11v6",key:"nco0om"}],["path",{d:"M14 11v6",key:"outv1u"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",key:"miytrc"}],["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",key:"e791ji"}]],B=M("trash-2",z),W=({passkeys:s,name:l,isLoading:h,errorReason:m,success:c,expanded:o,onLinkPasskey:u,onUnlinkPasskey:t,onExpand:r,onBack:i,onClose:a})=>c?e.jsx(v,{title:"Passkeys updated",icon:U,iconVariant:"success",primaryCta:{label:"Done",onClick:a},onClose:a,watermark:!0}):o?e.jsx(v,{icon:w,title:"Your passkeys",onBack:i,onClose:a,watermark:!0,children:e.jsx(b,{passkeys:s,expanded:o,onUnlink:t,onExpand:r})}):e.jsxs(v,{icon:w,title:"Set up passkey verification",subtitle:"Verify with passkey",primaryCta:{label:"Add new passkey",onClick:u,loading:h},onClose:a,watermark:!0,helpText:m||void 0,children:[s.length===0?e.jsx(D,{}):e.jsx(T,{children:e.jsx(b,{passkeys:s,expanded:o,onUnlink:t,onExpand:r})}),l?e.jsxs(V,{children:[e.jsx(_,{children:"New Passkey Name"}),e.jsx($,{children:l})]}):null]});let T=n.div`
  margin-bottom: 0.75rem;
`,V=n.div`
  margin-top: 0.25rem;
`,_=n.div`
  color: var(--privy-color-foreground-2);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1rem;
  margin-bottom: 0.25rem;
`,$=n.div`
  color: var(--privy-color-foreground);
  font-size: 0.875rem;
  line-height: 1.25rem;
`,b=({passkeys:s,expanded:l,onUnlink:h,onExpand:m})=>{let[c,o]=p.useState([]),u=l?s.length:2;return e.jsxs("div",{children:[e.jsx(Y,{children:"Your passkeys"}),e.jsxs(R,{children:[s.slice(0,u).map(t=>{return e.jsxs(q,{children:[e.jsxs("div",{children:[e.jsx(H,{children:(r=t,r.authenticatorName?r.createdWithBrowser?`${r.authenticatorName} on ${r.createdWithBrowser}`:r.authenticatorName:r.createdWithBrowser?r.createdWithOs?`${r.createdWithBrowser} on ${r.createdWithOs}`:`${r.createdWithBrowser}`:"Unknown device")}),e.jsxs(K,{children:["Last used:"," ",(t.latestVerifiedAt??t.firstVerifiedAt)?.toLocaleString()??"N/A"]})]}),e.jsx(J,{disabled:c.includes(t.credentialId),onClick:()=>(async i=>{o(a=>a.concat([i])),await h(i),o(a=>a.filter(f=>f!==i))})(t.credentialId),children:c.includes(t.credentialId)?e.jsx(A,{}):e.jsx(B,{size:16})})]},t.credentialId);var r}),s.length>2&&!l&&e.jsx(F,{onClick:m,children:"View all"})]})]})},D=()=>e.jsxs(S,{style:{color:"var(--privy-color-foreground)"},children:[e.jsx(k,{children:"Verify with Touch ID, Face ID, PIN, or hardware key"}),e.jsx(k,{children:"Takes seconds to set up and use"}),e.jsx(k,{children:"Use your passkey to verify transactions and login to your account"})]});const ce={component:()=>{let{user:s}=I(),{unlink:l}=P(),{linkWithPasskey:h,closePrivyModal:m}=L(),{data:c}=N(),o=s?.linkedAccounts.filter(d=>d.type==="passkey"),[u,t]=p.useState(!1),[r,i]=p.useState(""),[a,f]=p.useState(!1),[E,y]=p.useState(!1);return p.useEffect(()=>{o.length===0&&y(!1)},[o.length]),e.jsx(W,{passkeys:o,name:c?.passkeyAuthModalData?.name,isLoading:u,errorReason:r,success:a,expanded:E,onLinkPasskey:()=>{t(!0),h({name:c?.passkeyAuthModalData?.name}).then(()=>f(!0)).catch(d=>{if(d instanceof j){if(d.privyErrorCode===x.CANNOT_LINK_MORE_OF_TYPE)return void i("Cannot link more passkeys to account.");if(d.privyErrorCode===x.PASSKEY_NOT_ALLOWED)return void i("Passkey request timed out or rejected by user.")}i("Unknown error occurred.")}).finally(()=>{t(!1)})},onUnlinkPasskey:async d=>(t(!0),await l({credentialId:d}).then(()=>f(!0)).catch(g=>{g instanceof j&&g.privyErrorCode===x.MISSING_MFA_CREDENTIALS?i("Cannot unlink a passkey enrolled in MFA"):i("Unknown error occurred.")}).finally(()=>{t(!1)})),onExpand:()=>y(!0),onBack:()=>y(!1),onClose:()=>m()})}},de=n.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 180px;
  height: 90px;
  border-radius: 50%;
  svg + svg {
    margin-left: 12px;
  }
  > svg {
    z-index: 2;
    color: var(--privy-color-accent) !important;
    stroke: var(--privy-color-accent) !important;
    fill: var(--privy-color-accent) !important;
  }
`;let O=C`
  && {
    width: 100%;
    font-size: 0.875rem;
    line-height: 1rem;

    /* Tablet and Up */
    @media (min-width: 440px) {
      font-size: 14px;
    }

    display: flex;
    gap: 12px;
    justify-content: center;

    padding: 6px 8px;
    background-color: var(--privy-color-background);
    transition: background-color 200ms ease;
    color: var(--privy-color-accent) !important;

    :focus {
      outline: none;
      box-shadow: none;
    }
  }
`;const F=n.button`
  ${O}
`;let R=n.div`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.8rem;
  padding: 0.5rem 0 0;
  flex-grow: 1;
  width: 100%;
`,Y=n.div`
  line-height: 20px;
  height: 20px;
  font-size: 1em;
  font-weight: 450;
  display: flex;
  justify-content: flex-start;
  width: 100%;
`,H=n.div`
  font-size: 1em;
  line-height: 1.3em;
  font-weight: 500;
  color: var(--privy-color-foreground-2);
  padding: 0.2em 0;
`,K=n.div`
  font-size: 0.875rem;
  line-height: 1rem;
  color: var(--privy-color-foreground-2);
  padding: 0.2em 0;
`,q=n.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1em;
  gap: 10px;
  font-size: 0.875rem;
  line-height: 1rem;
  text-align: left;
  border-radius: 8px;
  border: 1px solid var(--privy-color-border-default) !important;
  width: 100%;
  height: 5em;
`,G=C`
  :focus,
  :hover,
  :active {
    outline: none;
  }
  display: flex;
  width: 2em;
  height: 2em;
  justify-content: center;
  align-items: center;
  svg {
    color: var(--privy-color-error);
  }
  svg:hover {
    color: var(--privy-color-foreground-3);
  }
`,J=n.button`
  ${G}
`;export{de as DoubleIconWrapper,F as LinkButton,ce as LinkPasskeyScreen,W as LinkPasskeyView,ce as default};

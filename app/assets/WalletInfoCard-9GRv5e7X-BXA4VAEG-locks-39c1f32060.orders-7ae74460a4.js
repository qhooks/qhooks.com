import{r as m,j as e}from"./index-DHZfOt00-locks-7a9a64be92.orders-697b024945.js";import{g as r}from"./solana-FKzCwqmX-locks-c5a7a05ab7.orders-9ad181e2e1.js";import{f as p}from"./ModalFooter-W9Sd_7dV-zXrUrKwr-locks-eb3cfd0617.orders-596cec01ca.js";import{e as f}from"./ErrorMessage-D8VaAP5m-9lWo6FFT-locks-2e0715bffc.orders-92ad184012.js";import{r as x}from"./LabelXs-oqZNqbm_-C5SMbV6f-locks-0307e874c1.orders-33ee528edf.js";import{d as h}from"./Address-jz41Fhgs-9ijjrCue-locks-0a4118c13d.orders-075c11fd28.js";import{d as g}from"./shared-FM0rljBt-DlPG7cyy-locks-dadac46017.orders-d5ab0d13e1.js";import{C as j}from"./check-CWAHDPRr-locks-7f7de49333.orders-b39d41e6dc.js";import{C as u}from"./copy-BONssQ5M-locks-3a06747701.orders-bc80ffbb3a.js";let v=r(g)`
  && {
    padding: 0.75rem;
    height: 56px;
  }
`,y=r.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
`,C=r.div`
  display: flex;
  flex-direction: column;
  gap: 0;
`,w=r.div`
  font-size: 12px;
  line-height: 1rem;
  color: var(--privy-color-foreground-3);
`,b=r(x)`
  text-align: left;
  margin-bottom: 0.5rem;
`,z=r(f)`
  margin-top: 0.25rem;
`,E=r(p)`
  && {
    gap: 0.375rem;
    font-size: 14px;
  }
`;const R=({errMsg:t,balance:i,address:a,className:c,title:n,showCopyButton:d=!1})=>{let[o,l]=m.useState(!1);return m.useEffect(()=>{if(o){let s=setTimeout(()=>l(!1),3e3);return()=>clearTimeout(s)}},[o]),e.jsxs("div",{children:[n&&e.jsx(b,{children:n}),e.jsx(v,{className:c,$state:t?"error":void 0,children:e.jsxs(y,{children:[e.jsxs(C,{children:[e.jsx(h,{address:a,showCopyIcon:!1}),i!==void 0&&e.jsx(w,{children:i})]}),d&&e.jsx(E,{onClick:function(s){s.stopPropagation(),navigator.clipboard.writeText(a).then(()=>l(!0)).catch(console.error)},size:"sm",children:e.jsxs(e.Fragment,o?{children:["Copied",e.jsx(j,{size:14})]}:{children:["Copy",e.jsx(u,{size:14})]})})]})}),t&&e.jsx(z,{children:t})]})};export{R as j};

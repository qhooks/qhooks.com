import{r as m,j as e}from"./index-BxXJPL1F-locks-e225442fe5.multi-bb0def6721.safe9-a8adfc5424.js";import{g as r}from"./solana-D0iuq09T-locks-f9fd43a3dd.multi-b9496d93c2.safe9-dd53484163.js";import{f as p}from"./ModalFooter-W9Sd_7dV-BXPX0seh-locks-c4221e0c31.multi-b4eb27ea56.safe9-3a2450f10b.js";import{e as f}from"./ErrorMessage-D8VaAP5m-Ca7pNhcp-locks-d153d3d25f.multi-f42476146b.safe9-01ede295ef.js";import{r as x}from"./LabelXs-oqZNqbm_-BRKNG4rT-locks-69abcd891a.multi-0917edfb0f.safe9-33d20d0ab0.js";import{d as h}from"./Address-jz41Fhgs-Chq5nTkZ-locks-86e14169b5.multi-a9c0ed3901.safe9-69e8339b5a.js";import{d as g}from"./shared-FM0rljBt-CxK78LZW-locks-c663f7a700.multi-a0d52ab421.safe9-bdccde7083.js";import{C as j}from"./check-DxpoiR4M-locks-1152b280c0.multi-673cf75a5e.safe9-6d978780f7.js";import{C as u}from"./copy-CCDdRcG_-locks-e25bba042a.multi-cb168d469a.safe9-4fe20e0ecb.js";let v=r(g)`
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

import{r as m,j as e}from"./index-xgWDHyuy.safe9-a5abcac0f6.js";import{g as r}from"./Privy-DBivrZPJ.safe9-31dc4615bb.js";import{f as p}from"./ModalFooter-W9Sd_7dV-CsgYwyR7.safe9-9461c601ee.js";import{e as f}from"./ErrorMessage-D8VaAP5m-vZwcFvMG.safe9-33348a4cef.js";import{r as x}from"./LabelXs-oqZNqbm_-Dz2bf4YW.safe9-2e2ed209d0.js";import{d as h}from"./Address-jz41Fhgs-DpT-Lj9_.safe9-757d1d3542.js";import{d as g}from"./shared-FM0rljBt-CglJFSoD.safe9-53b9e3e065.js";import{C as j}from"./check-JKJs700F.safe9-35462f33ae.js";import{C as u}from"./copy-JOFMqZWz.safe9-8e2e015991.js";let v=r(g)`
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

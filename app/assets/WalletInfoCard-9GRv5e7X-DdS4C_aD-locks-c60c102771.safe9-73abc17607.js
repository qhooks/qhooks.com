import{r as m,j as e}from"./index-D8OQSZvt-locks-d825736936.safe9-a3d7e687cb.js";import{g as r}from"./Privy-BrZUYPye-locks-0854f55dce.safe9-636c419316.js";import{f as p}from"./ModalFooter-W9Sd_7dV-DGMBuzWX-locks-0768174162.safe9-dd6a5b3c1e.js";import{e as f}from"./ErrorMessage-D8VaAP5m-CZDYVHSw-locks-0e24a4efe0.safe9-38f1cb159b.js";import{r as x}from"./LabelXs-oqZNqbm_-DG75uTHU-locks-e2b8026d87.safe9-a306627ef5.js";import{d as h}from"./Address-jz41Fhgs-BmL1qSXJ-locks-3ab8411c50.safe9-e0cb4e4641.js";import{d as g}from"./shared-FM0rljBt-C9Er7lhe-locks-4d34ca178f.safe9-7f0194a4a7.js";import{C as j}from"./check-BzeDBRhn-locks-0a5eaa154a.safe9-893be570bf.js";import{C as u}from"./copy-Bw2BvzXZ-locks-d4846fe746.safe9-dc36beabf0.js";let v=r(g)`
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

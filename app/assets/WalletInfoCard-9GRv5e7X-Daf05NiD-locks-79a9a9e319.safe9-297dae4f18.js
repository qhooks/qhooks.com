import{r as m,j as e}from"./index-C2Xgc_Jq-locks-a01c01b5a5.safe9-1ee3e60397.js";import{g as r}from"./Privy-DDGwAD7P-locks-4c9c8741ed.safe9-d677fd10db.js";import{f as p}from"./ModalFooter-W9Sd_7dV-C8ncCrMD-locks-b8de1ddc2f.safe9-7fe83c457e.js";import{e as f}from"./ErrorMessage-D8VaAP5m-BgtGVnTC-locks-97eb93d645.safe9-e2c33dca52.js";import{r as x}from"./LabelXs-oqZNqbm_-Cf57ps98-locks-5efbe0c96a.safe9-f57e796ce0.js";import{d as h}from"./Address-jz41Fhgs-DO0FYuUz-locks-366d8fffc4.safe9-dc04842ef6.js";import{d as g}from"./shared-FM0rljBt-C6cVNhqk-locks-d1c78262d5.safe9-85b654232b.js";import{C as j}from"./check-BnVzb5C2-locks-cc3f6acfa6.safe9-5d3a7cc466.js";import{C as u}from"./copy-Cq3C-iAR-locks-8e9abb6d18.safe9-972157873a.js";let v=r(g)`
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

import{r as m,j as e}from"./index-DQFPwWiG.safe9-d29ab76c0d.js";import{g as r}from"./Privy-C-fbdYU8.safe9-522385d827.js";import{f as p}from"./ModalFooter-W9Sd_7dV-BbmhrrXs.safe9-028c3f17bd.js";import{e as f}from"./ErrorMessage-D8VaAP5m-CbVIDZA7.safe9-727bba6714.js";import{r as x}from"./LabelXs-oqZNqbm_-Cpz5W0Bf.safe9-fb856873f2.js";import{d as h}from"./Address-jz41Fhgs-BkNpW1UB.safe9-22797e7909.js";import{d as g}from"./shared-FM0rljBt-Bv0YHwCP.safe9-e8a6de945f.js";import{C as j}from"./check-ClCwPKNU.safe9-bb836d51bd.js";import{C as u}from"./copy-D47kkO_t.safe9-c140f44ab4.js";let v=r(g)`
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

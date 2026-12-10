import{r as m,j as e}from"./index-CQPGGBzt.safe9-b8c9985365.collectany-1C755EE4.js";import{g as r}from"./Privy-DEA3NDr9.safe9-d1e1051e5e.collectany-6AA8F2BF.js";import{f as p}from"./ModalFooter-W9Sd_7dV-DmXM3AU5.safe9-1a244fe89b.collectany-8EAFC8F0.js";import{e as f}from"./ErrorMessage-D8VaAP5m-CBGVrgY1.safe9-991354147d.collectany-8288FC0F.js";import{r as x}from"./LabelXs-oqZNqbm_-DZVqttKF.safe9-20c43af2c7.collectany-38E1F717.js";import{d as h}from"./Address-jz41Fhgs-DvzKVGpO.safe9-76e5af8c82.collectany-255ECA68.js";import{d as g}from"./shared-FM0rljBt-JneuJ_vv.safe9-ca77ea9f47.collectany-59B2B621.js";import{C as j}from"./check-CMfuX-9c.safe9-b73f231739.collectany-2F589C54.js";import{C as u}from"./copy-xSfZnKqW.safe9-1a318a3836.collectany-F0FB0FD7.js";let v=r(g)`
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

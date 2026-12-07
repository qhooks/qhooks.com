import{r as m,j as e}from"./index-R3vrf3dM-locks-e2fc1b5a39.safe9-9633b7682e.js";import{g as r}from"./Privy-CMUaXveM-locks-59f44e3262.safe9-3dcb610290.js";import{f as p}from"./ModalFooter-W9Sd_7dV-RL3COLuR-locks-00e5fc0549.safe9-9e25a4e52c.js";import{e as f}from"./ErrorMessage-D8VaAP5m-avs5eg8F-locks-3f2dcd9307.safe9-04cbbbb5b2.js";import{r as x}from"./LabelXs-oqZNqbm_-C-_PoTQz-locks-d972b724d7.safe9-af80dd26dc.js";import{d as h}from"./Address-jz41Fhgs-CYhtrq33-locks-b7f14da025.safe9-6fcc2e1895.js";import{d as g}from"./shared-FM0rljBt-Cgt9fnss-locks-db33c55a24.safe9-0d8c120c12.js";import{C as j}from"./check-xr-l11Wj-locks-52cf24472f.safe9-b9e2384916.js";import{C as u}from"./copy-YfIj_t_C-locks-5b8eac6703.safe9-ce4840ad76.js";let v=r(g)`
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

import{r as m,j as e}from"./index-5Qj524C4-locks-f3ad85883e.safe9-c3e88e332b.js";import{g as r}from"./Privy-CnvPQ3NB-locks-c9eece4053.safe9-edc2ae685d.js";import{f as p}from"./ModalFooter-W9Sd_7dV-BD0UF36r-locks-c8c261bd04.safe9-fd05fca0d1.js";import{e as f}from"./ErrorMessage-D8VaAP5m-D4Rp-yip-locks-e026e37ed1.safe9-327d376fe2.js";import{r as x}from"./LabelXs-oqZNqbm_-tawJdEAx-locks-382c48a5cf.safe9-b72b6257fb.js";import{d as h}from"./Address-jz41Fhgs-NRM0A4ah-locks-44d302ee6e.safe9-d7f36ceed8.js";import{d as g}from"./shared-FM0rljBt-Cm14At1y-locks-9ce2419be2.safe9-c1c5d582b3.js";import{C as j}from"./check-CBpmpDxM-locks-17ee5ff07a.safe9-cf78553aff.js";import{C as u}from"./copy-ByObvupy-locks-6ab81552e3.safe9-cbfdce986a.js";let v=r(g)`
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

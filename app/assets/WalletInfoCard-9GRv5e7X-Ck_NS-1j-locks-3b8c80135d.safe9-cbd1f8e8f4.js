import{r as m,j as e}from"./index-VehffC12-locks-6c468b3a90.safe9-978ee85487.js";import{g as r}from"./Privy-C0SaEcf6-locks-dce0b0a25c.safe9-92218815c1.js";import{f as p}from"./ModalFooter-W9Sd_7dV-CjtQoIc--locks-2857c56866.safe9-2d9e2af3b2.js";import{e as f}from"./ErrorMessage-D8VaAP5m-cS11jTRN-locks-793ba08c0e.safe9-c2105441fe.js";import{r as x}from"./LabelXs-oqZNqbm_-DLtc1D8T-locks-a9130d81ab.safe9-b872145662.js";import{d as h}from"./Address-jz41Fhgs-BA4PCrsD-locks-46b63279ca.safe9-a3f32db046.js";import{d as g}from"./shared-FM0rljBt-VMqRYcFy-locks-5005c30414.safe9-73c4af1c57.js";import{C as j}from"./check-DTaOL_ht-locks-0cd7f9789e.safe9-e8e216b3f1.js";import{C as u}from"./copy-Dhh6YRmT-locks-5e976541c5.safe9-e1c5fb6806.js";let v=r(g)`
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

import{r as m,j as e}from"./index-C2eZg4Eh-locks-6e0734146f.js";import{g as r}from"./Privy-B2qH7w-4-locks-0a3c266cf2.js";import{f as p}from"./ModalFooter-W9Sd_7dV-1xBH64OF-locks-2fe8dec1e1.js";import{e as f}from"./ErrorMessage-D8VaAP5m-Cq9WJPlU-locks-c90eb43f37.js";import{r as x}from"./LabelXs-oqZNqbm_-35ncnRBw-locks-6c557fdcb2.js";import{d as h}from"./Address-jz41Fhgs-CUfsAj-b-locks-6dafb9c1ba.js";import{d as g}from"./shared-FM0rljBt-3wbtvTO--locks-f30c6869ee.js";import{C as j}from"./check-BTZnuffR-locks-c87976468a.js";import{C as u}from"./copy-C66a8QqK-locks-08f8a03039.js";let v=r(g)`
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

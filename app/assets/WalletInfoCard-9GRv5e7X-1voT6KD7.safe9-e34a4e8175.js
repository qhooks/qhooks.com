import{r as m,j as e}from"./index-BfhOvVll.safe9-b1eb6aa202.js";import{g as r}from"./Privy-DJNjgku8.safe9-76a1177f81.js";import{f as p}from"./ModalFooter-W9Sd_7dV-SfvrsyyK.safe9-61e486dbe0.js";import{e as f}from"./ErrorMessage-D8VaAP5m-CD7YKx_i.safe9-67e27a08d9.js";import{r as x}from"./LabelXs-oqZNqbm_-BZIVnlZl.safe9-a724d998fd.js";import{d as h}from"./Address-jz41Fhgs-uAKZoWXS.safe9-72a82f0101.js";import{d as g}from"./shared-FM0rljBt-0nHbPFmC.safe9-76547402a2.js";import{C as j}from"./check-CCQNf5bA.safe9-2a17808527.js";import{C as u}from"./copy-CBCjFLDR.safe9-74fd46d71e.js";let v=r(g)`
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

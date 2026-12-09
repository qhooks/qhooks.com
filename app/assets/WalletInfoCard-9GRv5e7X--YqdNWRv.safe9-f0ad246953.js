import{r as m,j as e}from"./index-Bgnvq2jL.safe9-a27c6f8462.js";import{g as r}from"./Privy-gs9GHwsJ.safe9-fb858819c6.js";import{f as p}from"./ModalFooter-W9Sd_7dV-DgwTXfYy.safe9-6e71f9ca77.js";import{e as f}from"./ErrorMessage-D8VaAP5m-C4NUL-jL.safe9-0ae1c44575.js";import{r as x}from"./LabelXs-oqZNqbm_-BEN_oPZR.safe9-d3779d23e7.js";import{d as h}from"./Address-jz41Fhgs-CO0-Gdfu.safe9-a75dcd42d4.js";import{d as g}from"./shared-FM0rljBt-Ck-zsA7R.safe9-79149df9cc.js";import{C as j}from"./check-DSvqKH2D.safe9-74e80069e9.js";import{C as u}from"./copy--JEVCiBc.safe9-7e267baa9c.js";let v=r(g)`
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

import{r as m,j as e}from"./index-CpzgizGD-locks-a1089df39e.safe9-259f3f9f33.js";import{g as r}from"./Privy-CuBvFS6d-locks-80bc72dea4.safe9-58c78858cc.js";import{f as p}from"./ModalFooter-W9Sd_7dV-GWo6tMde-locks-90861b286f.safe9-6a679fa2ba.js";import{e as f}from"./ErrorMessage-D8VaAP5m-CK46Y815-locks-11ce62991b.safe9-8d2e3cb63e.js";import{r as x}from"./LabelXs-oqZNqbm_-D_Vlia1c-locks-4b8cbee9c5.safe9-bccc8e2add.js";import{d as h}from"./Address-jz41Fhgs-BO_O8BaM-locks-45bfd01709.safe9-f810becd5e.js";import{d as g}from"./shared-FM0rljBt-CDDYHwub-locks-b8a2168d35.safe9-e4f234b4be.js";import{C as j}from"./check-CmuHdV9h-locks-fc2b0c8958.safe9-72fd1cc61f.js";import{C as u}from"./copy-C5Dye77A-locks-ef36353137.safe9-685b4a59b0.js";let v=r(g)`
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

import{r as m,j as e}from"./index-BYy0O0Ym-locks-605ea0408b.safe9-aa2ccc82c8.js";import{g as r}from"./Privy-NL5xtOFq-locks-e87d5430c5.safe9-455452308f.js";import{f as p}from"./ModalFooter-W9Sd_7dV-M0ItK9Zs-locks-b938e11a0d.safe9-74e64940e3.js";import{e as f}from"./ErrorMessage-D8VaAP5m-DNctzBmx-locks-d7bd75bde0.safe9-ac339a8984.js";import{r as x}from"./LabelXs-oqZNqbm_-C0DggCa2-locks-84099b26b9.safe9-a5319be45b.js";import{d as h}from"./Address-jz41Fhgs-pWRXxDXE-locks-5acfff06fd.safe9-dabcf336c5.js";import{d as g}from"./shared-FM0rljBt-C7M3sKfT-locks-d0f70b742a.safe9-b0275d50af.js";import{C as j}from"./check-BHRu1Ozc-locks-47c95e1ba8.safe9-06183524b6.js";import{C as u}from"./copy-BgG39zsv-locks-89ada0459a.safe9-49ccd17e54.js";let v=r(g)`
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

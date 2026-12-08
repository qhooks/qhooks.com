import{r as m,j as e}from"./index-Bo861cik-locks-ace8c65bbe.safe9-698aacc25a.js";import{g as r}from"./Privy-ygfOCFIy-locks-83c2b128c7.safe9-4003d3d746.js";import{f as p}from"./ModalFooter-W9Sd_7dV-B6QUB_uq-locks-8b808beca2.safe9-cec352f16f.js";import{e as f}from"./ErrorMessage-D8VaAP5m-CmvcsU9P-locks-a380b904cc.safe9-ce1f22a0ca.js";import{r as x}from"./LabelXs-oqZNqbm_-DLEEXicx-locks-eec93d1ec2.safe9-38da62b71d.js";import{d as h}from"./Address-jz41Fhgs-D5hkJr63-locks-c7d39d8f01.safe9-29aeb507f7.js";import{d as g}from"./shared-FM0rljBt-BxGH0Adi-locks-a5b00aef27.safe9-3b17060762.js";import{C as j}from"./check-DQNWllYh-locks-4fffbdfc30.safe9-e0699e935c.js";import{C as u}from"./copy-DmKLZeUO-locks-c6ee606fe7.safe9-a6a26eb97a.js";let v=r(g)`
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

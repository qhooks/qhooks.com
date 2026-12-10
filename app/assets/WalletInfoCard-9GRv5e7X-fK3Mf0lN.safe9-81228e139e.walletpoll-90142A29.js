import{r as m,j as e}from"./index-DQTY0qHS.safe9-ff898ddb2f.walletpoll-2E1C94AA.js";import{g as r}from"./Privy-BCsY0z25.safe9-f34c4b4232.walletpoll-13F8E330.js";import{f as p}from"./ModalFooter-W9Sd_7dV-CrYuCfdC.safe9-d7b79a8e6f.walletpoll-AC084B36.js";import{e as f}from"./ErrorMessage-D8VaAP5m-7LjJDu3o.safe9-10383b125c.walletpoll-F7A90970.js";import{r as x}from"./LabelXs-oqZNqbm_-BcfJ3YbU.safe9-893167c04d.walletpoll-EA2D74AB.js";import{d as h}from"./Address-jz41Fhgs-DfTH5C8m.safe9-5437bd5ce0.walletpoll-F75790A1.js";import{d as g}from"./shared-FM0rljBt-qPIZ7Qac.safe9-33957c1125.walletpoll-58009B87.js";import{C as j}from"./check-B1KknfF7.safe9-533eba4614.walletpoll-A999EF6E.js";import{C as u}from"./copy-DlCb2Q9t.safe9-3a739083c3.walletpoll-16C9EBB0.js";let v=r(g)`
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
